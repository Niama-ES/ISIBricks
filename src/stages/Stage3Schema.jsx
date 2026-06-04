import { useState, useEffect } from "react";
import { useGame } from "../context/GameContext";

// ── Theme ─────────────────────────────────────────────────────────────────────
const T = {
  white:"#FFFFFF", bg:"#F7F8FA", border:"#E1E4E8",
  text:"#1A2332", sub:"#5E6C84", muted:"#97A0AF",
  green:"#0B7A4A", greenBg:"#ECFDF5", greenBd:"#86EFAC",
  red:"#E4410A", redBg:"#FEF2F2", redBd:"#F4A4B0",
  blue:"#0052CC", blueBg:"#EFF6FF", blueBd:"#BFDBFE",
  purple:"#7C3AED", purpleBg:"#F5F3FF", purpleBd:"#C4B5FD",
  body:"'Segoe UI', system-ui, -apple-system, sans-serif",
  mono:"'Courier New', monospace",
};

// ── Icons ─────────────────────────────────────────────────────────────────────
const Icon = ({ d, size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" style={{ flexShrink: 0 }}>
    <path d={d} stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
  </svg>
);
const HomeIcon      = () => <Icon d="M2 6.5L8 2l6 4.5V14H10v-4H6v4H2z" />;
const TableIcon     = () => <Icon d="M2 3h12v10H2zm0 4h12M6 3v10" />;
const CheckIcon     = () => <Icon d="M3 8l3 3 7-7" />;
const PipeIcon      = () => <Icon d="M2 8h3l2-3h2l2 3h3M5 8l2 3h2l2-3" />;
const ActivityIcon  = () => <Icon d="M2 8h2l2-4 2 8 2-5 2 3h2" />;
const SettingsIcon  = () => <Icon d="M8 5.5a2.5 2.5 0 100 5 2.5 2.5 0 000-5zM8 2v1.5M8 12.5V14M2 8h1.5M12.5 8H14" />;
const BoltIcon      = () => <Icon d="M10 2L5 9h5l-4 5 9-8H9z" />;
const ArrowRightIcon= () => <Icon d="M3 8h10M9 4l4 4-4 4" />;
const UserCircleIcon= () => <Icon d="M8 6.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5zM2 14c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5" size={20}/>;

const SuccessCircle = () => (
  <svg width="64" height="64" viewBox="0 0 64 64" fill="none">
    <circle cx="32" cy="32" r="32" fill="#ECFDF5"/>
    <circle cx="32" cy="32" r="22" fill="#D1FAE5"/>
    <path d="M20 32l8 8 16-16" stroke="#0B7A4A" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);
const DeltaTriIcon = () => (
  <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
    <path d="M6.5 1.5L12 11H1L6.5 1.5Z" fill="currentColor"/>
  </svg>
);
const FileSvg = () => (
  <svg width="40" height="48" viewBox="0 0 40 48" fill="none">
    <path d="M4 2h22l12 12v30a2 2 0 01-2 2H4a2 2 0 01-2-2V4a2 2 0 012-2z"
      fill="#F5F3FF" stroke="#7C3AED" strokeWidth="1.5"/>
    <path d="M26 2v12h12" stroke="#7C3AED" strokeWidth="1.5" strokeLinejoin="round"/>
    <rect x="9" y="24" width="22" height="2.5" rx="1.2" fill="#7C3AED" opacity="0.3"/>
    <rect x="9" y="30" width="16" height="2.5" rx="1.2" fill="#7C3AED" opacity="0.4"/>
    <rect x="9" y="36" width="19" height="2.5" rx="1.2" fill="#7C3AED" opacity="0.22"/>
  </svg>
);

// ── Sidebar nav items ─────────────────────────────────────────────────────────
const SIDEBAR_ITEMS = [
  { label: "Schema",        Icon: HomeIcon     },
  { label: "Data Types",    Icon: TableIcon    },
  { label: "Evolution Log", Icon: ActivityIcon },
  { label: "Pipeline",      Icon: PipeIcon     },
  { label: "Lineage",       Icon: CheckIcon    },
  { label: "Settings",      Icon: SettingsIcon },
];

// ── Data ──────────────────────────────────────────────────────────────────────
const OLD_SCHEMA = [
  { name: "order_id", type: "STRING", nullable: false },
  { name: "customer", type: "STRING", nullable: false },
  { name: "amount",   type: "DOUBLE", nullable: false },
  { name: "date",     type: "DATE",   nullable: false },
  { name: "status",   type: "STRING", nullable: true  },
];
const NEW_COLUMNS = [
  { name: "loyalty_tier", type: "STRING" },
  { name: "region",       type: "STRING" },
];

// All 4 options look identical — no visual hints about which is correct
const OPTIONS = [
  { id: "add",      label: "Add Column",      command: "mergeSchema = true",        consequence: "safe",
    description: "Adds new columns to the existing schema. Old rows get NULL for the new fields.",
    consequenceMsg: "Schema evolved safely. New columns added, existing data remains valid." },
  { id: "overwrite",label: "Overwrite Schema", command: "overwriteSchema = true",   consequence: "danger",
    description: "Replaces the entire table schema with the incoming file's schema.",
    consequenceMsg: "Pipeline failure. The amount and date columns are gone — all existing queries break." },
  { id: "reject",   label: "Reject File",      command: "mode = 'errorIfExists'",   consequence: "warning",
    description: "Blocks ingestion if the incoming schema doesn't match exactly.",
    consequenceMsg: "File rejected — 2024 sales data is lost. Overly strict enforcement." },
  { id: "rename",   label: "Rename & Map",     command: "withColumnRenamed(...)",   consequence: "warning",
    description: "Rename incoming columns to match the existing schema structure.",
    consequenceMsg: "Wrong approach — loyalty_tier and region are new columns, not renames." },
];

// ── Component ─────────────────────────────────────────────────────────────────
export default function Stage3Schema() {
  const { completeStage, applyPenalty, recordError } = useGame();

  const [chosen,      setChosen]      = useState(null);
  const [confirmed,   setConfirmed]   = useState(false);
  const [animPhase,   setAnimPhase]   = useState(0); // 0=wait 1=file 2=scan 3=diff+options
  const [scanPct,     setScanPct]     = useState(0);
  const [hovered,     setHovered]     = useState(null);
  const [doneStep,    setDoneStep]    = useState(null);
  const [cardFlipped, setCardFlipped] = useState(false);

  // Multi-phase file animation
  useEffect(() => {
    const t1 = setTimeout(() => setAnimPhase(1), 250);   // file arrives
    const t2 = setTimeout(() => setAnimPhase(2), 1300);  // scanning starts
    const t3 = setTimeout(() => setAnimPhase(3), 2700);  // diff + options appear
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, []);

  // Scan progress
  useEffect(() => {
    if (animPhase !== 2) return;
    let pct = 0;
    const iv = setInterval(() => {
      pct += 2.2;
      setScanPct(Math.min(pct, 100));
      if (pct >= 100) clearInterval(iv);
    }, 24);
    return () => clearInterval(iv);
  }, [animPhase]);

  const handleChoose = (opt) => { if (!confirmed) setChosen(opt); };

  const handleConfirm = () => {
    if (!chosen || animPhase < 3) return;
    setConfirmed(true);
    if (chosen.consequence === "danger") {
      recordError(3); applyPenalty("Overwrite schema — columns broken in pipeline");
    } else if (chosen.consequence === "warning") {
      recordError(3); applyPenalty("Wrong schema evolution strategy");
    }
  };

  const handleStartStage4 = () =>
    completeStage(3, chosen?.consequence === "safe" ? 0 : 1);

  const handleContinue = () => {
    setCardFlipped(false);
    setDoneStep("card");
  };

  const feedbackColors = {
    safe:    { text: T.green, bg: T.greenBg, bd: T.greenBd },
    danger:  { text: T.red,   bg: T.redBg,   bd: T.redBd   },
    warning: { text: "#D97706", bg: "#FFFBEB", bd: "#FDE68A" },
  };

  return (
    <div style={s.wrapper}>
      <div style={s.layout}>

        {/* ── SIDEBAR ── */}
        <aside style={s.sidebar}>
          <div style={s.sidebarLogoWrap}>
            <div style={s.logoImgBox}>
              <img src="/acmecorp-logo.png" alt="ISIbricks" style={s.logoImg} />
            </div>
            <div>
              <div style={s.logoName}>ISIbricks</div>
              <div style={s.logoSub}>Data Portal</div>
            </div>
          </div>
          <div style={s.sidebarDivider} />
          <div style={s.sidebarSection}>Navigation</div>
          <nav style={s.sidebarNav}>
            {SIDEBAR_ITEMS.map(item => {
              const isActive = item.label === "Schema";
              const isHov    = hovered === item.label && !isActive;
              return (
                <div key={item.label}
                  style={{ ...s.sideItem, ...(isActive ? s.sideItemActive : {}), ...(isHov ? s.sideItemHover : {}) }}
                  onMouseEnter={() => setHovered(item.label)}
                  onMouseLeave={() => setHovered(null)}
                >
                  <item.Icon /><span style={s.sideItemLabel}>{item.label}</span>
                </div>
              );
            })}
          </nav>
          <div style={{ flex: 1 }} />
          <div style={s.sidebarDivider} />
          <div style={s.sidebarBottom}>
            <div style={s.sidebarUser}>
              <div style={s.navAvatar}>P3</div>
              <div>
                <div style={s.sidebarUserName}>Player 3</div>
                <div style={s.sidebarUserRole}>Schema Engineer</div>
              </div>
            </div>
            <div style={s.versionTag}>v3.0</div>
          </div>
        </aside>

        {/* ── MAIN ── */}
        <div style={s.main}>

          {/* Blue hint banner */}
          <div style={s.hintBanner}>
            <div style={s.hintIcon}><BoltIcon /></div>
            <div style={s.hintBody}>
              <div style={s.hintTitle}>New file detected — schema evolution required</div>
              <div style={s.hintText}>
                <span style={s.inlineCode}>sales_2024.csv</span> has arrived with{" "}
                <strong style={{ color: T.blue }}>2 new columns</strong> not present in the
                current schema (v3). Review the diff and choose an evolution strategy carefully
                — the wrong choice can break the downstream pipeline.
              </div>
            </div>
            <div style={{
              ...s.hintBadge,
              background: confirmed
                ? (chosen?.consequence === "safe" ? T.green : "#D97706")
                : animPhase < 3 ? "#64748B" : T.blue,
            }}>
              {confirmed ? "Confirmed" : animPhase < 3 ? "Scanning…" : "Action needed"}
            </div>
          </div>

          {/* File arrival card */}
          {animPhase >= 1 && (
            <div style={{
              ...s.fileCard,
              animation: animPhase === 1 ? "fileArrive 0.65s cubic-bezier(0.34,1.56,0.64,1) forwards" : "none",
            }}>
              <div style={s.fileCardIcon}><FileSvg /></div>
              <div style={s.fileCardInfo}>
                <div style={s.fileName}>sales_2024.csv</div>
                <div style={s.fileMeta}>3.2 MB · 52,840 rows · 7 columns</div>
                {animPhase === 2 && (
                  <div style={s.scanRow}>
                    <span style={s.scanLabel}>Analyzing schema…</span>
                    <div style={s.scanTrack}>
                      <div style={{ ...s.scanFill, width: `${scanPct}%` }} />
                    </div>
                    <span style={s.scanPct}>{Math.round(scanPct)}%</span>
                  </div>
                )}
                {animPhase >= 3 && (
                  <div style={s.scanDone}>
                    <CheckIcon />&nbsp;Schema diff ready · 2 new columns detected
                  </div>
                )}
              </div>
              <div style={s.fileCardMeta}>
                <div style={{
                  ...s.newBadge,
                  animation: animPhase >= 1 ? "badgePulse 1.4s ease-in-out 3" : "none",
                }}>
                  NEW
                </div>
                {animPhase >= 3 && (
                  <div style={s.fileColsTag}>+2 columns</div>
                )}
              </div>
            </div>
          )}

          {/* Schema diff + strategy — fade in at phase 3 */}
          {animPhase >= 3 && (
            <div style={s.contentArea}>

              {/* Schema diff */}
              <div style={s.diffBox}>
                {/* Current schema */}
                <div style={s.diffPanel}>
                  <div style={s.diffHeader}>
                    <span style={s.diffLabel}>Current schema</span>
                    <span style={s.versionPill}>v3</span>
                  </div>
                  {OLD_SCHEMA.map(col => (
                    <div key={col.name} style={s.diffRow}>
                      <span style={s.colName}>{col.name}</span>
                      <span style={s.colType}>{col.type}</span>
                      <span style={{ fontSize: 10, fontFamily: T.mono, color: col.nullable ? T.muted : "#94A3B8" }}>
                        {col.nullable ? "NULL OK" : "NOT NULL"}
                      </span>
                    </div>
                  ))}
                </div>

                <div style={s.diffArrow}>→</div>

                {/* New file */}
                <div style={s.diffPanel}>
                  <div style={s.diffHeader}>
                    <span style={s.diffLabel}>New file</span>
                    <span style={{ ...s.versionPill, color: T.purple, borderColor: T.purpleBd, background: T.purpleBg }}>
                      sales_2024
                    </span>
                  </div>
                  {OLD_SCHEMA.map(col => (
                    <div key={col.name} style={s.diffRow}>
                      <span style={s.colName}>{col.name}</span>
                      <span style={s.colType}>{col.type}</span>
                      <span style={{ fontSize: 10, color: T.green }}>identical</span>
                    </div>
                  ))}
                  {NEW_COLUMNS.map((col, i) => (
                    <div key={col.name} style={{
                      ...s.diffRow, ...s.diffRowNew,
                      animation: `newColIn 0.35s ease-out ${i * 0.14}s both`,
                    }}>
                      <span style={{ ...s.colName, color: T.purple }}>{col.name}</span>
                      <span style={{ ...s.colType, color: "#9333EA" }}>{col.type}</span>
                      <span style={{ fontSize: 10, fontWeight: 800, color: T.purple }}>NEW</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Strategy cards */}
              <div style={s.strategyWrap}>
                <div style={s.strategyLabel}>Choose a strategy</div>
                <div style={s.optGrid}>
                  {OPTIONS.map(opt => {
                    const isChosen = chosen?.id === opt.id;
                    const fc = feedbackColors[opt.consequence];
                    return (
                      <div key={opt.id} onClick={() => handleChoose(opt)}
                        style={{
                          ...s.optCard,
                          borderColor: isChosen ? (confirmed ? fc.bd : T.blue) : T.border,
                          background: isChosen && confirmed ? fc.bg : T.white,
                          boxShadow: isChosen ? `0 0 0 2px ${confirmed ? fc.bd : T.blueBd}` : "none",
                          opacity: confirmed && !isChosen ? 0.38 : 1,
                          cursor: confirmed ? "default" : "pointer",
                          transition: "all 0.18s",
                        }}>
                        <div style={s.optLabel}>{opt.label}</div>
                        <code style={s.optCode}>{opt.command}</code>
                        <p style={s.optDesc}>{opt.description}</p>
                        {confirmed && isChosen && (
                          <div style={{ ...s.optFeedback, color: fc.text }}>
                            {opt.consequence === "safe" ? "✓ " : "⚠ "}
                            {opt.consequenceMsg}
                            {opt.consequence !== "safe" && (
                              <strong style={{ color: T.red, marginLeft: 6 }}>−90s</strong>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div style={s.actionRow}>
                  {!confirmed ? (
                    <button onClick={handleConfirm} disabled={!chosen}
                      style={{ ...s.btn, ...(chosen ? s.btnPrimary : s.btnDisabled) }}>
                      Confirm strategy →
                    </button>
                  ) : (
                    <button onClick={handleContinue}
                      style={{ ...s.btn, ...s.btnPrimary }}>
                      Continue to Stage 4 →
                    </button>
                  )}
                </div>
              </div>

            </div>
          )}

          {/* Footer */}
          <div style={s.footer}>
            <span style={s.footerLink}>© 2024 ISIbricks Inc.</span>
            <span style={s.footerDot}>·</span>
            <span style={s.footerLink}>Legal Notice</span>
            <span style={s.footerDot}>·</span>
            <span style={s.footerLink}>Privacy Policy</span>
            <span style={{ ...s.footerLink, marginLeft: "auto", cursor: "default" }}>
              Build: 20240115-prod
            </span>
          </div>

        </div>{/* /main */}
      </div>{/* /layout */}

      {/* ── Screen 1: Flip card ── */}
      {doneStep === "card" && (
        <div style={s.overlay2}>
          <div style={s.flipWrap}>
            <div style={s.flipStageLabel}>Stage 3 · Schema Evolution</div>
            <div style={s.flipTitle}><SuccessCircle /><span>Schema Migrated</span></div>
            <div style={{ perspective: 1000, width: "100%", marginBottom: 20 }}
              onClick={() => !cardFlipped && setCardFlipped(true)}>
              <div style={{
                position: "relative", width: "100%", height: 196,
                transformStyle: "preserve-3d",
                transition: "transform 0.55s cubic-bezier(0.4,0,0.2,1)",
                transform: cardFlipped ? "rotateY(180deg)" : "rotateY(0deg)",
                cursor: cardFlipped ? "default" : "pointer",
              }}>
                <div style={{ ...s.flipFace, ...s.flipFront }}>
                  <div style={s.flipFrontBig}>Stage 3 Complete</div>
                  <div style={s.flipFrontSub}>New columns added · 2 fields evolved</div>
                  <div style={s.flipFrontHint}><ArrowRightIcon />Tap to reveal your Delta Lake lesson</div>
                </div>
                <div style={{ ...s.flipFace, ...s.flipBack }}>
                  <div style={s.flipBackHeader}>
                    <div style={s.flipBackIcon}><DeltaTriIcon /></div>
                    <span style={s.flipBackTag}>Delta Lake Concept</span>
                  </div>
                  <div style={s.flipBackTitle}>Schema Evolution</div>
                  <div style={s.flipBackCode}>ALTER TABLE orders_delta ADD COLUMN loyalty_tier STRING</div>
                  <p style={s.flipBackText}>
                    Delta Lake enforces schema by default — writes with unexpected columns are
                    rejected. To safely add new columns, you use{" "}
                    <em style={{ color: "#fff" }}>ALTER TABLE … ADD COLUMN</em> or set{" "}
                    <em style={{ color: "#fff" }}>mergeSchema = true</em>. Existing rows get NULL
                    for the new field. You just added <em style={{ color: "#fff" }}>loyalty_tier</em> and{" "}
                    <em style={{ color: "#fff" }}>region</em> without rewriting a single existing row.
                  </p>
                </div>
              </div>
            </div>
            {cardFlipped && (
              <button onClick={() => setDoneStep("handoff")} style={s.flipContinueBtn}>
                Continue <ArrowRightIcon />
              </button>
            )}
          </div>
        </div>
      )}

      {/* ── Screen 2: Handoff ── */}
      {doneStep === "handoff" && (
        <div style={s.overlay2}>
          <div style={s.handoffWrap}>
            <div style={s.handoffStripe} />
            <div style={s.handoffInner}>
              <div style={s.handoffHeading}>Pass keyboard to the next player</div>
              <div style={s.handoffRow}>
                <div style={s.handoffPlayer}>
                  <div style={s.handoffP1}><CheckIcon /></div>
                  <div style={s.handoffName}>Player 3</div>
                  <div style={s.handoffRole}>Schema Engineer</div>
                </div>
                <div style={s.handoffArrow}>
                  <div style={s.handoffArrowLine} />
                  <div style={{ color: T.red, display: "flex" }}><ArrowRightIcon /></div>
                </div>
                <div style={s.handoffPlayer}>
                  <div style={s.handoffP2}><UserCircleIcon /></div>
                  <div style={s.handoffName}>Player 4</div>
                  <div style={s.handoffRole}>ACID Engineer</div>
                </div>
              </div>
              <button onClick={handleStartStage4} style={s.handoffBtn}>
                <span>Begin Stage 4 — ACID</span><ArrowRightIcon />
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes fileArrive {
          0%   { opacity:0; transform:translateY(-60px) scale(0.82) rotate(-2deg); }
          55%  { transform:translateY(7px) scale(1.04) rotate(0.4deg); }
          75%  { transform:translateY(-3px) scale(0.98); }
          100% { opacity:1; transform:translateY(0) scale(1) rotate(0); }
        }
        @keyframes badgePulse {
          0%,100% { box-shadow:0 0 0 0 rgba(124,58,237,0); }
          50%     { box-shadow:0 0 0 7px rgba(124,58,237,0.2); }
        }
        @keyframes newColIn {
          from { opacity:0; transform:translateX(-14px); }
          to   { opacity:1; transform:translateX(0); }
        }
        @keyframes popIn {
          from { opacity:0; transform:scale(0.94) translateY(10px); }
          to   { opacity:1; transform:scale(1) translateY(0); }
        }
        @keyframes slideUp {
          from { opacity:0; transform:translateY(10px); }
          to   { opacity:1; transform:translateY(0); }
        }
        @keyframes pulse {
          0%,100% { box-shadow:0 0 0 5px rgba(228,65,10,0.12); }
          50%     { box-shadow:0 0 0 10px rgba(228,65,10,0.04); }
        }
      `}</style>
    </div>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────
const s = {
  wrapper:  { height:"calc(100vh - 52px)", background:T.bg, fontFamily:T.body, position:"relative", display:"flex", flexDirection:"column", overflow:"hidden" },
  layout:   { display:"flex", flex:1, overflow:"hidden" },

  // Sidebar
  sidebar:         { width:220, flexShrink:0, background:"#E4410A", display:"flex", flexDirection:"column", overflow:"hidden", boxShadow:"2px 0 12px rgba(228,65,10,0.25)" },
  sidebarLogoWrap: { display:"flex", alignItems:"center", gap:11, padding:"16px 18px", flexShrink:0 },
  logoImgBox:      { width:36, height:36, borderRadius:8, background:"#fff", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0, boxShadow:"0 1px 4px rgba(0,0,0,0.15)" },
  logoImg:         { width:30, height:30, objectFit:"contain" },
  logoName:        { color:"#fff", fontWeight:700, fontSize:16, letterSpacing:"-0.025em", lineHeight:1.2 },
  logoSub:         { color:"rgba(255,255,255,0.65)", fontSize:10, fontFamily:T.mono, marginTop:2 },
  sidebarDivider:  { height:1, background:"rgba(255,255,255,0.18)", flexShrink:0 },
  sidebarSection:  { padding:"14px 18px 6px", fontSize:10, fontWeight:700, color:"rgba(255,255,255,0.55)", textTransform:"uppercase", letterSpacing:"0.09em", flexShrink:0 },
  sidebarNav:      { display:"flex", flexDirection:"column", gap:2, padding:"0 8px", overflowY:"auto" },
  sideItem:        { display:"flex", alignItems:"center", gap:10, padding:"9px 12px", borderRadius:7, cursor:"pointer", color:"rgba(255,255,255,0.80)", fontSize:13.5, transition:"background 0.14s, color 0.14s", userSelect:"none" },
  sideItemHover:   { background:"rgba(255,255,255,0.12)", color:"#fff" },
  sideItemActive:  { background:"#fff", color:"#E4410A", fontWeight:700 },
  sideItemLabel:   { letterSpacing:"-0.01em" },
  sidebarBottom:   { padding:"12px 16px", display:"flex", alignItems:"center", justifyContent:"space-between", gap:8, flexShrink:0 },
  sidebarUser:     { display:"flex", alignItems:"center", gap:9, minWidth:0 },
  navAvatar:       { width:30, height:30, borderRadius:"50%", background:"rgba(255,255,255,0.22)", color:"#fff", border:"1.5px solid rgba(255,255,255,0.45)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:10, fontWeight:700, flexShrink:0 },
  sidebarUserName: { color:"#fff", fontSize:12.5, fontWeight:600, whiteSpace:"nowrap" },
  sidebarUserRole: { color:"rgba(255,255,255,0.60)", fontSize:10.5, marginTop:1 },
  versionTag:      { color:"rgba(255,255,255,0.75)", fontSize:10.5, fontFamily:T.mono, cursor:"default", padding:"3px 8px", borderRadius:5, border:"1px solid rgba(255,255,255,0.30)", background:"rgba(255,255,255,0.10)", flexShrink:0, whiteSpace:"nowrap" },

  // Main
  main: { flex:1, minWidth:0, padding:"20px 28px 0", display:"flex", flexDirection:"column", gap:16, overflowY:"auto" },

  // Hint banner
  hintBanner: { display:"flex", alignItems:"center", gap:14, background:T.blueBg, border:`1px solid ${T.blueBd}`, borderRadius:10, padding:"14px 18px", flexShrink:0 },
  hintIcon:   { color:T.blue, display:"flex", flexShrink:0, background:T.white, borderRadius:8, padding:8, border:`1px solid ${T.blueBd}` },
  hintBody:   { flex:1 },
  hintTitle:  { color:T.blue, fontWeight:700, fontSize:14, marginBottom:3 },
  hintText:   { color:"#334E88", fontSize:12.5, lineHeight:1.6 },
  hintBadge:  { color:"#fff", borderRadius:20, padding:"5px 14px", fontSize:13, fontWeight:700, flexShrink:0, fontFamily:T.mono, transition:"background 0.3s" },
  inlineCode: { fontFamily:T.mono, background:"rgba(0,82,204,0.08)", padding:"1px 6px", borderRadius:4, fontSize:12 },

  // File card
  fileCard: { display:"flex", alignItems:"center", gap:18, background:T.white, border:`1.5px solid ${T.purpleBd}`, borderRadius:14, padding:"18px 22px", maxWidth:540, boxShadow:"0 6px 28px rgba(124,58,237,0.14)", flexShrink:0 },
  fileCardIcon: { flexShrink:0 },
  fileCardInfo: { flex:1 },
  fileCardMeta: { display:"flex", flexDirection:"column", alignItems:"flex-end", gap:8, flexShrink:0 },
  fileName:   { color:T.text, fontWeight:700, fontSize:15, fontFamily:T.mono, letterSpacing:"-0.01em", marginBottom:4 },
  fileMeta:   { color:T.muted, fontSize:11.5 },
  scanRow:    { display:"flex", alignItems:"center", gap:10, marginTop:10 },
  scanLabel:  { color:T.purple, fontSize:11, fontWeight:600, fontFamily:T.mono, whiteSpace:"nowrap" },
  scanTrack:  { height:5, background:T.purpleBg, borderRadius:5, overflow:"hidden", width:160, flexShrink:0 },
  scanFill:   { height:"100%", background:T.purple, borderRadius:5, transition:"width 0.05s linear" },
  scanPct:    { color:T.purple, fontSize:10, fontFamily:T.mono, fontWeight:700, width:32, textAlign:"right" },
  scanDone:   { display:"flex", alignItems:"center", color:T.green, fontSize:11.5, fontWeight:600, marginTop:10 },
  newBadge:   { background:T.purpleBg, color:T.purple, border:`1px solid ${T.purpleBd}`, borderRadius:5, padding:"4px 11px", fontSize:11, fontWeight:700, letterSpacing:"0.08em" },
  fileColsTag:{ color:T.purple, fontSize:11, fontFamily:T.mono, fontWeight:600 },

  // Content area
  contentArea: { display:"flex", gap:20, alignItems:"flex-start", flexWrap:"wrap", flex:1, minHeight:0 },

  // Diff
  diffBox:     { display:"flex", alignItems:"center", gap:14, background:T.white, border:`1px solid ${T.border}`, borderRadius:12, padding:"18px 20px", flexShrink:0, boxShadow:"0 1px 6px rgba(0,0,0,0.05)", alignSelf:"flex-start" },
  diffPanel:   { minWidth:195 },
  diffHeader:  { display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:12, paddingBottom:10, borderBottom:`1px solid ${T.border}` },
  diffLabel:   { color:T.sub, fontSize:10.5, fontWeight:700, fontFamily:T.mono, textTransform:"uppercase", letterSpacing:"0.07em" },
  versionPill: { background:T.bg, color:T.muted, border:`1px solid ${T.border}`, borderRadius:4, padding:"1px 7px", fontSize:10, fontFamily:T.mono },
  diffRow:     { display:"flex", gap:10, alignItems:"center", padding:"5px 0", borderBottom:"1px solid #F8FAFC" },
  diffRowNew:  { background:T.purpleBg, borderRadius:5, padding:"6px 8px", borderBottom:"none", marginTop:5 },
  diffArrow:   { color:T.muted, fontSize:20, flexShrink:0, userSelect:"none" },
  colName:     { color:T.sub, fontSize:12, fontFamily:T.mono, minWidth:90 },
  colType:     { color:T.muted, fontSize:11, fontFamily:T.mono, minWidth:58 },

  // Strategy
  strategyWrap:  { flex:1, minWidth:300, display:"flex", flexDirection:"column", gap:12, alignSelf:"flex-start" },
  strategyLabel: { color:T.sub, fontSize:11, fontWeight:700, textTransform:"uppercase", letterSpacing:"0.08em", fontFamily:T.mono },
  optGrid:       { display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 },
  optCard:       { border:`1px solid ${T.border}`, borderRadius:10, padding:"14px 16px", background:T.white },
  optLabel:      { color:T.text, fontWeight:700, fontSize:13, fontFamily:T.mono, marginBottom:4 },
  optCode:       { display:"block", color:T.muted, fontSize:10, fontFamily:T.mono, background:T.bg, padding:"2px 6px", borderRadius:4, marginBottom:8 },
  optDesc:       { color:T.sub, fontSize:12, lineHeight:1.5, margin:0 },
  optFeedback:   { marginTop:10, fontSize:11.5, fontFamily:T.mono, lineHeight:1.5, display:"flex", alignItems:"flex-start", gap:4, flexWrap:"wrap" },
  actionRow:     { display:"flex", justifyContent:"flex-end" },
  btn:           { borderRadius:8, padding:"12px 22px", fontSize:14, fontFamily:T.body, fontWeight:700, border:"none", cursor:"pointer", transition:"all 0.2s", display:"flex", alignItems:"center", gap:8 },
  btnPrimary:    { background:T.blue, color:"#fff", boxShadow:"0 2px 8px rgba(0,82,204,0.22)" },
  btnDisabled:   { background:T.bg, color:T.muted, cursor:"not-allowed" },

  // Footer
  footer:     { display:"flex", alignItems:"center", gap:8, padding:"12px 0 16px", borderTop:`1px solid ${T.border}`, flexShrink:0, marginTop:"auto" },
  footerLink: { color:T.muted, fontSize:11.5, fontFamily:T.mono, cursor:"default" },
  footerDot:  { color:T.muted, fontSize:11 },

  // Overlay / flip / handoff
  overlay2:        { position:"fixed", inset:0, background:"rgba(10,18,32,0.75)", backdropFilter:"blur(10px)", WebkitBackdropFilter:"blur(10px)", zIndex:600, display:"flex", alignItems:"center", justifyContent:"center", padding:24 },
  flipWrap:        { display:"flex", flexDirection:"column", alignItems:"center", width:"100%", maxWidth:420, animation:"popIn 0.28s cubic-bezier(0.34,1.56,0.64,1)" },
  flipStageLabel:  { color:"rgba(255,255,255,0.5)", fontSize:11, fontWeight:700, textTransform:"uppercase", letterSpacing:"0.1em", marginBottom:10 },
  flipTitle:       { display:"flex", alignItems:"center", gap:12, color:"#fff", fontSize:22, fontWeight:800, letterSpacing:"-0.02em", marginBottom:20 },
  flipFace:        { position:"absolute", inset:0, borderRadius:16, backfaceVisibility:"hidden", WebkitBackfaceVisibility:"hidden", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:"24px 28px", textAlign:"center" },
  flipFront:       { background:"#fff", boxShadow:"0 20px 60px rgba(0,0,0,0.3)" },
  flipBack:        { background:"#0F172A", transform:"rotateY(180deg)", alignItems:"flex-start", textAlign:"left", boxShadow:"0 20px 60px rgba(0,0,0,0.4)" },
  flipFrontBig:    { color:T.text, fontSize:20, fontWeight:800, letterSpacing:"-0.02em", marginBottom:6 },
  flipFrontSub:    { color:T.muted, fontSize:12, fontFamily:T.mono, marginBottom:18 },
  flipFrontHint:   { display:"flex", alignItems:"center", gap:6, color:T.blue, fontSize:12, fontWeight:600, background:T.blueBg, border:`1px solid ${T.blueBd}`, padding:"7px 14px", borderRadius:20 },
  flipBackHeader:  { display:"flex", alignItems:"center", gap:8, marginBottom:10 },
  flipBackIcon:    { width:22, height:22, borderRadius:5, flexShrink:0, background:"rgba(228,65,10,0.2)", color:"#E4410A", display:"flex", alignItems:"center", justifyContent:"center" },
  flipBackTag:     { color:"rgba(255,255,255,0.35)", fontSize:10, fontWeight:700, textTransform:"uppercase", letterSpacing:"0.1em" },
  flipBackTitle:   { color:"#fff", fontSize:18, fontWeight:800, letterSpacing:"-0.02em", marginBottom:6 },
  flipBackCode:    { display:"inline-block", background:"rgba(228,65,10,0.15)", color:"#FF6B3D", fontFamily:T.mono, fontSize:11, padding:"2px 9px", borderRadius:4, border:"1px solid rgba(228,65,10,0.22)", marginBottom:10 },
  flipBackText:    { color:"rgba(255,255,255,0.62)", fontSize:12.5, lineHeight:1.68, margin:0 },
  flipContinueBtn: { display:"flex", alignItems:"center", gap:8, background:T.red, color:"#fff", border:"none", borderRadius:10, padding:"12px 24px", fontSize:14, fontWeight:700, cursor:"pointer", fontFamily:T.body, boxShadow:"0 4px 20px rgba(228,65,10,0.4)", animation:"slideUp 0.25s ease-out" },
  handoffWrap:     { background:"#fff", borderRadius:20, width:400, maxWidth:"92vw", boxShadow:"0 24px 70px rgba(0,0,0,0.28)", overflow:"hidden", animation:"popIn 0.28s cubic-bezier(0.34,1.56,0.64,1)" },
  handoffStripe:   { height:5, background:"linear-gradient(90deg, #0B7A4A 0%, #0EA472 55%, #0052CC 100%)" },
  handoffInner:    { padding:"28px", display:"flex", flexDirection:"column", alignItems:"center" },
  handoffHeading:  { color:T.text, fontSize:16, fontWeight:700, textAlign:"center", marginBottom:28, letterSpacing:"-0.01em" },
  handoffRow:      { display:"flex", alignItems:"center", width:"100%", justifyContent:"center", marginBottom:28 },
  handoffPlayer:   { display:"flex", flexDirection:"column", alignItems:"center", gap:6, width:90 },
  handoffP1:       { width:52, height:52, borderRadius:"50%", background:"#F1F5F9", border:"2px solid #CBD5E1", display:"flex", alignItems:"center", justifyContent:"center", color:"#94A3B8" },
  handoffP2:       { width:52, height:52, borderRadius:"50%", background:T.red, border:`2px solid ${T.red}`, display:"flex", alignItems:"center", justifyContent:"center", color:"#fff", boxShadow:"0 0 0 5px rgba(228,65,10,0.12)", animation:"pulse 2s ease-in-out infinite" },
  handoffName:     { fontSize:12, fontWeight:700, color:T.text },
  handoffRole:     { fontSize:10, color:T.muted, fontFamily:T.mono },
  handoffArrow:    { flex:1, display:"flex", alignItems:"center", gap:2, padding:"0 8px", marginBottom:20 },
  handoffArrowLine:{ flex:1, height:2, background:"linear-gradient(90deg, #CBD5E1 0%, #E4410A 100%)", borderRadius:4 },
  handoffBtn:      { width:"100%", padding:"14px", background:T.red, color:"#fff", border:"none", borderRadius:12, fontSize:14, fontWeight:700, cursor:"pointer", fontFamily:T.body, display:"flex", alignItems:"center", justifyContent:"center", gap:8, boxShadow:"0 4px 20px rgba(228,65,10,0.38)" },
};
