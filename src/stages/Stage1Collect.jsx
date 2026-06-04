import { useState, useRef, useEffect } from "react";
import { useGame } from "../context/GameContext";

const T = {
  white:  "#FFFFFF",
  bg:     "#F7F8FA",
  border: "#E1E4E8",
  text:   "#1A2332",
  sub:    "#5E6C84",
  muted:  "#97A0AF",
  green:  "#0B7A4A",
  greenBg:"#ECFDF5",
  greenBd:"#86EFAC",
  red:    "#E4410A",
  redBg:  "#FEF2F2",
  redBd:  "#F4A4B0",
  blue:   "#0052CC",
  blueBg: "#EFF6FF",
  blueBd: "#BFDBFE",
  body:   "'Segoe UI', system-ui, -apple-system, sans-serif",
  mono:   "'Courier New', monospace",
};

// ── Icons ─────────────────────────────────────────────────────────────────────
const Icon = ({ d, size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" style={{ flexShrink: 0 }}>
    <path d={d} stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
  </svg>
);

const HomeIcon     = () => <Icon d="M2 6.5L8 2l6 4.5V14H10v-4H6v4H2z" />;
const TableIcon    = () => <Icon d="M2 3h12v10H2zm0 4h12M6 3v10" />;
const JobsIcon     = () => <Icon d="M5 3h6l2 3v7H3V6zM5 3l-2 3h10M8 9v3M6.5 10.5h3" />;
const PipeIcon     = () => <Icon d="M2 8h3l2-3h2l2 3h3M5 8l2 3h2l2-3" />;
const ActivityIcon = () => <Icon d="M2 8h2l2-4 2 8 2-5 2 3h2" />;
const SettingsIcon = () => <Icon d="M8 5.5a2.5 2.5 0 100 5 2.5 2.5 0 000-5zM8 2v1.5M8 12.5V14M2 8h1.5M12.5 8H14" />;
const FileIcon     = () => <Icon d="M9 2H4a1 1 0 00-1 1v10a1 1 0 001 1h8a1 1 0 001-1V6zM9 2v4h4" />;
const CheckIcon    = () => <Icon d="M3 8l3 3 7-7" />;
const BoltIcon        = () => <Icon d="M10 2L5 9h5l-4 5 9-8H9z" />;
const ArrowRightIcon  = () => <Icon d="M3 8h10M9 4l4 4-4 4" />;
const UserCircleIcon  = () => <Icon d="M8 6.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5zM2 14c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5" size={20} />;

// Big animated success circle for completion modal
const SuccessCircle = () => (
  <svg width="64" height="64" viewBox="0 0 64 64" fill="none">
    <circle cx="32" cy="32" r="32" fill="#ECFDF5"/>
    <circle cx="32" cy="32" r="22" fill="#D1FAE5"/>
    <path d="M20 32l8 8 16-16" stroke="#0B7A4A" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

// Delta triangle icon for the learning card
const DeltaTriIcon = () => (
  <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
    <path d="M6.5 1.5L12 11H1L6.5 1.5Z" fill="currentColor"/>
  </svg>
);

// Card thumbnail SVGs
const BarChart = ({ c }) => (
  <svg width="40" height="34" viewBox="0 0 40 34" fill="none">
    <rect x="3"  y="20" width="8" height="12" rx="2" fill={c} opacity="0.25"/>
    <rect x="16" y="12" width="8" height="20" rx="2" fill={c} opacity="0.55"/>
    <rect x="29" y="4"  width="8" height="28" rx="2" fill={c}/>
  </svg>
);
const TrendLine = ({ c }) => (
  <svg width="48" height="30" viewBox="0 0 48 30" fill="none">
    <polygon points="2,26 12,16 22,20 34,8 46,4 46,30 2,30" fill={c} opacity="0.08"/>
    <polyline points="2,26 12,16 22,20 34,8 46,4" stroke={c} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
    <circle cx="46" cy="4" r="3" fill={c}/>
  </svg>
);
const PeopleGroup = ({ c }) => (
  <svg width="48" height="30" viewBox="0 0 48 30" fill="none">
    <circle cx="14" cy="10" r="5"  fill={c} opacity="0.35"/>
    <circle cx="34" cy="10" r="5"  fill={c} opacity="0.55"/>
    <circle cx="24" cy="8"  r="6"  fill={c}/>
    <path d="M4 29c0-7 4.5-10 10-10h4"           stroke={c} strokeWidth="2" strokeLinecap="round" opacity="0.35"/>
    <path d="M30 19h4c5.5 0 10 3 10 10"          stroke={c} strokeWidth="2" strokeLinecap="round" opacity="0.55"/>
    <path d="M12 29c0-7 5.4-11 12-11s12 4 12 11" stroke={c} strokeWidth="2" strokeLinecap="round"/>
  </svg>
);
const SupplyChain = ({ c }) => (
  <svg width="48" height="30" viewBox="0 0 48 30" fill="none">
    <circle cx="8"  cy="15" r="5" fill={c} opacity="0.3"/>
    <circle cx="24" cy="8"  r="5" fill={c} opacity="0.6"/>
    <circle cx="40" cy="15" r="5" fill={c}/>
    <line x1="13" y1="13" x2="19" y2="10" stroke={c} strokeWidth="1.5"/>
    <line x1="29" y1="10" x2="35" y2="13" stroke={c} strokeWidth="1.5"/>
    <line x1="24" y1="13" x2="24" y2="26" stroke={c} strokeWidth="1.5" strokeDasharray="3 2"/>
  </svg>
);
const QualityCheck = ({ c }) => (
  <svg width="40" height="32" viewBox="0 0 40 32" fill="none">
    <rect x="4" y="4" width="32" height="24" rx="3" stroke={c} strokeWidth="1.5"/>
    <path d="M13 16l5 5 9-9" stroke={c} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);
const SchemaIcon2 = ({ c }) => (
  <svg width="44" height="30" viewBox="0 0 44 30" fill="none">
    <rect x="2"  y="4"  width="18" height="8" rx="2" stroke={c} strokeWidth="1.4"/>
    <rect x="24" y="4"  width="18" height="8" rx="2" stroke={c} strokeWidth="1.4"/>
    <rect x="13" y="18" width="18" height="8" rx="2" stroke={c} strokeWidth="1.4" fill={c} fillOpacity="0.1"/>
    <line x1="11" y1="12" x2="22" y2="18" stroke={c} strokeWidth="1.2"/>
    <line x1="33" y1="12" x2="22" y2="18" stroke={c} strokeWidth="1.2"/>
  </svg>
);

// ── Static data ────────────────────────────────────────────────────────────────
const HIDDEN_FILES = [
  { id: "sales_2023", name: "sales_2023.csv",  size: "2.1 MB", rows: 45210 },
  { id: "customers",  name: "customers.csv",   size: "880 KB", rows: 12400 },
  { id: "products",   name: "products.json",   size: "340 KB", rows: 3200  },
  { id: "returns",    name: "returns_q4.csv",  size: "1.4 MB", rows: 8900  },
  { id: "suppliers",  name: "suppliers.csv",   size: "210 KB", rows: 540   },
];

const SIDEBAR_ITEMS = [
  { label: "Home",          Icon: HomeIcon,     action: "safe"          },
  { label: "Data Explorer", Icon: TableIcon,    action: "trap-popup"    },
  { label: "Jobs",          Icon: JobsIcon,     action: "find-products" },
  { label: "Pipelines",     Icon: PipeIcon,     action: "trap-popup"    },
  { label: "Activity",      Icon: ActivityIcon, action: "safe"          },
  { label: "Settings",      Icon: SettingsIcon, action: "safe"          },
];

const CARDS = [
  { id:"returns",  title:"Q4 Performance Report", sub:"Returns & refunds analysis",  accent:"#E4410A", accentBg:"#FFF3EE", Thumb: BarChart,     action:"find"       },
  { id:"c1",       title:"Financial Overview",    sub:"Consolidated results 2024",    accent:"#0052CC", accentBg:"#EFF6FF", Thumb: TrendLine,    action:"trap-404"   },
  { id:"c2",       title:"HR Analytics",          sub:"Headcount & engagement",       accent:"#7C3AED", accentBg:"#F5F3FF", Thumb: PeopleGroup,  action:"trap-popup" },
  { id:"suppliers",title:"Supply Chain",          sub:"Vendor & inventory data",      accent:"#0D9488", accentBg:"#F0FDFA", Thumb: SupplyChain,  action:"find"       },
  { id:"c4",       title:"Data Quality",          sub:"Validation & anomaly checks",  accent:"#059669", accentBg:"#ECFDF5", Thumb: QualityCheck, action:"trap-404"   },
  { id:"c5",       title:"Schema Registry",       sub:"Table definitions & lineage",  accent:"#D97706", accentBg:"#FFFBEB", Thumb: SchemaIcon2,  action:"trap-popup" },
];

// ── Component ─────────────────────────────────────────────────────────────────
export default function Stage1Collect() {
  const { completeStage, applyPenalty, recordError, timeLeft, formatTime, isTimeCritical } = useGame();
  const [found,         setFound]         = useState([]);
  const [notification,  setNotification]  = useState(null);
  const [trapPopup,     setTrapPopup]     = useState(false);
  const [logoFound,     setLogoFound]     = useState(false);
  const [hovered,       setHovered]       = useState(null);
  const [collectorOpen, setCollectorOpen] = useState(false);
  // "card" = flip-card lesson screen, "handoff" = pass-keyboard screen
  const [doneStep,   setDoneStep]   = useState(null);
  const [cardFlipped, setCardFlipped] = useState(false);

  // Ref to cancel stale notification timer
  const notifTimer = useRef(null);

  // Derived state — must be declared before useEffect that reads them
  const progress = found.length;
  const allFound = progress >= HIDDEN_FILES.length;

  const showNotif = (msg, type = "info") => {
    if (notifTimer.current) clearTimeout(notifTimer.current);
    setNotification({ msg, type });
    notifTimer.current = setTimeout(() => setNotification(null), 3000);
  };

  // When all 5 files are found: auto-open the collector so the commit button is visible
  useEffect(() => {
    if (allFound) setCollectorOpen(true);
  }, [allFound]);

  const findFile = (fileId) => {
    if (found.includes(fileId)) return; // quick guard (stale but fine for normal gameplay)

    const file = HIDDEN_FILES.find(f => f.id === fileId);
    if (!file) return;

    // Atomic idempotent update — functional updater ensures no double-add under batching
    setFound(prev => prev.includes(fileId) ? prev : [...prev, fileId]);

    // NOTE: do NOT open the collector here — the fixed popup (z-index 200) would
    // physically block clicks on the underlying page, making the 5th file impossible
    // to click. The collector only auto-opens via useEffect when allFound = true.

    showNotif(`Auto Loader: ${file.name} detected and staged`, "success");
  };

  const triggerTrap = (type) => {
    recordError(1);
    applyPenalty("Trap clicked in step 1");
    if (type === "404") {
      showNotif("404 — Resource not found. −90 seconds.", "error");
    } else {
      setTrapPopup(true);
    }
  };

  const handleSidebarClick = (item) => {
    if (item.action === "safe")          return;
    if (item.action === "trap-popup")    triggerTrap("popup");
    if (item.action === "trap-404")      triggerTrap("404");
    if (item.action === "find-products") findFile("products");
  };

  const handleCardClick = (card) => {
    if (card.action === "find")            findFile(card.id);
    else if (card.action === "trap-404")   triggerTrap("404");
    else if (card.action === "trap-popup") triggerTrap("popup");
  };

  const handleCommit = () => {
    if (found.length < HIDDEN_FILES.length) return;
    setCardFlipped(false);
    setDoneStep("card");
  };

  const handleStartStage2 = () => completeStage(1, 0);

  return (
    <div style={s.wrapper}>

      {/* ── Floating notification ── */}
      {notification && (
        <div style={{
          ...s.notif,
          background: notification.type === "success" ? T.greenBg
                    : notification.type === "error"   ? T.redBg : T.blueBg,
          border: `1px solid ${notification.type === "success" ? T.greenBd
                              : notification.type === "error"   ? T.redBd : T.blueBd}`,
          color:  notification.type === "success" ? T.green
                : notification.type === "error"   ? T.red : T.blue,
        }}>
          {notification.msg}
        </div>
      )}

      {/* ── Trap modal ── */}
      {trapPopup && (
        <div style={s.overlay}>
          <div style={s.modal}>
            <div style={s.modalBadge}>ACCESS DENIED</div>
            <h3 style={s.modalTitle}>Authentication required</h3>
            <p style={s.modalText}>
              This resource is restricted. Your session token does not have sufficient
              permissions.<br />
              <span style={{ color: T.red }}>Error 403 — Contact your data platform administrator.</span>
            </p>
            <div style={{ display:"flex", justifyContent:"flex-end" }}>
              <button onClick={() => setTrapPopup(false)} style={s.modalCloseBtn}>
                Close (−90s penalty)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Layout ── */}
      <div style={s.layout}>

        {/* ── SIDEBAR ── */}
        <aside style={s.sidebar}>

          {/* Logo — HIDDEN FILE 1: sales_2023.csv */}
          <div style={s.sidebarLogoWrap} onClick={() => { setLogoFound(true); findFile("sales_2023"); }}>
            <div style={{ ...s.logoImgBox, outline: logoFound ? `2px solid ${T.greenBd}` : "none" }}>
              <img src="/acmecorp-logo.png" alt="ISIbricks logo" style={s.logoImg} />
            </div>
            <div>
              <div style={s.logoName}>ISIbricks</div>
              <div style={s.logoSub}>Data Portal</div>
            </div>
          </div>

          <div style={s.sidebarDivider} />

          {/* Section label */}
          <div style={s.sidebarSection}>Navigation</div>

          {/* Nav items */}
          <nav style={s.sidebarNav}>
            {SIDEBAR_ITEMS.map(item => {
              const isActive = item.label === "Home";
              const isHov    = hovered === item.label && !isActive;
              return (
                <div
                  key={item.label}
                  style={{
                    ...s.sideItem,
                    ...(isActive ? s.sideItemActive : {}),
                    ...(isHov   ? s.sideItemHover  : {}),
                  }}
                  onMouseEnter={() => setHovered(item.label)}
                  onMouseLeave={() => setHovered(null)}
                  onClick={() => handleSidebarClick(item)}
                >
                  <item.Icon />
                  <span style={s.sideItemLabel}>{item.label}</span>
                </div>
              );
            })}
          </nav>

          <div style={{ flex: 1 }} />
          <div style={s.sidebarDivider} />

          {/* Bottom — HIDDEN FILE 2: customers.csv */}
          <div style={s.sidebarBottom}>
            <div style={s.sidebarUser}>
              <div style={s.navAvatar}>JD</div>
              <div>
                <div style={s.sidebarUserName}>J. Dupont</div>
                <div style={s.sidebarUserRole}>Data Engineer</div>
              </div>
            </div>
            <div style={s.versionTag} onClick={(e) => { e.stopPropagation(); findFile("customers"); }}>
              v2.4.1
            </div>
          </div>
        </aside>

        {/* ── MAIN CONTENT ── */}
        <div style={s.main}>

          {/* Hint banner */}
          <div style={s.hintBanner}>
            <div style={s.hintIcon}><BoltIcon /></div>
            <div style={s.hintBody}>
              <div style={s.hintTitle}>Auto Loader — incomplete ingestion detected</div>
              <div style={s.hintText}>
                5 source files are scattered across this portal. Click on the logo, cards,
                sidebar links, and the footer to locate them. Each discovery stages the
                file into your Delta table.
              </div>
            </div>
            <div style={s.hintBadge}>{progress} / {HIDDEN_FILES.length}</div>
          </div>

          {/* Stats row */}
          <div style={s.statsRow}>
            {[
              { label: "Tables",    value: "24"        },
              { label: "Records",   value: "98.4K"     },
              { label: "Last sync", value: "2 min ago" },
              { label: "Status",    value: "Live",          color: T.green },
              { label: "Staged",    value: `${progress}/5`, color: allFound ? T.green : T.blue },
            ].map((st, i, arr) => (
              <div key={st.label} style={{ ...s.stat, borderRight: i < arr.length - 1 ? `1px solid ${T.border}` : "none" }}>
                <div style={{ ...s.statVal, color: st.color || T.text }}>{st.value}</div>
                <div style={s.statLabel}>{st.label}</div>
              </div>
            ))}
          </div>

          {/* Cards */}
          <div style={s.sectionTitle}>Data Modules</div>
          <div style={s.grid}>
            {CARDS.map(card => {
              const isFound = found.includes(card.id);
              const isHov   = hovered === card.id;
              return (
                <div
                  key={card.id}
                  style={{
                    ...s.card,
                    borderColor: isFound ? T.greenBd : isHov ? card.accent + "55" : T.border,
                    boxShadow:   isHov ? "0 4px 16px rgba(0,0,0,0.09)" : "0 1px 3px rgba(0,0,0,0.04)",
                    transform:   isHov ? "translateY(-2px)" : "none",
                    transition:  "all 0.18s ease",
                    cursor:      "pointer",
                  }}
                  onClick={() => handleCardClick(card)}
                  onMouseEnter={() => setHovered(card.id)}
                  onMouseLeave={() => setHovered(null)}
                >
                  <div style={{ ...s.cardThumb, background: isFound ? T.greenBg : card.accentBg }}>
                    {isFound
                      ? <span style={s.cardCollected}><CheckIcon /> Collected</span>
                      : <card.Thumb c={card.accent} />}
                  </div>
                  <div style={s.cardBody}>
                    <div style={s.cardTitle}>{card.title}</div>
                    <div style={s.cardSub}>{card.sub}</div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Footer */}
          <div style={s.footer}>
            <span style={s.footerLink} onClick={() => findFile("sales_2023")}>
              © 2024 ISIbricks Inc.
            </span>
            <span style={s.footerDot}>·</span>
            <span style={s.footerLink} onClick={() => findFile("suppliers")}>
              Legal Notice
            </span>
            <span style={s.footerDot}>·</span>
            <span style={s.footerLink} onClick={() => triggerTrap("404")}>
              Privacy Policy
            </span>
            <span style={{ ...s.footerLink, marginLeft:"auto", cursor:"default" }}>
              Build: 20240115-prod
            </span>
          </div>

        </div>{/* /main */}
      </div>{/* /layout */}

      {/* ── Floating collector ── */}
      <div style={s.collector}>
        {collectorOpen && allFound && (
          <div style={s.collectorList}>
            <div style={s.collectorHeader}>
              <div style={s.collectorTitle}><FileIcon /> _delta_log — staged files</div>
              <button style={s.collectorClose} onClick={() => setCollectorOpen(false)}>✕</button>
            </div>
            {HIDDEN_FILES.map(file => {
              const isFound = found.includes(file.id);
              return (
                <div key={file.id} style={{ ...s.collectorItem, opacity: isFound ? 1 : 0.3 }}>
                  <span style={{ color: isFound ? T.green : T.muted, display:"flex" }}>
                    {isFound ? <CheckIcon /> : <FileIcon />}
                  </span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize:11, fontFamily: T.mono, color: isFound ? T.text : T.muted, fontWeight: isFound ? 600 : 400, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>
                      {isFound ? file.name : "— not yet staged —"}
                    </div>
                    {isFound && (
                      <div style={{ fontSize:10, color: T.sub }}>{file.size} · {file.rows.toLocaleString()} rows</div>
                    )}
                  </div>
                </div>
              );
            })}
            {allFound && (
              <button onClick={handleCommit} style={s.commitBtn}>
                <span>Commit batch to Delta Table</span>
                <ArrowRightIcon />
              </button>
            )}
          </div>
        )}

        {/* Pill — non-interactive (display only) until all 5 found to avoid blocking page clicks */}
        <div
          style={{
            ...s.collectorPill,
            background: allFound ? T.green : T.blue,
            boxShadow:  allFound ? "0 4px 20px rgba(11,122,74,0.4)" : "0 4px 20px rgba(0,82,204,0.35)",
            cursor: allFound ? "pointer" : "default",
            pointerEvents: allFound ? "auto" : "none",
          }}
          onClick={allFound ? handleCommit : undefined}
        >
          <FileIcon />
          <span style={{ fontSize:13, fontWeight:700 }}>
            {allFound ? "All files found!" : `${progress} / ${HIDDEN_FILES.length} files`}
          </span>
          {allFound && <span style={{ fontSize:11, opacity:0.9 }}>Click to commit</span>}
        </div>
      </div>

      {/* ── SCREEN 1: Flip-card lesson ── */}
      {doneStep === "card" && (
        <div style={s.overlay2}>
          <div style={s.flipWrap}>

            <div style={s.flipStageLabel}>Stage 1 · Data Collection</div>
            <div style={s.flipTitle}><SuccessCircle /><span>All Files Staged</span></div>

            {/* 3-D flip card */}
            <div
              style={{ perspective: 1000, width: "100%", marginBottom: 20 }}
              onClick={() => !cardFlipped && setCardFlipped(true)}
            >
              <div style={{
                position: "relative", width: "100%", height: 196,
                transformStyle: "preserve-3d",
                transition: "transform 0.55s cubic-bezier(0.4,0,0.2,1)",
                transform: cardFlipped ? "rotateY(180deg)" : "rotateY(0deg)",
                cursor: cardFlipped ? "default" : "pointer",
              }}>

                {/* FRONT */}
                <div style={{ ...s.flipFace, ...s.flipFront }}>
                  <div style={s.flipFrontBig}>Stage 1 Complete</div>
                  <div style={s.flipFrontSub}>5 files ingested · 70.2K rows staged</div>
                  <div style={s.flipFrontHint}><ArrowRightIcon />Tap to reveal your Delta Lake lesson</div>
                </div>

                {/* BACK */}
                <div style={{ ...s.flipFace, ...s.flipBack }}>
                  <div style={s.flipBackHeader}>
                    <div style={s.flipBackIcon}><DeltaTriIcon /></div>
                    <span style={s.flipBackTag}>Delta Lake Concept</span>
                  </div>
                  <div style={s.flipBackTitle}>Delta Table & Transaction Log</div>
                  <div style={s.flipBackCode}>_delta_log/ · 00000000000000000001.json</div>
                  <p style={s.flipBackText}>
                    Every Delta table has a <em style={{ color: "#fff" }}>_delta_log/</em> folder.
                    Each write — INSERT, DELETE, UPDATE — appends a JSON entry to that log.
                    The log is the source of truth: Delta reads it to reconstruct the table state,
                    enable time travel, and guarantee ACID. The 5 files you staged became
                    version <em style={{ color: "#fff" }}>v1</em> of your Delta table.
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

      {/* ── SCREEN 2: Pass keyboard handoff ── */}
      {doneStep === "handoff" && (
        <div style={s.overlay2}>
          <div style={s.handoffWrap}>
            <div style={s.handoffStripe} />
            <div style={s.handoffInner}>
              <div style={s.handoffHeading}>Pass keyboard to the next player</div>
              <div style={s.handoffRow}>
                <div style={s.handoffPlayer}>
                  <div style={s.handoffP1}><CheckIcon /></div>
                  <div style={s.handoffName}>Player 1</div>
                  <div style={s.handoffRole}>Data Collector</div>
                </div>
                <div style={s.handoffArrow}>
                  <div style={s.handoffArrowLine} />
                  <div style={{ color: T.red, display: "flex" }}><ArrowRightIcon /></div>
                </div>
                <div style={s.handoffPlayer}>
                  <div style={s.handoffP2}><UserCircleIcon /></div>
                  <div style={s.handoffName}>Player 2</div>
                  <div style={s.handoffRole}>Data Cleaner</div>
                </div>
              </div>
              <button onClick={handleStartStage2} style={s.handoffBtn}>
                <span>Begin Stage 2 — Clean Data</span>
                <ArrowRightIcon />
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes popIn {
          from { opacity:0; transform:scale(0.94) translateY(10px); }
          to   { opacity:1; transform:scale(1)    translateY(0);     }
        }
        @keyframes slideUp {
          from { opacity:0; transform:translateY(12px); }
          to   { opacity:1; transform:translateY(0);    }
        }
        @keyframes pulse {
          0%, 100% { box-shadow: 0 0 0 5px rgba(228,65,10,0.12); }
          50%       { box-shadow: 0 0 0 10px rgba(228,65,10,0.04); }
        }
      `}</style>
    </div>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────
const s = {
  wrapper: {
    height: "calc(100vh - 52px)",
    background: T.bg,
    fontFamily: T.body,
    position: "relative",
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
  },

  // Overlays / modals
  notif: {
    position: "fixed", top: 68, left: "50%", transform: "translateX(-50%)",
    zIndex: 400, padding: "10px 22px", borderRadius: 8,
    fontSize: 13, fontWeight: 600,
    boxShadow: "0 4px 24px rgba(0,0,0,0.12)", whiteSpace: "nowrap",
    animation: "slideUp 0.2s ease-out",
  },
  overlay: {
    position: "fixed", inset: 0, background: "rgba(15,23,42,0.45)",
    zIndex: 300, display: "flex", alignItems: "center", justifyContent: "center",
  },
  modal: {
    background: T.white, border: `1px solid ${T.border}`,
    borderRadius: 14, padding: 28, maxWidth: 400, width: "90%",
    boxShadow: "0 12px 48px rgba(0,0,0,0.18)",
    animation: "popIn 0.2s ease-out",
  },
  modalBadge: {
    display: "inline-block",
    background: T.redBg, color: T.red, border: `1px solid ${T.redBd}`,
    borderRadius: 4, padding: "2px 8px", fontSize: 10, fontWeight: 700,
    letterSpacing: "0.08em", marginBottom: 10, fontFamily: T.mono,
  },
  modalTitle:    { color: T.text, fontWeight: 700, fontSize: 16, marginBottom: 8 },
  modalText:     { color: T.sub,  fontSize: 13, lineHeight: 1.65, marginBottom: 20 },
  modalCloseBtn: {
    background: T.redBg, color: T.red, border: `1px solid ${T.redBd}`,
    borderRadius: 6, padding: "8px 18px", cursor: "pointer",
    fontSize: 12, fontFamily: T.body, fontWeight: 600,
  },

  // Layout
  layout: { display: "flex", flex: 1, overflow: "hidden" },

  // ── Sidebar — brand red background ──
  sidebar: {
    width: 220, flexShrink: 0,
    background: "#E4410A",
    borderRight: "none",
    display: "flex", flexDirection: "column",
    overflow: "hidden",
    boxShadow: "2px 0 12px rgba(228,65,10,0.25)",
  },

  sidebarLogoWrap: {
    display: "flex", alignItems: "center", gap: 11,
    padding: "16px 18px",
    cursor: "pointer",
    flexShrink: 0,
  },
  logoImgBox: {
    width: 36, height: 36,
    borderRadius: 8,
    overflow: "hidden",
    display: "flex", alignItems: "center", justifyContent: "center",
    background: "#fff",            // white box so the red logo stays visible
    flexShrink: 0,
    transition: "box-shadow 0.3s",
    boxShadow: "0 1px 4px rgba(0,0,0,0.15)",
  },
  logoImg: { width: 30, height: 30, objectFit: "contain" },
  logoName: { color: "#fff", fontWeight: 700, fontSize: 16, letterSpacing: "-0.025em", lineHeight: 1.2 },
  logoSub:  { color: "rgba(255,255,255,0.65)", fontSize: 10, fontFamily: T.mono, marginTop: 2 },

  sidebarDivider: { height: 1, background: "rgba(255,255,255,0.18)", flexShrink: 0 },

  sidebarSection: {
    padding: "14px 18px 6px",
    fontSize: 10, fontWeight: 700,
    color: "rgba(255,255,255,0.55)",
    textTransform: "uppercase", letterSpacing: "0.09em",
    flexShrink: 0,
  },

  sidebarNav: {
    display: "flex", flexDirection: "column", gap: 2,
    padding: "0 8px",
    overflowY: "auto",
  },
  sideItem: {
    display: "flex", alignItems: "center", gap: 10,
    padding: "9px 12px",
    borderRadius: 7,
    cursor: "pointer", color: "rgba(255,255,255,0.80)", fontSize: 13.5,
    transition: "background 0.14s, color 0.14s",
    userSelect: "none",
  },
  sideItemHover:  { background: "rgba(255,255,255,0.12)", color: "#fff" },
  sideItemActive: { background: "#fff", color: "#E4410A", fontWeight: 700 },
  sideItemLabel:  { letterSpacing: "-0.01em" },

  sidebarBottom: {
    padding: "12px 16px",
    display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8,
    flexShrink: 0,
  },
  sidebarUser: { display: "flex", alignItems: "center", gap: 9, minWidth: 0 },
  navAvatar: {
    width: 30, height: 30, borderRadius: "50%",
    background: "rgba(255,255,255,0.22)", color: "#fff",
    border: "1.5px solid rgba(255,255,255,0.45)",
    display: "flex", alignItems: "center", justifyContent: "center",
    fontSize: 10, fontWeight: 700, flexShrink: 0,
  },
  sidebarUserName: { color: "#fff",                        fontSize: 12.5, fontWeight: 600, whiteSpace: "nowrap" },
  sidebarUserRole: { color: "rgba(255,255,255,0.60)",      fontSize: 10.5, marginTop: 1 },
  versionTag: {
    color: "rgba(255,255,255,0.75)", fontSize: 10.5, fontFamily: T.mono, cursor: "pointer",
    padding: "3px 8px", borderRadius: 5,
    border: "1px solid rgba(255,255,255,0.30)", background: "rgba(255,255,255,0.10)",
    flexShrink: 0, whiteSpace: "nowrap",
    transition: "background 0.2s",
  },

  // ── Main content ──
  main: {
    flex: 1, minWidth: 0,
    padding: "22px 28px 0",
    display: "flex", flexDirection: "column", gap: 16,
    overflowY: "auto",
  },

  // Hint banner
  hintBanner: {
    display: "flex", alignItems: "center", gap: 14,
    background: T.blueBg, border: `1px solid ${T.blueBd}`,
    borderRadius: 10, padding: "14px 18px", flexShrink: 0,
  },
  hintIcon: {
    color: T.blue, display: "flex", flexShrink: 0,
    background: T.white, borderRadius: 8, padding: 8,
    border: `1px solid ${T.blueBd}`,
  },
  hintBody:  { flex: 1 },
  hintTitle: { color: T.blue, fontWeight: 700, fontSize: 14, marginBottom: 3 },
  hintText:  { color: "#334E88", fontSize: 12.5, lineHeight: 1.6 },
  hintBadge: {
    background: T.blue, color: "#fff",
    borderRadius: 20, padding: "5px 16px",
    fontSize: 13, fontWeight: 700, flexShrink: 0, fontFamily: T.mono,
  },

  // Stats
  statsRow: {
    display: "flex", flexShrink: 0,
    background: T.white, border: `1px solid ${T.border}`,
    borderRadius: 10, overflow: "hidden",
  },
  stat:      { flex: 1, padding: "13px 16px" },
  statVal:   { fontSize: 19, fontWeight: 700, fontFamily: T.mono },
  statLabel: { fontSize: 10, color: T.muted, textTransform: "uppercase", letterSpacing: "0.07em", marginTop: 2 },

  sectionTitle: {
    color: T.sub, fontSize: 11, fontWeight: 700,
    textTransform: "uppercase", letterSpacing: "0.08em",
    flexShrink: 0,
  },

  // Cards
  grid: { display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14, flexShrink: 0 },
  card: {
    background: T.white, border: `1px solid ${T.border}`,
    borderRadius: 10, overflow: "hidden",
  },
  cardThumb: {
    height: 86, display:"flex", alignItems:"center", justifyContent:"center",
    transition: "background 0.25s",
    borderBottom: `1px solid ${T.border}`,
  },
  cardCollected: {
    color: T.green, display:"flex", alignItems:"center", gap:6,
    fontSize:12, fontWeight:700,
  },
  cardBody:  { padding: "12px 14px 14px" },
  cardTitle: { color: T.text, fontWeight: 600, fontSize: 13, marginBottom: 3 },
  cardSub:   { color: T.muted, fontSize: 11 },

  // Footer
  footer: {
    display: "flex", alignItems: "center", gap: 8,
    padding: "14px 0 20px",
    borderTop: `1px solid ${T.border}`,
    marginTop: "auto", flexShrink: 0,
  },
  footerLink: { color: T.muted, fontSize: 11.5, fontFamily: T.mono, cursor: "pointer" },
  footerDot:  { color: T.muted, fontSize: 11 },

  // ── Floating collector ──
  collector: {
    position: "fixed", bottom: 24, right: 24, zIndex: 200,
    display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 8,
  },
  collectorList: {
    background: T.white, border: `1px solid ${T.border}`,
    borderRadius: 12, padding: "12px 14px", width: 264,
    boxShadow: "0 8px 40px rgba(0,0,0,0.13)",
    display: "flex", flexDirection: "column", gap: 8,
    animation: "popIn 0.2s ease-out",
  },
  collectorHeader: {
    display: "flex", alignItems: "center", justifyContent: "space-between",
    paddingBottom: 8, borderBottom: `1px solid ${T.border}`,
  },
  collectorTitle: {
    display: "flex", alignItems: "center", gap: 6,
    color: T.sub, fontSize: 10, fontWeight: 700,
    textTransform: "uppercase", letterSpacing: "0.07em",
    fontFamily: T.mono,
  },
  collectorClose: {
    background: "none", border: "none", cursor: "pointer",
    color: T.muted, fontSize: 12, padding: "0 2px", fontFamily: T.body,
  },
  collectorItem: {
    display: "flex", alignItems: "flex-start", gap: 9,
    padding: "4px 0", transition: "opacity 0.3s",
  },
  commitBtn: {
    padding: "12px 22px",
    background: T.blue, color: "#fff",
    border: "none", borderRadius: 8,
    fontSize: 14, fontWeight: 700, cursor: "pointer", fontFamily: T.body,
    boxShadow: "0 2px 8px rgba(0,82,204,0.22)",
    display: "flex", alignItems: "center", gap: 8,
    marginTop: 8, alignSelf: "flex-start",
  },
  collectorPill: {
    display: "flex", alignItems: "center", flexDirection: "row", gap: 9,
    color: "#fff", borderRadius: 30,
    padding: "11px 20px", cursor: "pointer",
    transition: "all 0.25s ease",
  },

  // ── Shared overlay ──
  overlay2: {
    position: "fixed", inset: 0,
    background: "rgba(10,18,32,0.75)",
    backdropFilter: "blur(10px)", WebkitBackdropFilter: "blur(10px)",
    zIndex: 600,
    display: "flex", alignItems: "center", justifyContent: "center", padding: 24,
  },

  // ── Screen 1: Flip card ──
  flipWrap: {
    display: "flex", flexDirection: "column", alignItems: "center",
    width: "100%", maxWidth: 420,
    animation: "popIn 0.28s cubic-bezier(0.34,1.56,0.64,1)",
  },
  flipStageLabel: {
    color: "rgba(255,255,255,0.5)", fontSize: 11, fontWeight: 700,
    textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 10,
  },
  flipTitle: {
    display: "flex", alignItems: "center", gap: 12,
    color: "#fff", fontSize: 22, fontWeight: 800, letterSpacing: "-0.02em",
    marginBottom: 20,
  },
  // Card faces — shared base
  flipFace: {
    position: "absolute", inset: 0, borderRadius: 16,
    backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden",
    display: "flex", flexDirection: "column", alignItems: "center",
    justifyContent: "center", padding: "24px 28px", textAlign: "center",
  },
  flipFront: {
    background: "#fff",
    boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
  },
  flipBack: {
    background: "#0F172A",
    transform: "rotateY(180deg)",
    alignItems: "flex-start", textAlign: "left",
    boxShadow: "0 20px 60px rgba(0,0,0,0.4)",
  },
  flipFrontBig: { color: T.text, fontSize: 20, fontWeight: 800, letterSpacing: "-0.02em", marginBottom: 6 },
  flipFrontSub: { color: T.muted, fontSize: 12, fontFamily: T.mono, marginBottom: 18 },
  flipFrontHint: {
    display: "flex", alignItems: "center", gap: 6,
    color: T.blue, fontSize: 12, fontWeight: 600,
    background: T.blueBg, border: `1px solid ${T.blueBd}`,
    padding: "7px 14px", borderRadius: 20,
  },
  // Back face content
  flipBackHeader: { display: "flex", alignItems: "center", gap: 8, marginBottom: 10 },
  flipBackIcon: {
    width: 22, height: 22, borderRadius: 5, flexShrink: 0,
    background: "rgba(228,65,10,0.2)", color: "#E4410A",
    display: "flex", alignItems: "center", justifyContent: "center",
  },
  flipBackTag:   { color: "rgba(255,255,255,0.35)", fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em" },
  flipBackTitle: { color: "#fff", fontSize: 18, fontWeight: 800, letterSpacing: "-0.02em", marginBottom: 6 },
  flipBackCode:  {
    display: "inline-block", background: "rgba(228,65,10,0.15)", color: "#FF6B3D",
    fontFamily: T.mono, fontSize: 11, padding: "2px 9px", borderRadius: 4,
    border: "1px solid rgba(228,65,10,0.22)", marginBottom: 10,
  },
  flipBackText:  { color: "rgba(255,255,255,0.62)", fontSize: 12.5, lineHeight: 1.68, margin: 0 },
  // Continue button
  flipContinueBtn: {
    display: "flex", alignItems: "center", gap: 8,
    background: T.red, color: "#fff",
    border: "none", borderRadius: 10, padding: "12px 24px",
    fontSize: 14, fontWeight: 700, cursor: "pointer", fontFamily: T.body,
    boxShadow: "0 4px 20px rgba(228,65,10,0.4)",
    animation: "slideUp 0.25s ease-out",
  },

  // ── Screen 2: Handoff ──
  handoffWrap: {
    background: "#fff", borderRadius: 20, width: 400, maxWidth: "92vw",
    boxShadow: "0 24px 70px rgba(0,0,0,0.28), 0 0 0 1px rgba(0,0,0,0.05)",
    overflow: "hidden",
    animation: "popIn 0.28s cubic-bezier(0.34,1.56,0.64,1)",
  },
  handoffStripe: { height: 5, background: "linear-gradient(90deg, #0B7A4A 0%, #0EA472 55%, #0052CC 100%)" },
  handoffInner:  { padding: "28px 28px 28px", display: "flex", flexDirection: "column", alignItems: "center" },
  handoffHeading: {
    color: T.text, fontSize: 16, fontWeight: 700, textAlign: "center",
    marginBottom: 28, letterSpacing: "-0.01em",
  },
  handoffRow: { display: "flex", alignItems: "center", width: "100%", justifyContent: "center", marginBottom: 28 },
  handoffPlayer: { display: "flex", flexDirection: "column", alignItems: "center", gap: 6, width: 90 },
  handoffP1: {
    width: 52, height: 52, borderRadius: "50%",
    background: "#F1F5F9", border: "2px solid #CBD5E1",
    display: "flex", alignItems: "center", justifyContent: "center", color: "#94A3B8",
  },
  handoffP2: {
    width: 52, height: 52, borderRadius: "50%",
    background: T.red, border: `2px solid ${T.red}`,
    display: "flex", alignItems: "center", justifyContent: "center", color: "#fff",
    boxShadow: "0 0 0 5px rgba(228,65,10,0.12)",
    animation: "pulse 2s ease-in-out infinite",
  },
  handoffName:  { fontSize: 12, fontWeight: 700, color: T.text },
  handoffRole:  { fontSize: 10, color: T.muted, fontFamily: T.mono },
  handoffArrow: { flex: 1, display: "flex", alignItems: "center", gap: 2, padding: "0 8px", marginBottom: 20 },
  handoffArrowLine: { flex: 1, height: 2, background: "linear-gradient(90deg, #CBD5E1 0%, #E4410A 100%)", borderRadius: 4 },
  handoffBtn: {
    width: "100%", padding: "14px",
    background: T.red, color: "#fff",
    border: "none", borderRadius: 12,
    fontSize: 14, fontWeight: 700, cursor: "pointer", fontFamily: T.body,
    display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
    boxShadow: "0 4px 20px rgba(228,65,10,0.38)",
  },
};
