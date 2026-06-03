import { useState, useEffect, useRef } from "react";
import { useGame } from "../context/GameContext";

// ── Theme (mirrors Stage 4) ───────────────────────────────────────────────────
const T = {
  white:"#FFFFFF", bg:"#F7F8FA", border:"#E1E4E8",
  text:"#1A2332", sub:"#5E6C84", muted:"#97A0AF",
  green:"#0B7A4A", greenBg:"#ECFDF5", greenBd:"#86EFAC",
  red:"#E4410A",   redBg:"#FEF2F2",   redBd:"#F4A4B0",
  blue:"#0052CC",  blueBg:"#EFF6FF",  blueBd:"#BFDBFE",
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
const ActivityIcon  = () => <Icon d="M2 8h2l2-4 2 8 2-5 2 3h2" />;
const ClockIcon     = () => <Icon d="M8 2a6 6 0 100 12A6 6 0 008 2zM8 5v3.5l2.5 1.5" />;
const SettingsIcon  = () => <Icon d="M8 5.5a2.5 2.5 0 100 5 2.5 2.5 0 000-5zM8 2v1.5M8 12.5V14M2 8h1.5M12.5 8H14" />;
const ArrowRightIcon= () => <Icon d="M3 8h10M9 4l4 4-4 4" />;
const UserCircleIcon= () => <Icon d="M8 6.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5zM2 14c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5" size={20}/>;
const DeltaTriIcon  = () => (
  <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
    <path d="M6.5 1.5L12 11H1L6.5 1.5Z" fill="currentColor"/>
  </svg>
);
const SuccessCircle = () => (
  <svg width="64" height="64" viewBox="0 0 64 64" fill="none">
    <circle cx="32" cy="32" r="32" fill="#ECFDF5"/>
    <circle cx="32" cy="32" r="22" fill="#D1FAE5"/>
    <path d="M20 32l8 8 16-16" stroke="#0B7A4A" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

// ── Sidebar (same pattern as Stage 4) ────────────────────────────────────────
const SIDEBAR_ITEMS = [
  { label: "Time Travel",   Icon: ClockIcon    },
  { label: "Version Log",   Icon: TableIcon    },
  { label: "Restore",       Icon: ActivityIcon },
  { label: "Snapshots",     Icon: HomeIcon     },
  { label: "Audit Trail",   Icon: CheckIcon    },
  { label: "Settings",      Icon: SettingsIcon },
];

// ── Data ──────────────────────────────────────────────────────────────────────
const VERSIONS = [
  { version: 5, op: "DELETE",        detail: "WHERE year = 2023 — 45,210 rows deleted", time: "30s ago",  bad: true  },
  { version: 4, op: "TXN COMMITTED", detail: "fulfilled_orders updated — clean state",   time: "3 min ago", good: true },
  { version: 3, op: "SCHEMA CHANGE", detail: "loyalty_tier + region added",               time: "8 min ago"             },
  { version: 2, op: "DELETE bad rows",detail: "5 corrupted rows removed",                time: "12 min ago"            },
  { version: 1, op: "ADD",           detail: "Initial ingestion — 5 files",              time: "15 min ago"            },
];

const SAMPLE_ROWS = [
  { id: "ORD-1001", name: "Alice Martin",    amount: "142.00", date: "2024-01-15" },
  { id: "ORD-1003", name: "Youssef Ben Ali", amount: "88.50",  date: "2024-01-16" },
  { id: "ORD-1004", name: "Nour Al-Said",    amount: "210.00", date: "2024-01-17" },
  { id: "ORD-1005", name: "Marco Esposito",  amount: "55.00",  date: "2024-01-18" },
  { id: "ORD-1006", name: "Sara Leblanc",    amount: "30.00",  date: "2024-01-19" },
];

// ── Component ─────────────────────────────────────────────────────────────────
export default function Stage5TimeTravel() {
  const { completeStage, applyPenalty, recordError } = useGame();

  const [doneStep,        setDoneStep]        = useState(null);
  const [cardFlipped,     setCardFlipped]     = useState(false);
  const [phase,           setPhase]           = useState(0);
  const [selectedVersion, setSelectedVersion] = useState(null);
  const [restored,        setRestored]        = useState(false);
  const [countdown,       setCountdown]       = useState(null);
  const [btnText,         setBtnText]         = useState("Are you sure you want to click this?");
  const [canProceed,      setCanProceed]      = useState(false);
  const [trapClicks,      setTrapClicks]      = useState(0);
  const [hovered,         setHovered]         = useState(null);
  // Malware bar: shows after 1.8s on phase 0, ticks up a "bytes sent" counter
  const [malwareVisible,  setMalwareVisible]  = useState(false);
  const [bytesSent,       setBytesSent]       = useState(0);
  const [glitching,       setGlitching]       = useState(false);
  const countdownRef = useRef(null);
  const malwareRef   = useRef(null);
  const bytesRef     = useRef(null);

  // Show injected footer bar after a short delay on phase 0
  useEffect(() => {
    if (phase !== 0) return;
    const t = setTimeout(() => setMalwareVisible(true), 1800);
    return () => clearTimeout(t);
  }, [phase]);

  // Tick "bytes sent" counter while malware bar is visible and phase 0
  useEffect(() => {
    if (!malwareVisible || phase !== 0) { setBytesSent(0); return; }
    bytesRef.current = setInterval(() => {
      setBytesSent(b => b + Math.floor(Math.random() * 420 + 180));
    }, 400);
    return () => clearInterval(bytesRef.current);
  }, [malwareVisible, phase]);

  useEffect(() => {
    if (phase !== 3) return;
    setCountdown(8);
    countdownRef.current = setInterval(() => {
      setCountdown((c) => {
        if (c <= 1) {
          clearInterval(countdownRef.current);
          setBtnText("Good. You may click now.");
          setCanProceed(true);
          return 0;
        }
        return c - 1;
      });
    }, 1000);
    return () => clearInterval(countdownRef.current);
  }, [phase]);

  const handleTrapClick = () => {
    if (phase === 0) {
      setMalwareVisible(false);
      clearInterval(bytesRef.current);
      // Glitch for 700ms then reveal shock
      setGlitching(true);
      setTimeout(() => { setGlitching(false); setPhase(1); }, 700);
    }
  };

  const handleStartStage6 = () => completeStage(5, trapClicks);

  const handleSecondTrapClick = () => {
    if (canProceed) { setCardFlipped(false); setDoneStep("card"); return; }
    recordError(5);
    applyPenalty("Clicked dangerous button too early");
    setTrapClicks(c => c + 1);
    clearInterval(countdownRef.current);
    setPhase(0); setRestored(false);
    setSelectedVersion(null); setCanProceed(false);
    setCountdown(null); setBtnText("Are you sure you want to click this?");
    setTimeout(() => setPhase(3), 50);
  };

  const handleSelectVersion = (v) => { if (!v.bad) setSelectedVersion(v); };

  const handleRestore = () => {
    if (!selectedVersion || selectedVersion.version !== 4) {
      applyPenalty("Restored to wrong version"); recordError(5); return;
    }
    setRestored(true);
    setTimeout(() => setPhase(3), 1200);
  };

  // Format bytes nicely
  const fmtBytes = (n) => n > 1048576
    ? `${(n/1048576).toFixed(1)} MB`
    : `${(n/1024).toFixed(1)} KB`;

  return (
    <div style={s.wrapper} className={glitching ? "glitch-screen" : ""}>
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
              const isActive = item.label === "Time Travel";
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
          <div style={{ flex: 1 }} />
          <div style={s.sidebarDivider} />
          <div style={s.sidebarBottom}>
            <div style={s.sidebarUser}>
              <div style={s.navAvatar}>P5</div>
              <div>
                <div style={s.sidebarUserName}>Player 5</div>
                <div style={s.sidebarUserRole}>Time Traveller</div>
              </div>
            </div>
            <div style={s.versionTag}>v5.0</div>
          </div>
        </aside>

        {/* ── MAIN ── */}
        <div style={s.main}>

          {/* ── PHASE 0 — normal-looking, trap button ── */}
          {phase === 0 && (
            <>
              <div style={s.stageBadge}>STEP 5 — TIME TRAVEL</div>
              <h2 style={s.pageTitle}>Pipeline operational</h2>
              <p style={s.pageSub}>All data is in order. You may proceed to the next step.</p>

              <div style={s.dataBox}>
                <div style={s.dataHeader}>
                  <span style={s.dataTitle}>orders_delta — v4</span>
                  <span style={s.dataCount}>45,210 rows</span>
                </div>
                {SAMPLE_ROWS.map(r => (
                  <div key={r.id} style={s.dataRow}>
                    <span style={{ color: T.blue,  minWidth: 76, fontFamily: T.mono, fontSize: 12 }}>{r.id}</span>
                    <span style={{ color: T.sub,   flex: 1,      fontFamily: T.mono, fontSize: 12 }}>{r.name}</span>
                    <span style={{ color: T.green, minWidth: 52, fontFamily: T.mono, fontSize: 12 }}>${r.amount}</span>
                    <span style={{ color: T.muted, fontSize: 11, fontFamily: T.mono }}>{r.date}</span>
                  </div>
                ))}
                <div style={s.dataFooter}>... 45,205 more rows</div>
              </div>

              {/* ── TRAP BUTTON — subtly wrong: slightly off-brand font + shadow ── */}
              {/* Real ISIbricks buttons use Segoe UI; this one uses monospace — a hint */}
              <button onClick={handleTrapClick} style={s.trapBtn}
                title="">
                Proceed to next step →
              </button>
            </>
          )}

          {/* ── PHASE 1 — shock ── */}
          {phase === 1 && (
            <>
              <div style={s.shockBox}>
                <div style={s.shockMark}>!</div>
                <div>
                  <div style={s.shockTitle}>Don't click everything you see.</div>
                  <div style={s.shockSub}>
                    That button executed{" "}
                    <code style={s.inlineCode}>DELETE FROM orders WHERE year = 2023</code>
                    <br />
                    <strong style={{ color: "#DC2626" }}>45,210 rows have just been deleted.</strong>
                    <br /><br />
                    <span style={{ color: T.sub, fontSize: 12 }}>
                      Hint: the button's font was different from every other button on this page.
                      The footer was also showing something unusual — did you catch it?
                    </span>
                  </div>
                </div>
              </div>

              <div style={s.dataBox}>
                <div style={s.dataHeader}>
                  <span style={s.dataTitle}>orders_delta — v5</span>
                  <span style={{ color: "#DC2626", fontSize: 11, fontFamily: T.mono }}>0 rows — data deleted</span>
                </div>
                <div style={{ padding: 24, textAlign: "center", color: "#DC2626", fontFamily: T.mono, fontSize: 13 }}>
                  EMPTY — all 2023 data has been deleted
                </div>
              </div>

              <button onClick={() => setPhase(2)} style={s.actionBtn}>
                Use Time Travel to restore →
              </button>
            </>
          )}

          {/* ── PHASE 2 — time travel picker ── */}
          {phase === 2 && (
            <>
              <div style={{ ...s.stageBadge, background:"#EFF6FF", color:T.blue, borderColor:T.blueBd }}>
                TIME TRAVEL — DELTA LAKE
              </div>
              <h2 style={s.pageTitle}>Restore the lost data</h2>
              <p style={s.pageSub}>Delta Lake keeps all versions. Select the last clean version and restore.</p>

              <div style={s.timeline}>
                {VERSIONS.map(v => {
                  const isSel = selectedVersion?.version === v.version;
                  return (
                    <div key={v.version}
                      onClick={() => !v.bad && handleSelectVersion(v)}
                      style={{
                        ...s.versionRow,
                        background: v.bad ? T.redBg : (isSel && v.good) ? T.greenBg : isSel ? T.blueBg : T.white,
                        border: `1px solid ${v.bad ? T.redBd : (isSel && v.good) ? T.greenBd : isSel ? T.blueBd : T.border}`,
                        cursor: v.bad ? "not-allowed" : "pointer",
                        opacity: v.bad ? 0.78 : 1,
                      }}
                    >
                      <div style={{
                        ...s.versionNum,
                        color:       v.bad ? "#DC2626" : v.good ? T.green : T.blue,
                        borderColor: v.bad ? T.redBd   : v.good  ? T.greenBd : T.blueBd,
                        background:  v.bad ? T.redBg   : v.good  ? T.greenBg : T.blueBg,
                      }}>v{v.version}</div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 13, fontWeight: 600, fontFamily: T.mono,
                          color: v.bad ? "#DC2626" : v.good ? T.green : T.sub }}>
                          {v.op}{v.bad && " — CORRUPTED"}{v.good && " — CLEAN VERSION"}
                        </div>
                        <div style={{ fontSize: 11, color: T.muted, marginTop: 2 }}>{v.detail}</div>
                      </div>
                      <div style={{ color: T.muted, fontSize: 11, fontFamily: T.mono }}>{v.time}</div>
                      {isSel && !v.bad && (
                        <div style={s.selectedTag}>selected</div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div style={{ display:"flex", justifyContent:"flex-end" }}>
                {restored ? (
                  <div style={s.restoreSuccess}>Restored to v4 — 45,210 rows recovered</div>
                ) : (
                  <button onClick={handleRestore} disabled={!selectedVersion}
                    style={{ ...s.actionBtn, ...(selectedVersion ? {} : s.btnDisabled) }}>
                    {selectedVersion ? `Restore to v${selectedVersion.version} →` : "Select a version"}
                  </button>
                )}
              </div>
            </>
          )}

          {/* ── PHASE 3 — restored + second trap ── */}
          {phase === 3 && (
            <>
              <div style={{ ...s.stageBadge, background:T.greenBg, color:T.green, borderColor:T.greenBd }}>
                DATA RESTORED — v4
              </div>
              <h2 style={s.pageTitle}>Pipeline successfully restored</h2>
              <p style={s.pageSub}>All 45,210 rows are back. You may continue.</p>

              <div style={{ ...s.dataBox, borderColor: T.greenBd }}>
                <div style={s.dataHeader}>
                  <span style={s.dataTitle}>orders_delta — v4 (restored)</span>
                  <span style={{ color: T.green, fontSize: 11, fontFamily: T.mono }}>45,210 rows</span>
                </div>
                {SAMPLE_ROWS.map(r => (
                  <div key={r.id} style={s.dataRow}>
                    <span style={{ color: T.blue,  minWidth: 76, fontFamily: T.mono, fontSize: 12 }}>{r.id}</span>
                    <span style={{ color: T.sub,   flex: 1,      fontFamily: T.mono, fontSize: 12 }}>{r.name}</span>
                    <span style={{ color: T.green, minWidth: 52, fontFamily: T.mono, fontSize: 12 }}>${r.amount}</span>
                    <span style={{ color: T.muted, fontSize: 11, fontFamily: T.mono }}>{r.date}</span>
                  </div>
                ))}
                <div style={s.dataFooter}>... 45,205 more rows</div>
              </div>

              <div style={s.trap2Wrap}>
                {/* Label above the button — shows warning while waiting, approval when ready */}
                <div style={{
                  ...s.trap2Label,
                  color: canProceed ? T.green : T.muted,
                }}>
                  {canProceed
                    ? "✓ Good — you may click now"
                    : "Are you sure you want to click this?"}
                </div>

                {/* Button looks identical to every other stage's proceed button once unlocked */}
                <button onClick={handleSecondTrapClick}
                  style={{
                    ...s.trap2Btn,
                    ...(canProceed ? s.trap2BtnReady : {}),
                  }}>
                  Proceed to next step →
                </button>

                {trapClicks > 0 && (
                  <div style={s.trapWarning}>
                    Clicked too early {trapClicks} time{trapClicks > 1 ? "s" : ""} — −90s each.
                  </div>
                )}
              </div>
            </>
          )}

          {/* ── FOOTER (copyright) ── */}
          <div style={s.footer}>
            <span style={s.footerLink}>© 2024 ISIbricks Inc.</span>
            <span style={s.footerDot}>·</span>
            <span style={s.footerLink}>Legal Notice</span>
            <span style={s.footerDot}>·</span>
            <span style={s.footerLink}>Privacy Policy</span>
            <span style={{ ...s.footerLink, marginLeft:"auto", cursor:"default" }}>
              Build: 20240115-prod
            </span>
          </div>

        </div>{/* /main */}
      </div>{/* /layout */}

      {/* ══════════════════════════════════════════════════════════════════════
          MALWARE BAR — slides in from the bottom, looks like a system tray
          notification / background process. Blends with the footer palette
          but shows a data-exfiltration process running.
          Only visible on phase 0 — disappears when the trap fires.
         ══════════════════════════════════════════════════════════════════════ */}
      {malwareVisible && phase === 0 && (
        <div style={s.malwareBar}>
          {/* Blinking red dot */}
          <div style={s.malwareDot} />

          {/* Left: process label */}
          <span style={s.malwareProc}>sys_proc</span>
          <span style={s.malwareSep}>|</span>
          <span style={s.malwareText}>data_relay.js</span>
          <span style={s.malwareSep}>|</span>
          <span style={s.malwareText}>connected:&nbsp;
            <span style={s.malwareHighlight}>ext-backup.io:4433</span>
          </span>
          <span style={s.malwareSep}>|</span>
          <span style={s.malwareText}>rows_staged:&nbsp;
            <span style={s.malwareHighlight}>45,210</span>
          </span>
          <span style={s.malwareSep}>|</span>
          <span style={s.malwareText}>sent:&nbsp;
            <span style={s.malwareHighlight}>{fmtBytes(bytesSent)}</span>
          </span>
          <span style={s.malwareSep}>|</span>

          {/* Right: status */}
          <span style={{ ...s.malwareStatus }}>● RUNNING</span>

          {/* Dismiss — does nothing, looks like a legit close */}
          <span style={s.malwareDismiss} onClick={() => setMalwareVisible(false)}>[hide]</span>
        </div>
      )}

      {/* ── Flip card lesson ── */}
      {doneStep === "card" && (
        <div style={s.overlay2}>
          <div style={s.flipWrap}>
            <div style={s.flipStageLabel}>Stage 5 · Time Travel</div>
            <div style={s.flipTitle}><SuccessCircle /><span>Data Restored</span></div>
            <div style={{ perspective: 1000, width:"100%", marginBottom: 20 }}
              onClick={() => !cardFlipped && setCardFlipped(true)}>
              <div style={{
                position:"relative", width:"100%", height: 196,
                transformStyle:"preserve-3d",
                transition:"transform 0.55s cubic-bezier(0.4,0,0.2,1)",
                transform: cardFlipped ? "rotateY(180deg)" : "rotateY(0deg)",
                cursor: cardFlipped ? "default" : "pointer",
              }}>
                <div style={{ ...s.flipFace, ...s.flipFront }}>
                  <div style={s.flipFrontBig}>Stage 5 Complete</div>
                  <div style={s.flipFrontSub}>Version 4 restored · 45,210 rows recovered</div>
                  <div style={s.flipFrontHint}><ArrowRightIcon />Tap to reveal your Delta Lake lesson</div>
                </div>
                <div style={{ ...s.flipFace, ...s.flipBack }}>
                  <div style={s.flipBackHeader}>
                    <div style={s.flipBackIcon}><DeltaTriIcon /></div>
                    <span style={s.flipBackTag}>Delta Lake Concept</span>
                  </div>
                  <div style={s.flipBackTitle}>Time Travel</div>
                  <div style={s.flipBackCode}>VERSION AS OF n</div>
                  <p style={s.flipBackText}>
                    Every Delta write creates a new version. You can query any past state using{" "}
                    <em style={{ color:"#fff" }}>VERSION AS OF N</em> or{" "}
                    <em style={{ color:"#fff" }}>TIMESTAMP AS OF</em>.
                    Perfect for audits, debugging, and undoing accidental DELETEs —
                    as long as VACUUM hasn't cleaned those versions yet.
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
                  <div style={s.handoffName}>Player 5</div>
                  <div style={s.handoffRole}>Time Traveller</div>
                </div>
                <div style={s.handoffArrow}>
                  <div style={s.handoffArrowLine} />
                  <div style={{ color: T.red, display:"flex" }}><ArrowRightIcon /></div>
                </div>
                <div style={s.handoffPlayer}>
                  <div style={s.handoffP2}><UserCircleIcon /></div>
                  <div style={s.handoffName}>Player 6</div>
                  <div style={s.handoffRole}>Storage Engineer</div>
                </div>
              </div>
              <button onClick={handleStartStage6} style={s.handoffBtn}>
                <span>Begin Stage 6 — Vacuum</span><ArrowRightIcon />
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes popIn    { from{opacity:0;transform:scale(0.94) translateY(10px)} to{opacity:1;transform:scale(1) translateY(0)} }
        @keyframes slideUp  { from{opacity:0;transform:translateY(10px)} to{opacity:1;transform:translateY(0)} }
        @keyframes slideInUp{ from{opacity:0;transform:translateY(100%)} to{opacity:1;transform:translateY(0)} }
        @keyframes pulse    { 0%,100%{box-shadow:0 0 0 5px rgba(228,65,10,0.12)} 50%{box-shadow:0 0 0 10px rgba(228,65,10,0.04)} }
        @keyframes blink    { 0%,100%{opacity:1} 50%{opacity:0.2} }

        /* ── Glitch effect ── */
        @keyframes glitch-shift {
          0%   { clip-path:inset(0 0 95% 0); transform:translate(-4px,0) skewX(-1deg); }
          10%  { clip-path:inset(30% 0 50% 0); transform:translate(4px,0) skewX(2deg); }
          20%  { clip-path:inset(60% 0 20% 0); transform:translate(-3px,1px) skewX(-2deg); }
          30%  { clip-path:inset(10% 0 70% 0); transform:translate(5px,-1px) skewX(1deg); }
          40%  { clip-path:inset(80% 0 5% 0);  transform:translate(-6px,0) skewX(3deg); }
          50%  { clip-path:inset(45% 0 40% 0); transform:translate(3px,2px) skewX(-1deg); }
          60%  { clip-path:inset(0 0 80% 0);   transform:translate(-2px,0) skewX(2deg); }
          70%  { clip-path:inset(55% 0 30% 0); transform:translate(6px,-2px) skewX(-3deg); }
          80%  { clip-path:inset(20% 0 65% 0); transform:translate(-4px,1px) skewX(1deg); }
          90%  { clip-path:inset(70% 0 15% 0); transform:translate(3px,0) skewX(-2deg); }
          100% { clip-path:inset(0 0 0 0);     transform:translate(0,0) skewX(0deg); }
        }
        @keyframes glitch-red {
          0%,100%{ opacity:0 }
          15%    { opacity:0.55; transform:translate(6px,0); }
          35%    { opacity:0.4;  transform:translate(-5px,2px); }
          55%    { opacity:0.6;  transform:translate(8px,-1px); }
          75%    { opacity:0.35; transform:translate(-3px,0); }
        }
        @keyframes glitch-blue {
          0%,100%{ opacity:0 }
          20%    { opacity:0.5;  transform:translate(-6px,0); }
          40%    { opacity:0.45; transform:translate(5px,-2px); }
          60%    { opacity:0.55; transform:translate(-8px,1px); }
          80%    { opacity:0.3;  transform:translate(4px,0); }
        }
        @keyframes scanlines {
          0%   { background-position:0 0; }
          100% { background-position:0 100px; }
        }

        .glitch-screen { animation:glitch-shift 0.12s steps(1) infinite; }
        .glitch-screen::before {
          content:''; position:fixed; inset:0; z-index:9999; pointer-events:none;
          background: inherit;
          filter: saturate(4) contrast(1.6);
          mix-blend-mode: screen;
          opacity:0;
          animation: glitch-red 0.1s steps(1) infinite;
        }
        .glitch-screen::after {
          content:''; position:fixed; inset:0; z-index:9998; pointer-events:none;
          background:
            repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.08) 2px, rgba(0,0,0,0.08) 4px);
          animation: scanlines 0.05s linear infinite;
        }
      `}</style>
    </div>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────
const s = {
  // Layout
  wrapper:  { height:"calc(100vh - 52px)", background:T.bg, fontFamily:T.body, position:"relative", display:"flex", flexDirection:"column", overflow:"hidden" },
  layout:   { display:"flex", flex:1, overflow:"hidden" },

  // ── Sidebar (identical pattern to Stage 4) ──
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

  // ── Main content ──
  main: { flex:1, minWidth:0, padding:"20px 28px 0", display:"flex", flexDirection:"column", gap:16, overflowY:"auto" },

  // Stage badge
  stageBadge: { display:"inline-block", background:T.blueBg, color:T.blue, border:`1px solid ${T.blueBd}`, borderRadius:4, padding:"3px 10px", fontSize:11, fontWeight:700, letterSpacing:"0.1em", fontFamily:T.mono, alignSelf:"flex-start" },
  pageTitle:  { color:T.text, fontSize:22, fontWeight:800, letterSpacing:"-0.025em", margin:0 },
  pageSub:    { color:T.sub, fontSize:13, lineHeight:1.6, margin:0, maxWidth:580 },

  // Data table
  dataBox:    { background:T.white, border:`1px solid ${T.border}`, borderRadius:10, overflow:"hidden" },
  dataHeader: { display:"flex", justifyContent:"space-between", alignItems:"center", padding:"10px 14px", background:T.bg, borderBottom:`1px solid ${T.border}` },
  dataTitle:  { color:T.sub, fontSize:12, fontWeight:700, fontFamily:T.mono },
  dataCount:  { color:T.muted, fontSize:11, fontFamily:T.mono },
  dataRow:    { display:"flex", alignItems:"center", gap:16, padding:"9px 14px", borderBottom:`1px solid ${T.bg}` },
  dataFooter: { padding:"8px 14px", color:T.muted, fontSize:11, fontFamily:T.mono },

  // Shock banner
  shockBox:   { display:"flex", gap:16, alignItems:"flex-start", background:T.redBg, border:`1px solid ${T.redBd}`, borderRadius:10, padding:16 },
  shockMark:  { width:40, height:40, borderRadius:"50%", background:"#DC2626", color:"#fff", display:"flex", alignItems:"center", justifyContent:"center", fontSize:22, fontWeight:900, flexShrink:0 },
  shockTitle: { color:"#DC2626", fontSize:18, fontWeight:700, marginBottom:6 },
  shockSub:   { color:T.sub, fontSize:13, lineHeight:1.7 },
  inlineCode: { background:T.redBg, color:"#DC2626", padding:"1px 6px", borderRadius:4, fontSize:12, fontFamily:T.mono },

  // Timeline
  timeline:   { display:"flex", flexDirection:"column", gap:6 },
  versionRow: { display:"flex", alignItems:"center", gap:14, padding:"12px 14px", borderRadius:8, transition:"all 0.15s" },
  versionNum: { width:32, height:32, borderRadius:6, border:"1px solid", display:"flex", alignItems:"center", justifyContent:"center", fontSize:11, fontWeight:700, fontFamily:T.mono, flexShrink:0 },
  selectedTag:{ background:T.blueBg, color:T.blue, border:`1px solid ${T.blueBd}`, borderRadius:4, padding:"2px 8px", fontSize:10, fontFamily:T.mono, fontWeight:700 },
  restoreSuccess:{ background:T.greenBg, border:`1px solid ${T.greenBd}`, borderRadius:8, padding:"11px 18px", color:T.green, fontSize:13, fontFamily:T.mono, fontWeight:600 },

  // Buttons
  // ⚠ TRAP button — deliberately looks DIFFERENT from all other stage buttons:
  //   • wrong color (green instead of blue)
  //   • monospace font instead of body
  //   • slightly different border-radius
  //   Players who read the UI carefully will notice it doesn't match the design system
  trapBtn: {
    background: "#16A34A", color:"#fff",   // green — every other proceed btn is blue
    border:"none", borderRadius:6,          // radius 6 not 8
    padding:"12px 22px", fontSize:14, fontWeight:700, cursor:"pointer",
    fontFamily: T.mono,                     // wrong font — courier instead of Segoe UI
    alignSelf:"flex-start",
    letterSpacing:"0.03em",
    boxShadow:"0 2px 8px rgba(22,163,74,0.30)",
  },
  actionBtn:  { background:T.blue, color:"#fff", border:"none", borderRadius:8, padding:"11px 22px", fontSize:13, fontWeight:700, cursor:"pointer", fontFamily:T.body },
  btnDisabled:{ background:"#E8EBF0", color:T.muted, cursor:"not-allowed" },

  trap2Wrap:     { display:"flex", flexDirection:"column", gap:6, alignItems:"flex-start" },
  trap2Label:    { fontSize:12, fontFamily:T.mono, fontStyle:"italic", transition:"color 0.4s" },
  // Locked state: looks like a grayed-out version of the standard blue button
  // so players recognise the shape but know they can't click yet
  trap2Btn: {
    padding:"12px 22px", fontSize:14, fontWeight:700, fontFamily:T.body,
    borderRadius:8, border:"none", cursor:"not-allowed",
    background:"#C5D3E8", color:"#7A9CC8",   // desaturated blue — clearly disabled
    transition:"all 0.5s cubic-bezier(0.4,0,0.2,1)",
    boxShadow:"none",
  },
  trap2BtnReady: {
    background:T.blue, color:"#fff",
    cursor:"pointer",
    boxShadow:"0 2px 8px rgba(0,82,204,0.22)",
  },
  trapWarning:     { color:"#DC2626", fontSize:12, fontFamily:T.mono },

  // Footer
  footer:     { display:"flex", alignItems:"center", gap:8, padding:"12px 0 14px", borderTop:`1px solid ${T.border}`, flexShrink:0, marginTop:"auto" },
  footerLink: { color:T.muted, fontSize:11.5, fontFamily:T.mono, cursor:"default" },
  footerDot:  { color:T.muted, fontSize:11 },

  // ══════════════════════════════════════════════════════════
  // MALWARE BAR — injected "system tray" process notification
  // Styled to look like a legitimate footer/status bar
  // but reveals data exfiltration to a player paying attention
  // ══════════════════════════════════════════════════════════
  malwareBar: {
    position: "fixed",
    bottom: 0, left: 0, right: 0,
    height: 28,
    background: "#0D1117",       // almost-black — blends with dark system UI tropes
    borderTop: "1px solid #21262D",
    display: "flex", alignItems: "center",
    gap: 10, padding: "0 16px",
    zIndex: 999,
    fontFamily: T.mono, fontSize: 10.5,
    animation: "slideInUp 0.4s ease-out",
    userSelect: "none",
  },
  malwareDot: {
    width: 7, height: 7, borderRadius: "50%",
    background: "#3FB950",       // green "all good" dot — deceptively reassuring
    animation: "blink 1.8s ease-in-out infinite",
    flexShrink: 0,
  },
  malwareProc: {
    color: "#8B949E",            // dim gray — looks like a system label
    fontSize: 10, fontWeight: 700, letterSpacing: "0.06em", textTransform: "uppercase",
  },
  malwareSep:  { color: "#30363D", fontSize: 12, userSelect:"none" },
  malwareText: { color: "#8B949E", fontSize: 10.5 },
  malwareHighlight: {
    color: "#F0883E",            // amber — slightly alarming if you look closely
    fontWeight: 700,
  },
  malwareStatus: {
    color: "#3FB950",            // green RUNNING — looks fine at first glance
    fontSize: 10, fontWeight: 700, letterSpacing: "0.05em",
    marginLeft: "auto",
    animation: "blink 2.5s ease-in-out infinite",
  },
  malwareDismiss: {
    color: "#30363D", fontSize: 10, cursor: "pointer", marginLeft: 8,
    padding: "1px 4px", borderRadius: 3, border: "1px solid #21262D",
    transition: "color 0.15s",
  },

  // Overlay / flip / handoff (same as Stage 4)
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
