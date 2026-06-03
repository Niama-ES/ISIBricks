import { useState } from "react";
import { useGame } from "../context/GameContext";

// ── Theme ─────────────────────────────────────────────────────────────────────
const T = {
  white:"#FFFFFF", bg:"#F7F8FA", border:"#E1E4E8",
  text:"#1A2332", sub:"#5E6C84", muted:"#97A0AF",
  green:"#0B7A4A", greenBg:"#ECFDF5", greenBd:"#86EFAC",
  red:"#E4410A",   redBg:"#FEF2F2",   redBd:"#F4A4B0",
  blue:"#0052CC",  blueBg:"#EFF6FF",  blueBd:"#BFDBFE",
  amber:"#92400E", amberBg:"#FFFBEB", amberBd:"#FDE68A",
  body:"'Segoe UI', system-ui, -apple-system, sans-serif",
  mono:"'Courier New', monospace",
};

// ── Icons ─────────────────────────────────────────────────────────────────────
const Icon = ({ d, size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" style={{ flexShrink:0 }}>
    <path d={d} stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
  </svg>
);
const HomeIcon      = () => <Icon d="M2 6.5L8 2l6 4.5V14H10v-4H6v4H2z" />;
const TableIcon     = () => <Icon d="M2 3h12v10H2zm0 4h12M6 3v10" />;
const CheckIcon     = () => <Icon d="M3 8l3 3 7-7" />;
const ActivityIcon  = () => <Icon d="M2 8h2l2-4 2 8 2-5 2 3h2" />;
const TrashIcon     = () => <Icon d="M3 5h10M5 5V3h6v2M6 8v5M10 8v5M4 5l1 8h6l1-8" />;
const SettingsIcon  = () => <Icon d="M8 5.5a2.5 2.5 0 100 5 2.5 2.5 0 000-5zM8 2v1.5M8 12.5V14M2 8h1.5M12.5 8H14" />;
const ArrowRightIcon= () => <Icon d="M3 8h10M9 4l4 4-4 4" />;
const BoltIcon      = () => <Icon d="M10 2L5 9h5l-4 5 9-8H9z" />;
const UserCircleIcon= () => <Icon d="M8 6.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5zM2 14c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5" size={20}/>;
const DeltaTriIcon  = () => <svg width="13" height="13" viewBox="0 0 13 13" fill="none"><path d="M6.5 1.5L12 11H1L6.5 1.5Z" fill="currentColor"/></svg>;
const SuccessCircle = () => (
  <svg width="64" height="64" viewBox="0 0 64 64" fill="none">
    <circle cx="32" cy="32" r="32" fill="#ECFDF5"/>
    <circle cx="32" cy="32" r="22" fill="#D1FAE5"/>
    <path d="M20 32l8 8 16-16" stroke="#0B7A4A" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

// ── Sidebar ───────────────────────────────────────────────────────────────────
const SIDEBAR_ITEMS = [
  { label:"Vacuum",       Icon:TrashIcon    },
  { label:"Storage",      Icon:TableIcon    },
  { label:"Version Log",  Icon:ActivityIcon },
  { label:"Delta Log",    Icon:HomeIcon     },
  { label:"Optimize",     Icon:CheckIcon    },
  { label:"Settings",     Icon:SettingsIcon },
];

// ── Data ──────────────────────────────────────────────────────────────────────
// ageDays: how old this version is — used to evaluate retention choices
const VERSIONS = [
  { version:6, op:"RESTORE",        detail:"2023 data restored — Time Travel",    ageDays:2,  size:1.2, referenced:true,  refBy:"active analytical query"    },
  { version:5, op:"DELETE",         detail:"DELETE WHERE year=2023 — user error", ageDays:5,  size:0.8, referenced:false },
  { version:4, op:"TXN COMMITTED",  detail:"fulfilled_orders updated",             ageDays:10, size:4.5, referenced:true,  refBy:"export snapshot in progress" },
  { version:3, op:"SCHEMA CHANGE",  detail:"loyalty_tier + region added",          ageDays:18, size:4.5, referenced:false },
  { version:2, op:"DELETE bad rows",detail:"5 corrupted rows removed",             ageDays:38, size:4.7, referenced:false },  // outside 30-day default
  { version:1, op:"ADD",            detail:"Initial ingestion — 5 files",          ageDays:52, size:5.1, referenced:false },  // outside 30-day default
];

const TOTAL_SIZE = VERSIONS.reduce((s, v) => s + v.size, 0);

// ── Retention options — player must discover which is the default ──────────────
// Correct answer: 30 days = 720 hours (Delta Lake's VACUUM default)
const RETENTION_OPTIONS = [
  { id:"7d",  label:"7 days",  hours:168,  days:7,   sql:"RETAIN 168 HOURS",  hint:"Short window — aggressive cleanup but limits time travel."  },
  { id:"14d", label:"14 days", hours:336,  days:14,  sql:"RETAIN 336 HOURS",  hint:"Moderate window — not the standard default."                },
  { id:"30d", label:"30 days", hours:720,  days:30,  sql:"RETAIN 720 HOURS",  hint:"Delta Lake's default retention — versions older than 30 days are eligible.", correct:true },
  { id:"90d", label:"90 days", hours:2160, days:90,  sql:"RETAIN 2160 HOURS", hint:"Long window — keeps more history but wastes storage."       },
];

// ── Component ─────────────────────────────────────────────────────────────────
export default function Stage6Vacuum() {
  const { completeStage, applyPenalty, recordError } = useGame();

  // Phase A: pick retention
  const [phase,          setPhase]          = useState("retention"); // "retention" | "select" | "done"
  const [pickedRetention,setPickedRetention] = useState(null);
  const [retentionError, setRetentionError]  = useState(null);

  // Phase B: pick versions to delete
  const [selected,       setSelected]       = useState(new Set());   // version numbers selected for deletion
  const [vacuumError,    setVacuumError]     = useState(null);
  const [success,        setSuccess]         = useState(false);

  // Overlay
  const [doneStep,       setDoneStep]        = useState(null);
  const [cardFlipped,    setCardFlipped]      = useState(false);
  const [hovered,        setHovered]          = useState(null);

  // Which versions are eligible given chosen retention
  const retainDays   = pickedRetention?.days ?? 30;
  const eligibleVers = VERSIONS.filter(v => v.ageDays > retainDays);
  const keptVers     = VERSIONS.filter(v => v.ageDays <= retainDays);
  const freedSize    = VERSIONS.filter(v => selected.has(v.version)).reduce((s,v) => s+v.size, 0);
  const keptSize     = TOTAL_SIZE - freedSize;

  // ── Handlers ────────────────────────────────────────────────────────────────
  const handlePickRetention = (opt) => {
    setPickedRetention(opt);
    setRetentionError(null);
  };

  const handleConfirmRetention = () => {
    if (!pickedRetention) { setRetentionError("Select a retention period first."); return; }
    if (!pickedRetention.correct) {
      recordError(6);
      applyPenalty("Wrong VACUUM retention period selected");
      setRetentionError(
        `${pickedRetention.label} is not the default. Delta Lake uses a different standard — try again. −90s`
      );
      setPickedRetention(null);
      return;
    }
    setPhase("select");
  };

  const toggleVersion = (ver) => {
    setSelected(prev => {
      const next = new Set(prev);
      next.has(ver) ? next.delete(ver) : next.add(ver);
      return next;
    });
    setVacuumError(null);
  };

  const handleRunVacuum = () => {
    // Check if any selected version is still referenced
    const refConflict = VERSIONS.find(v => selected.has(v.version) && v.referenced);
    if (refConflict) {
      recordError(6);
      applyPenalty("Vacuum deletes a still-referenced version");
      setVacuumError(`v${refConflict.version} is still referenced by "${refConflict.refBy}" — cannot vacuum it. −90s`);
      return;
    }
    // Warn if no eligible versions selected (suboptimal but not penalised)
    if (selected.size === 0) {
      setVacuumError("Select at least one version to vacuum.");
      return;
    }
    setSuccess(true);
    setPhase("done");
    setTimeout(() => { setCardFlipped(false); setDoneStep("card"); }, 1400);
  };

  const handleStartStage7 = () => completeStage(6, 0);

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
              const isActive = item.label === "Vacuum";
              const isHov = hovered === item.label && !isActive;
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
          <div style={{ flex:1 }} />
          <div style={s.sidebarDivider} />
          <div style={s.sidebarBottom}>
            <div style={s.sidebarUser}>
              <div style={s.navAvatar}>P6</div>
              <div>
                <div style={s.sidebarUserName}>Player 6</div>
                <div style={s.sidebarUserRole}>Storage Engineer</div>
              </div>
            </div>
            <div style={s.versionTag}>v6.0</div>
          </div>
        </aside>

        {/* ── MAIN ── */}
        <div style={s.main}>

          {/* Stage badge */}
          <div style={s.stageBadge}>STEP 6 — VACUUM</div>
          <h2 style={s.pageTitle}>Optimize storage</h2>

          {/* Instruction banner */}
          <div style={s.hintBanner}>
            <div style={s.hintIcon}><BoltIcon /></div>
            <div style={s.hintBody}>
              <div style={s.hintTitle}>
                {phase === "retention"
                  ? "Step 1 of 2 — Choose the correct retention period"
                  : phase === "select"
                  ? "Step 2 of 2 — Select versions to vacuum"
                  : "VACUUM complete"}
              </div>
              <div style={s.hintText}>
                {phase === "retention" && <>
                  Delta Lake's <code style={s.inlineCode}>VACUUM</code> command has a <strong>default retention period</strong>.
                  Versions older than that window are eligible for deletion.
                  Choose the correct default below — wrong answer costs time.
                </>}
                {phase === "select" && <>
                  With <strong style={{ color:T.green }}>{pickedRetention.label}</strong> retention (
                  <code style={s.inlineCode}>{pickedRetention.sql}</code>),
                  versions older than {pickedRetention.days} days are eligible.
                  Select the ones to delete — but check if any are still referenced first.
                </>}
                {phase === "done" && "Old unreferenced versions removed. Storage reclaimed."}
              </div>
            </div>
            {phase !== "retention" && (
              <div style={s.hintChip}>
                <span style={{ color:T.green, fontWeight:700 }}>{pickedRetention.sql}</span>
              </div>
            )}
          </div>

          {/* ══ PHASE A — Retention picker ══ */}
          {phase === "retention" && (
            <div style={s.phaseBox}>
              <div style={s.phaseLabel}>Which is Delta Lake's default VACUUM retention?</div>

              <div style={s.retentionGrid}>
                {RETENTION_OPTIONS.map(opt => {
                  const isPicked = pickedRetention?.id === opt.id;
                  return (
                    <div key={opt.id}
                      onClick={() => handlePickRetention(opt)}
                      style={{
                        ...s.retentionCard,
                        border:`2px solid ${isPicked ? T.blue : T.border}`,
                        background: isPicked ? T.blueBg : T.white,
                        transform: isPicked ? "translateY(-2px)" : "none",
                        boxShadow: isPicked ? "0 4px 16px rgba(0,82,204,0.14)" : "none",
                      }}
                    >
                      <div style={{ ...s.retentionDays, color: isPicked ? T.blue : T.text }}>
                        {opt.label}
                      </div>
                      <div style={{ ...s.retentionSql, color: isPicked ? T.blue : T.muted }}>
                        {opt.sql}
                      </div>
                      <div style={s.retentionHint}>{opt.hint}</div>
                      {isPicked && (
                        <div style={s.retentionCheck}><CheckIcon /></div>
                      )}
                    </div>
                  );
                })}
              </div>

              {retentionError && (
                <div style={s.errorBox}>{retentionError}</div>
              )}

              <button onClick={handleConfirmRetention}
                disabled={!pickedRetention}
                style={{ ...s.proceedBtn, ...(!pickedRetention ? s.proceedDisabled : {}) }}>
                Confirm retention period →
              </button>
            </div>
          )}

          {/* ══ PHASE B — Version selector ══ */}
          {(phase === "select" || phase === "done") && (
            <div style={s.selectLayout}>

              {/* Left: summary + action */}
              <div style={s.selectPanel}>
                <div style={s.panelTitle}>Storage overview</div>

                {/* Gauge */}
                <div style={s.gaugeBox}>
                  <div style={s.gaugeBar}>
                    <div style={{ ...s.gaugeKept,  width:`${(keptSize /TOTAL_SIZE)*100}%` }} />
                    <div style={{ ...s.gaugeFreed, width:`${(freedSize/TOTAL_SIZE)*100}%` }} />
                  </div>
                  <div style={s.gaugeLabels}>
                    <span style={{ color:T.blue }}>{keptSize.toFixed(1)} MB kept</span>
                    <span style={{ color:T.green }}>{freedSize.toFixed(1)} MB freed</span>
                  </div>
                </div>

                <div style={s.statsGrid}>
                  {[
                    { label:"Eligible for vacuum", value: eligibleVers.length, color:"#DC2626" },
                    { label:"Selected to delete",  value: selected.size,       color: selected.size > 0 ? T.green : T.muted },
                    { label:"Space freed",         value:`${freedSize.toFixed(1)} MB`, color:T.green },
                    { label:"Versions kept",       value: VERSIONS.length - selected.size, color:T.blue },
                  ].map(st => (
                    <div key={st.label} style={s.statBox}>
                      <div style={{ ...s.statVal, color:st.color }}>{st.value}</div>
                      <div style={s.statLabel}>{st.label}</div>
                    </div>
                  ))}
                </div>

                {vacuumError && <div style={s.errorBox}>{vacuumError}</div>}

                {phase === "select" ? (
                  <button onClick={handleRunVacuum}
                    disabled={selected.size === 0}
                    style={{ ...s.proceedBtn, ...(selected.size === 0 ? s.proceedDisabled : {}) }}>
                    Run VACUUM ({selected.size} version{selected.size !== 1 ? "s" : ""}) →
                  </button>
                ) : (
                  <div style={s.successBox}>
                    VACUUM complete — {freedSize.toFixed(1)} MB freed.
                  </div>
                )}
              </div>

              {/* Right: version list with checkboxes */}
              <div style={s.versionList}>
                <div style={s.versionListTitle}>
                  Versions in _delta_log/ — click to select for deletion
                </div>
                {VERSIONS.map(v => {
                  const isEligible   = v.ageDays > retainDays;
                  const isSelected   = selected.has(v.version);
                  const isRefWarning = isSelected && v.referenced;
                  const isVacuumed   = phase === "done" && isSelected;

                  return (
                    <div key={v.version}
                      onClick={() => phase === "select" && !v.referenced && isEligible && toggleVersion(v.version)}
                      style={{
                        ...s.versionCard,
                        border:`1.5px solid ${
                          isRefWarning ? T.amberBd
                          : isSelected  ? "#DC2626"
                          : isEligible  ? T.redBd
                          : T.greenBd
                        }`,
                        background: isRefWarning ? T.amberBg
                          : isSelected  ? T.redBg
                          : isEligible  ? "#FFF8F8"
                          : T.greenBg,
                        opacity: isVacuumed ? 0.4 : 1,
                        cursor: phase === "select" && isEligible && !v.referenced ? "pointer" : "default",
                        transition:"all 0.2s",
                      }}
                    >
                      <div style={s.versionCardTop}>
                        {/* Checkbox */}
                        {phase === "select" && (
                          <div style={{
                            ...s.checkbox,
                            borderColor: isSelected ? "#DC2626" : isEligible ? T.redBd : T.greenBd,
                            background:  isSelected ? "#DC2626" : T.white,
                            opacity: isEligible && !v.referenced ? 1 : 0.3,
                          }}>
                            {isSelected && <svg width="10" height="10" viewBox="0 0 10 10" fill="none"><path d="M2 5l2.5 2.5L8 3" stroke="#fff" strokeWidth="1.5" strokeLinecap="round"/></svg>}
                          </div>
                        )}

                        <div style={{ ...s.versionBadge,
                          color:       !isEligible ? T.green : "#DC2626",
                          borderColor: !isEligible ? T.greenBd : T.redBd,
                          background:  !isEligible ? T.greenBg : T.redBg,
                        }}>v{v.version}</div>

                        <div style={{ flex:1 }}>
                          <div style={{ fontSize:12, fontWeight:700, fontFamily:T.mono, color:T.text,
                            textDecoration: isVacuumed ? "line-through" : "none" }}>
                            {v.op}
                          </div>
                          <div style={{ fontSize:11, color:T.muted, marginTop:1 }}>{v.detail}</div>
                        </div>

                        {/* Age pill */}
                        <div style={{
                          ...s.agePill,
                          background: isEligible ? T.redBg : T.greenBg,
                          color:      isEligible ? "#DC2626" : T.green,
                          border:`1px solid ${isEligible ? T.redBd : T.greenBd}`,
                        }}>
                          {v.ageDays}d old
                        </div>

                        <div style={{ fontSize:11, color:T.muted, fontFamily:T.mono, minWidth:42, textAlign:"right" }}>
                          {v.size} MB
                        </div>

                        {/* Status tag */}
                        <div style={{ ...s.statusTag,
                          background: isVacuumed ? T.bg : isSelected ? T.redBg : !isEligible ? T.greenBg : T.bg,
                          color:      isVacuumed ? T.muted : isSelected ? "#DC2626" : !isEligible ? T.green : T.muted,
                          border:`1px solid ${isVacuumed ? T.border : isSelected ? T.redBd : !isEligible ? T.greenBd : T.border}`,
                        }}>
                          {isVacuumed ? "deleted" : isSelected ? "to delete" : !isEligible ? "kept" : "eligible"}
                        </div>
                      </div>

                      {/* Age bar */}
                      <div style={s.ageBarWrap}>
                        <div style={{
                          height:"100%", borderRadius:2, transition:"width 0.3s",
                          width:`${Math.min(100,(v.ageDays / 60) * 100)}%`,
                          background: isEligible ? "#FCA5A5" : T.greenBd,
                        }} />
                        {/* 30-day marker */}
                        <div style={{
                          position:"absolute", top:0, bottom:0,
                          left:`${(30/60)*100}%`,
                          width:2, background: T.blue, borderRadius:1,
                          opacity: 0.7,
                        }} />
                      </div>

                      {v.referenced && (
                        <div style={{ ...s.refTag,
                          color:      isEligible ? "#D97706" : T.green,
                          borderColor:isEligible ? T.amberBd : T.greenBd,
                          background: isEligible ? T.amberBg : T.greenBg,
                        }}>
                          ⚠ Referenced by: {v.refBy} — cannot vacuum
                        </div>
                      )}
                    </div>
                  );
                })}

                {/* Age axis legend */}
                <div style={s.axisRow}>
                  <span style={s.axisLabel}>0 days</span>
                  <div style={s.axisLine} />
                  <div style={{ position:"relative", display:"flex", alignItems:"center" }}>
                    <div style={{ width:2, height:14, background:T.blue, borderRadius:1 }} />
                    <span style={{ ...s.axisLabel, color:T.blue, marginLeft:4 }}>default cutoff</span>
                  </div>
                  <div style={s.axisLine} />
                  <span style={s.axisLabel}>60+ days</span>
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
            <span style={{ ...s.footerLink, marginLeft:"auto", cursor:"default" }}>Build: 20240115-prod</span>
          </div>

        </div>{/* /main */}
      </div>{/* /layout */}

      {/* ── Flip card ── */}
      {doneStep === "card" && (
        <div style={s.overlay2}>
          <div style={s.flipWrap}>
            <div style={s.flipStageLabel}>Stage 6 · Vacuum</div>
            <div style={s.flipTitle}><SuccessCircle /><span>Storage Optimized</span></div>
            <div style={{ perspective:1000, width:"100%", marginBottom:20 }}
              onClick={() => !cardFlipped && setCardFlipped(true)}>
              <div style={{ position:"relative", width:"100%", height:196,
                transformStyle:"preserve-3d",
                transition:"transform 0.55s cubic-bezier(0.4,0,0.2,1)",
                transform: cardFlipped ? "rotateY(180deg)" : "rotateY(0deg)",
                cursor: cardFlipped ? "default" : "pointer",
              }}>
                <div style={{ ...s.flipFace, ...s.flipFront }}>
                  <div style={s.flipFrontBig}>Stage 6 Complete</div>
                  <div style={s.flipFrontSub}>{freedSize.toFixed(1)} MB freed · default 30-day retention</div>
                  <div style={s.flipFrontHint}><ArrowRightIcon />Tap to reveal your Delta Lake lesson</div>
                </div>
                <div style={{ ...s.flipFace, ...s.flipBack }}>
                  <div style={s.flipBackHeader}>
                    <div style={s.flipBackIcon}><DeltaTriIcon /></div>
                    <span style={s.flipBackTag}>Delta Lake Concept</span>
                  </div>
                  <div style={s.flipBackTitle}>VACUUM</div>
                  <div style={s.flipBackCode}>VACUUM table RETAIN 720 HOURS</div>
                  <p style={s.flipBackText}>
                    Delta Lake's default VACUUM retention is <em style={{ color:"#fff" }}>30 days (720 hours)</em>.
                    Versions older than this are eligible for deletion — but only if unreferenced.
                    Without VACUUM, every write accumulates old Parquet files forever.
                    Retention limits how far back Time Travel can go — balance history vs. storage cost.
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

      {/* ── Handoff ── */}
      {doneStep === "handoff" && (
        <div style={s.overlay2}>
          <div style={s.handoffWrap}>
            <div style={s.handoffStripe} />
            <div style={s.handoffInner}>
              <div style={s.handoffHeading}>Pass keyboard to the next player</div>
              <div style={s.handoffRow}>
                <div style={s.handoffPlayer}>
                  <div style={s.handoffP1}><CheckIcon /></div>
                  <div style={s.handoffName}>Player 6</div>
                  <div style={s.handoffRole}>Storage Engineer</div>
                </div>
                <div style={s.handoffArrow}>
                  <div style={s.handoffArrowLine} />
                  <div style={{ color:T.red, display:"flex" }}><ArrowRightIcon /></div>
                </div>
                <div style={s.handoffPlayer}>
                  <div style={s.handoffP2}><UserCircleIcon /></div>
                  <div style={s.handoffName}>Player 7</div>
                  <div style={s.handoffRole}>Boss Challenger</div>
                </div>
              </div>
              <button onClick={handleStartStage7} style={s.handoffBtn}>
                <span>Begin Stage 7 — Boss Final</span><ArrowRightIcon />
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes popIn   { from{opacity:0;transform:scale(0.94) translateY(10px)} to{opacity:1;transform:scale(1) translateY(0)} }
        @keyframes slideUp { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:translateY(0)} }
        @keyframes pulse   { 0%,100%{box-shadow:0 0 0 5px rgba(228,65,10,0.12)} 50%{box-shadow:0 0 0 10px rgba(228,65,10,0.04)} }
      `}</style>
    </div>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────
const s = {
  wrapper:  { height:"calc(100vh - 52px)", background:T.bg, fontFamily:T.body, position:"relative", display:"flex", flexDirection:"column", overflow:"hidden" },
  layout:   { display:"flex", flex:1, overflow:"hidden" },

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
  versionTag:      { color:"rgba(255,255,255,0.75)", fontSize:10.5, fontFamily:T.mono, cursor:"default", padding:"3px 8px", borderRadius:5, border:"1px solid rgba(255,255,255,0.30)", background:"rgba(255,255,255,0.10)", flexShrink:0 },

  main:       { flex:1, minWidth:0, padding:"20px 24px 0", display:"flex", flexDirection:"column", gap:14, overflowY:"auto" },
  stageBadge: { display:"inline-block", background:T.amberBg, color:T.amber, border:`1px solid ${T.amberBd}`, borderRadius:4, padding:"3px 10px", fontSize:11, fontWeight:700, letterSpacing:"0.1em", fontFamily:T.mono, alignSelf:"flex-start" },
  pageTitle:  { color:T.text, fontSize:22, fontWeight:800, letterSpacing:"-0.025em", margin:0 },

  // Hint banner
  hintBanner: { display:"flex", alignItems:"center", gap:14, background:T.blueBg, border:`1px solid ${T.blueBd}`, borderRadius:10, padding:"13px 18px", flexShrink:0 },
  hintIcon:   { color:T.blue, display:"flex", flexShrink:0, background:T.white, borderRadius:8, padding:8, border:`1px solid ${T.blueBd}` },
  hintBody:   { flex:1 },
  hintTitle:  { color:T.blue, fontWeight:700, fontSize:14, marginBottom:3 },
  hintText:   { color:"#334E88", fontSize:12.5, lineHeight:1.6 },
  hintChip:   { background:T.greenBg, border:`1px solid ${T.greenBd}`, borderRadius:8, padding:"6px 14px", fontFamily:T.mono, fontSize:11, flexShrink:0 },
  inlineCode: { fontFamily:T.mono, background:"rgba(0,82,204,0.08)", padding:"1px 6px", borderRadius:4, fontSize:12 },

  // Phase A — retention picker
  phaseBox:      { background:T.white, border:`1px solid ${T.border}`, borderRadius:12, padding:"20px 24px", display:"flex", flexDirection:"column", gap:16 },
  phaseLabel:    { color:T.text, fontSize:14, fontWeight:700 },
  retentionGrid: { display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:12 },
  retentionCard: { borderRadius:10, padding:"16px 14px", cursor:"pointer", position:"relative", transition:"all 0.18s", userSelect:"none" },
  retentionDays: { fontSize:18, fontWeight:800, letterSpacing:"-0.02em", marginBottom:4 },
  retentionSql:  { fontSize:10, fontFamily:T.mono, fontWeight:700, letterSpacing:"0.04em", marginBottom:8 },
  retentionHint: { fontSize:11, color:T.muted, lineHeight:1.5 },
  retentionCheck:{ position:"absolute", top:10, right:10, color:T.blue },

  // Phase B — select layout
  selectLayout: { display:"grid", gridTemplateColumns:"280px 1fr", gap:18, flex:1, minHeight:0 },
  selectPanel:  { background:T.white, border:`1px solid ${T.border}`, borderRadius:12, padding:18, display:"flex", flexDirection:"column", gap:12, alignSelf:"flex-start" },
  panelTitle:   { color:T.muted, fontSize:10, fontWeight:700, fontFamily:T.mono, textTransform:"uppercase", letterSpacing:"0.06em" },

  gaugeBox:    { display:"flex", flexDirection:"column", gap:6 },
  gaugeBar:    { height:10, background:"#E8EBF0", borderRadius:5, overflow:"hidden", display:"flex" },
  gaugeKept:   { height:"100%", background:T.blue, transition:"width 0.3s" },
  gaugeFreed:  { height:"100%", background:T.green, transition:"width 0.3s" },
  gaugeLabels: { display:"flex", justifyContent:"space-between", fontSize:11, fontFamily:T.mono },

  statsGrid:   { display:"grid", gridTemplateColumns:"1fr 1fr", gap:8 },
  statBox:     { background:T.bg, border:`1px solid ${T.border}`, borderRadius:8, padding:"10px 12px", textAlign:"center" },
  statVal:     { fontSize:18, fontWeight:700, fontFamily:T.mono },
  statLabel:   { color:T.muted, fontSize:10, marginTop:2, fontFamily:T.mono },

  // Version list
  versionList:     { display:"flex", flexDirection:"column", gap:8, overflowY:"auto" },
  versionListTitle:{ color:T.muted, fontSize:11, fontFamily:T.mono, textTransform:"uppercase", letterSpacing:"0.05em" },
  versionCard:     { borderRadius:8, padding:"10px 14px", display:"flex", flexDirection:"column", gap:8, transition:"all 0.2s" },
  versionCardTop:  { display:"flex", alignItems:"center", gap:10 },
  checkbox:        { width:16, height:16, borderRadius:4, border:"1.5px solid", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0, transition:"all 0.15s" },
  versionBadge:    { width:28, height:28, borderRadius:5, border:"1px solid", display:"flex", alignItems:"center", justifyContent:"center", fontSize:10, fontWeight:700, fontFamily:T.mono, flexShrink:0 },
  agePill:         { fontSize:10, fontWeight:700, padding:"2px 7px", borderRadius:10, fontFamily:T.mono, flexShrink:0 },
  statusTag:       { fontSize:10, fontWeight:700, padding:"2px 8px", borderRadius:4, fontFamily:T.mono, flexShrink:0 },
  ageBarWrap:      { height:4, background:"#E8EBF0", borderRadius:2, overflow:"visible", position:"relative" },
  refTag:          { fontSize:10, fontFamily:T.mono, padding:"3px 8px", borderRadius:4, border:"1px solid", alignSelf:"flex-start" },

  // Age axis
  axisRow:   { display:"flex", alignItems:"center", gap:8, padding:"4px 0" },
  axisLabel: { fontSize:10, fontFamily:T.mono, color:T.muted, whiteSpace:"nowrap" },
  axisLine:  { flex:1, height:1, background:T.border },

  // Buttons
  proceedBtn:     { padding:"12px 22px", borderRadius:8, border:"none", fontSize:14, fontWeight:700, cursor:"pointer", fontFamily:T.body, background:T.blue, color:"#fff", boxShadow:"0 2px 8px rgba(0,82,204,0.22)", display:"flex", alignItems:"center", gap:8, alignSelf:"flex-start", transition:"all 0.2s" },
  proceedDisabled:{ background:"#C5D3E8", color:"#7A9CC8", cursor:"not-allowed", boxShadow:"none" },
  successBox:     { background:T.greenBg, border:`1px solid ${T.greenBd}`, borderRadius:8, padding:"12px 14px", color:T.green, fontSize:13, fontFamily:T.mono, fontWeight:600 },
  errorBox:       { background:T.redBg, border:`1px solid ${T.redBd}`, borderRadius:8, padding:"10px 12px", color:"#DC2626", fontSize:12, fontFamily:T.mono, lineHeight:1.5 },

  // Footer
  footer:     { display:"flex", alignItems:"center", gap:8, padding:"12px 0 14px", borderTop:`1px solid ${T.border}`, flexShrink:0, marginTop:"auto" },
  footerLink: { color:T.muted, fontSize:11.5, fontFamily:T.mono, cursor:"default" },
  footerDot:  { color:T.muted, fontSize:11 },

  // Overlays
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
