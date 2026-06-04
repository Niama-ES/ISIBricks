import { useState, useEffect, useRef, useCallback } from "react";
import { useGame } from "../context/GameContext";

// ── Theme ─────────────────────────────────────────────────────────────────────
const T = {
  white:"#FFFFFF", bg:"#F7F8FA", border:"#E1E4E8",
  text:"#1A2332", sub:"#5E6C84", muted:"#97A0AF",
  green:"#0B7A4A", greenBg:"#ECFDF5", greenBd:"#86EFAC",
  red:"#E4410A", redBg:"#FEF2F2", redBd:"#F4A4B0",
  blue:"#0052CC", blueBg:"#EFF6FF", blueBd:"#BFDBFE",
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
const LockIcon      = () => <Icon d="M5 7V5a3 3 0 016 0v2M3 7h10v7H3z" />;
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

// ── Sidebar ───────────────────────────────────────────────────────────────────
const SIDEBAR_ITEMS = [
  { label: "ACID Lab",     Icon: HomeIcon     },
  { label: "Transactions", Icon: TableIcon    },
  { label: "Log Viewer",   Icon: ActivityIcon },
  { label: "Lock Monitor", Icon: LockIcon     },
  { label: "Isolation",    Icon: CheckIcon    },
  { label: "Settings",     Icon: SettingsIcon },
];

// ── Data ──────────────────────────────────────────────────────────────────────
const PENDING_ROWS = [
  { id: "ORD-1004", customer: "Nour Al-Said",  amount: "210.00", status: "pending" },
  { id: "ORD-1011", customer: "Fatima Zahra",  amount: "88.00",  status: "pending" },
  { id: "ORD-1015", customer: "Lucas Bernard", amount: "450.00", status: "pending" },
];
const FULFILLED_ROWS = [
  { id: "ORD-1001", customer: "Alice Martin",    amount: "142.00", status: "fulfilled" },
  { id: "ORD-1003", customer: "Youssef Ben Ali", amount: "88.50",  status: "fulfilled" },
];

// ── Conflict writer definitions (replaces generic BARS) ───────────────────────
const CONFLICT_TYPES = [
  {
    type:   "schema-writer",
    label:  "Schema Writer",
    badge:  "SCHEMA CONFLICT",
    title:  "Concurrent DDL change in flight",
    desc:   "Another process is running ALTER TABLE on fulfilled_orders. A schema change takes an exclusive lock — if you commit now, your write lands on the wrong schema version.",
    hint:   "Delta Lake's schema enforcement blocks writes during DDL — always ROLLBACK and wait.",
    color:  "#E24B4A",
    glow:   "rgba(220,38,38,0.18)",
    logDetail: (id) => `ALTER TABLE conflict — TXN ${id} schema mismatch`,
  },
  {
    type:   "bulk-merge",
    label:  "Bulk MERGE Lock",
    badge:  "LOCK CONFLICT",
    title:  "Bulk MERGE transaction holds the lock",
    desc:   "A nightly ETL job is running MERGE INTO fulfilled_orders and grabbed an exclusive write lock on this partition. Two writers on the same partition triggers a ConcurrentWriteException.",
    hint:   "Optimistic concurrency: two writers, one partition — one must ROLLBACK and retry.",
    color:  "#BA7517",
    glow:   "rgba(186,117,23,0.16)",
    logDetail: (id) => `MERGE lock conflict — TXN ${id} vs ETL batch`,
  },
  {
    type:   "checkpoint-reader",
    label:  "Checkpoint v42",
    badge:  "VERSION CONFLICT",
    title:  "Stale snapshot — version advanced",
    desc:   "A checkpoint was written between your read and your write. Your transaction started at v41 but the table is now at v42. In Delta Lake, writing to a stale version fails — you must re-read from the latest snapshot.",
    hint:   "Optimistic concurrency: read at v41, write attempted at v42 — version conflict, must retry.",
    color:  "#185FA5",
    glow:   "rgba(24,95,165,0.15)",
    logDetail: (id) => `Checkpoint v42 written — TXN ${id} snapshot stale`,
  },
];

// Concurrent user "ghost cursors" — move across the game zone like other users working
// period: ms per full sweep, phase: starting position (0–1), yPct: fixed vertical lane (0–1)
const WRITERS = [
  { id: 1, period: 4000, phase: 0,    conflictIdx: 0, yPct: 0.28, name: "etl_job",      avatar: "E" },
  { id: 2, period: 6200, phase: 0.55, conflictIdx: 1, yPct: 0.62, name: "schema_alter", avatar: "S" },
];
const GHOST_HIT_RADIUS = 52; // px — how close before conflict triggers

// ── Component ─────────────────────────────────────────────────────────────────
export default function Stage4ACID() {
  const { completeStage, applyPenalty, recordError } = useGame();

  const [doneStep,        setDoneStep]        = useState(null);
  const [cardFlipped,     setCardFlipped]     = useState(false);
  const [dragging,        setDragging]        = useState(null);
  const [dragPos,         setDragPos]         = useState({ x: 0, y: 0 });
  const [interrupted,     setInterrupted]     = useState(false);
  const [interruptedRow,  setInterruptedRow]  = useState(null);
  const [interruptedConflict, setInterruptedConflict] = useState(null);
  const [choice,          setChoice]          = useState(null);
  const [committed,       setCommitted]       = useState(false);
  const [fulfilled,       setFulfilled]       = useState(FULFILLED_ROWS);
  const [pending,         setPending]         = useState(PENDING_ROWS);
  const [completedTxns,   setCompletedTxns]   = useState([]);
  const [logEntries,      setLogEntries]      = useState([
    { op: "SNAPSHOT READ", detail: "Table at v41 — snapshot acquired", ok: true },
  ]);
  const [phase,           setPhase]           = useState("idle");
  const [targetHighlight, setTargetHighlight] = useState(false);
  const [hovered,         setHovered]         = useState(null);
  const [writerXPcts,     setWriterXPcts]     = useState(WRITERS.map(w => w.phase));

  const dragRef          = useRef(null);
  const wrapperRef       = useRef(null);
  const gameZoneRef      = useRef(null);
  const mountTimeRef     = useRef(Date.now());
  const animFrameRef     = useRef(null);
  const phaseRef         = useRef("idle");
  const draggingRef      = useRef(null);

  // Keep refs in sync
  useEffect(() => { phaseRef.current = phase; }, [phase]);
  useEffect(() => { draggingRef.current = dragging; }, [dragging]);

  // Animate writers via rAF (triangle wave, same as original bars)
  useEffect(() => {
    const tick = () => {
      const now = Date.now();
      const pcts = WRITERS.map(w => {
        const t = ((now - mountTimeRef.current) / w.period + w.phase) % 1;
        return t < 0.5 ? 2 * t : 2 * (1 - t);
      });
      setWriterXPcts(pcts);
      animFrameRef.current = requestAnimationFrame(tick);
    };
    animFrameRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animFrameRef.current);
  }, []);

  const addLog = useCallback((entry) => {
    setLogEntries(prev => [...prev, entry]);
  }, []);

  const handleMouseDown = (e, row) => {
    if (phase !== "idle") return;
    e.preventDefault();
    setDragging(row);
    setDragPos({ x: e.clientX, y: e.clientY });
    setPhase("dragging");
  };

  // Check if drag ghost is within GHOST_HIT_RADIUS px of any concurrent ghost cursor
  const checkWriterCollision = useCallback((clientX, clientY) => {
    if (!gameZoneRef.current) return null;
    const rect = gameZoneRef.current.getBoundingClientRect();
    const now = Date.now();
    for (let i = 0; i < WRITERS.length; i++) {
      const w = WRITERS[i];
      const t = ((now - mountTimeRef.current) / w.period + w.phase) % 1;
      const xPct = t < 0.5 ? 2 * t : 2 * (1 - t);
      const ghostX = rect.left + xPct * rect.width;
      const ghostY = rect.top  + w.yPct * rect.height;
      const dx = clientX - ghostX;
      const dy = clientY - ghostY;
      if (Math.sqrt(dx * dx + dy * dy) < GHOST_HIT_RADIUS) {
        return CONFLICT_TYPES[w.conflictIdx];
      }
    }
    return null;
  }, []);

  useEffect(() => {
    if (phase !== "dragging") return;

    const handleMouseMove = (e) => {
      setDragPos({ x: e.clientX, y: e.clientY });

      const conflict = checkWriterCollision(e.clientX, e.clientY);
      if (conflict) {
        triggerInterruption(conflict);
        return;
      }

      const gz = gameZoneRef.current;
      if (gz) {
        const rect = gz.getBoundingClientRect();
        setTargetHighlight(e.clientX > rect.left + rect.width * 0.6);
      }
    };

    const handleMouseUp = (e) => {
      const gz = gameZoneRef.current;
      if (gz && draggingRef.current) {
        const rect = gz.getBoundingClientRect();
        if (e.clientX > rect.left + rect.width * 0.58) {
          commitSuccess();
          return;
        }
      }
      cancelDrag();
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup",   handleMouseUp);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup",   handleMouseUp);
    };
  }, [phase, checkWriterCollision]);

  const triggerInterruption = (conflict) => {
    if (phaseRef.current !== "dragging") return;
    setInterruptedRow(draggingRef.current);
    setInterruptedConflict(conflict);
    setPhase("interrupted");
    setInterrupted(true);
    setDragging(null);
    setTargetHighlight(false);
    addLog({ op: conflict.badge, detail: conflict.logDetail(draggingRef.current?.id ?? ""), ok: false });
  };

  const cancelDrag = () => {
    setDragging(null);
    setTargetHighlight(false);
    setPhase("idle");
  };

  const commitSuccess = () => {
    const row = draggingRef.current;
    setDragging(null);
    setTargetHighlight(false);
    setPending(prev => prev.filter(r => r.id !== row.id));
    setFulfilled(prev => [...prev, { ...row, status: "fulfilled" }]);
    setCompletedTxns(prev => [...prev, row.id]);
    addLog({ op: "TXN COMMITTED", detail: `${row.id} → fulfilled`, ok: true });
    const isLast = pending.length <= 1;
    setPhase(isLast ? "done" : "idle");
    if (isLast) setTimeout(() => { setCardFlipped(false); setDoneStep("card"); }, 800);
  };

  const handleBadCommit = () => {
    setChoice("commit");
    setCommitted(true);
    recordError(4);
    applyPenalty("COMMIT on partial transaction — ACID violation");
    setFulfilled(prev => [...prev, { ...interruptedRow, status: "PARTIAL", partial: true }]);
    addLog({ op: "FORCE COMMIT", detail: "Partial write — inconsistent state! −90s", ok: false });
    setPhase("idle");
    setInterrupted(false);
    setInterruptedRow(null);
    setInterruptedConflict(null);
  };

  const handleRollback = () => {
    setChoice("rollback");
    addLog({ op: "ROLLBACK", detail: "Snapshot v41 restored — retry the drag", ok: true });
    setPhase("idle");
    setInterrupted(false);
    setInterruptedRow(null);
    setInterruptedConflict(null);
  };

  const handleStartStage5 = () => completeStage(4, committed ? 1 : 0);

  // Active conflict for modal display
  const activeConflict = interruptedConflict ?? CONFLICT_TYPES[0];

  return (
    <div ref={wrapperRef} style={s.wrapper}>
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
              const isActive = item.label === "ACID Lab";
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
              <div style={s.navAvatar}>P4</div>
              <div>
                <div style={s.sidebarUserName}>Player 4</div>
                <div style={s.sidebarUserRole}>ACID Engineer</div>
              </div>
            </div>
            <div style={s.versionTag}>v4.0</div>
          </div>
        </aside>

        {/* ── MAIN ── */}
        <div style={s.main}>

          {/* Blue hint banner */}
          <div style={s.hintBanner}>
            <div style={s.hintIcon}><BoltIcon /></div>
            <div style={s.hintBody}>
              <div style={s.hintTitle}>ACID transaction — move orders to fulfilled</div>
              <div style={s.hintText}>
                Drag each row from{" "}
                <span style={{ ...s.inlineCode, color: "#D97706", background: "#FFFBEB" }}>pending_orders</span>{" "}
                to{" "}
                <span style={{ ...s.inlineCode, color: T.green, background: T.greenBg }}>fulfilled_orders</span>.{" "}
                Other users are active on this table — if your drag crosses theirs, your transaction will conflict.
              </div>
            </div>
            <div style={s.hintBadge}>
              {pending.length} pending
            </div>
          </div>

          {/* Legend */}
          <div style={s.legend}>
            {CONFLICT_TYPES.map(ct => (
              <div key={ct.type} style={s.legendItem}>
                <div style={{ ...s.legendDot, background: ct.color }} />
                <span style={s.legendLabel}>{ct.label}</span>
              </div>
            ))}
          </div>

          {/* Game zone */}
          <div ref={gameZoneRef} style={s.gameZone}>

            {/* ── Concurrent user ghost cursors — look like other people working ── */}
            {WRITERS.map((w, i) => {
              const ct = CONFLICT_TYPES[w.conflictIdx];
              const xPct = writerXPcts[i];
              return (
                <div key={w.id} style={{
                  position: "absolute",
                  left: `${xPct * 100}%`,
                  top:  `${w.yPct * 100}%`,
                  transform: "translate(-4px, -4px)",
                  zIndex: 6,
                  pointerEvents: "none",
                }}>
                  {/* Cursor arrow SVG */}
                  <svg width="18" height="22" viewBox="0 0 18 22" fill="none" style={{ display:"block", filter:`drop-shadow(0 1px 3px ${ct.color}55)` }}>
                    <path d="M2 2l14 8.5-6.2 1.3-3.4 6L2 2z" fill={ct.color} stroke="#fff" strokeWidth="1.2"/>
                  </svg>
                  {/* Name tag pill */}
                  <div style={{
                    marginTop: 2,
                    background: ct.color,
                    color: "#fff",
                    fontSize: 9,
                    fontFamily: T.mono,
                    fontWeight: 700,
                    padding: "2px 7px",
                    borderRadius: 20,
                    whiteSpace: "nowrap",
                    letterSpacing: "0.04em",
                    boxShadow: `0 1px 6px ${ct.color}44`,
                  }}>
                    {w.name}
                  </div>
                  {/* Typing dots — signals active work */}
                  <div style={{ display:"flex", gap:3, marginTop:4, paddingLeft:4 }}>
                    {[0,1,2].map(d => (
                      <div key={d} style={{
                        width: 4, height: 4, borderRadius: "50%",
                        background: ct.color,
                        opacity: 0.7,
                        animation: `ghostDot 1.1s ${d * 0.22}s ease-in-out infinite`,
                      }} />
                    ))}
                  </div>
                </div>
              );
            })}

            {/* PENDING table */}
            <div style={s.tableBox}>
              <div style={s.tableHeader}>
                <span style={{ ...s.tableTitle, color: "#D97706" }}>pending_orders</span>
                <span style={s.tableCount}>{pending.length} rows</span>
              </div>
              {pending.map(row => (
                <div key={row.id}
                  onMouseDown={e => handleMouseDown(e, row)}
                  style={{
                    ...s.row, ...s.rowPending,
                    opacity: dragging?.id === row.id ? 0.25 : 1,
                    cursor: phase === "idle" ? "grab" : "default",
                    userSelect: "none",
                  }}
                >
                  <div style={s.rowId}>{row.id}</div>
                  <div style={s.rowCustomer}>{row.customer}</div>
                  <div style={s.rowAmount}>${row.amount}</div>
                  <div style={s.dragHint}>{phase === "idle" && "drag →"}</div>
                </div>
              ))}
              {pending.length === 0 && (
                <div style={s.emptyTable}>All orders transferred</div>
              )}
            </div>

            {/* Center arrow */}
            <div style={s.centerZone}>
              <div style={s.arrow}>→</div>
            </div>

            {/* FULFILLED table */}
            <div style={{
              ...s.tableBox,
              borderColor: targetHighlight ? T.greenBd : T.border,
              background:  targetHighlight ? T.greenBg : T.white,
              transition: "all 0.2s",
            }}>
              <div style={s.tableHeader}>
                <span style={{ ...s.tableTitle, color: T.green }}>fulfilled_orders</span>
                <span style={s.tableCount}>{fulfilled.length} rows</span>
              </div>
              {fulfilled.map(row => (
                <div key={row.id + (row.partial ? "-p" : "")}
                  style={{
                    ...s.row,
                    background: row.partial ? T.redBg  : T.greenBg,
                    borderBottom: `1px solid ${row.partial ? T.redBd : T.greenBd}`,
                  }}
                >
                  <div style={s.rowId}>{row.id}</div>
                  <div style={s.rowCustomer}>{row.customer}</div>
                  <div style={s.rowAmount}>${row.amount}</div>
                  <div style={{ fontSize: 11, color: row.partial ? "#DC2626" : T.green, fontFamily: T.mono }}>
                    {row.status}
                  </div>
                </div>
              ))}
              {targetHighlight && dragging && (
                <div style={s.dropTarget}>Release here ↓</div>
              )}
            </div>

            {/* Drag ghost */}
            {dragging && (
              <div style={{
                ...s.dragGhost,
                left: dragPos.x - 110,
                top:  dragPos.y - 20,
              }}>
                {dragging.id} · {dragging.customer}
              </div>
            )}

          </div>{/* /gameZone */}

          {/* Feedback after choice */}
          {choice && !interrupted && (
            <div style={{
              ...s.feedbackBanner,
              background:  choice === "rollback" ? T.greenBg : T.redBg,
              borderColor: choice === "rollback" ? T.greenBd : T.redBd,
              color:       choice === "rollback" ? T.green : "#DC2626",
            }}>
              {choice === "rollback"
                ? "Good call — ROLLBACK restores a consistent snapshot. Delta Lake retries automatically. Drag again, time it between writers."
                : "Force commit accepted a partial write — the row now exists with a corrupted state. This is exactly what ACID atomicity prevents. −90s"}
            </div>
          )}

          {/* Transaction log */}
          <div style={s.logPanel}>
            <div style={s.logTitle}>Transaction log</div>
            <div style={s.logEntries}>
              {logEntries.map((e, i) => (
                <div key={i} style={{ ...s.logEntry, borderColor: e.ok ? T.greenBd : T.redBd }}>
                  <span style={{ ...s.logOp, color: e.ok ? T.green : "#DC2626" }}>{e.op}</span>
                  <span style={s.logDetail}>{e.detail}</span>
                </div>
              ))}
            </div>
          </div>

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

      {/* ── Interruption modal (now shows conflict-specific content) ── */}
      {interrupted && interruptedRow && (
        <div style={s.modalOverlay}>
          <div style={{ ...s.modal, borderColor: activeConflict.color + "88" }}>
            <div style={{
              ...s.modalBadge,
              background: activeConflict.color + "18",
              color: activeConflict.color,
              border: `1px solid ${activeConflict.color}55`,
            }}>
              {activeConflict.badge}
            </div>
            <h3 style={s.modalTitle}>{activeConflict.title}</h3>
            <p style={s.modalDesc}>{activeConflict.desc}</p>
            <div style={s.stateViz}>
              <div style={s.stateBox}>
                <div style={s.stateLabel}>pending_orders</div>
                <div style={{ color: "#DC2626", fontSize: 12, fontFamily: T.mono }}>{interruptedRow.id} removed</div>
              </div>
              <div style={{ ...s.stateArrow, color: activeConflict.color }}>!</div>
              <div style={s.stateBox}>
                <div style={s.stateLabel}>fulfilled_orders</div>
                <div style={{ color: "#DC2626", fontSize: 12, fontFamily: T.mono }}>{interruptedRow.id} not added yet</div>
              </div>
            </div>
            <div style={s.choiceRow}>
              <button onClick={handleBadCommit} style={s.commitBtn}>
                <div style={s.choiceBtnLabel}>COMMIT</div>
                <div style={s.choiceBtnDesc}>Force-write partial state — risks corruption</div>
              </button>
              <button onClick={handleRollback} style={s.rollbackBtn}>
                <div style={s.choiceBtnLabel}>ROLLBACK</div>
                <div style={s.choiceBtnDesc}>Restore snapshot, retry cleanly</div>
              </button>
            </div>
            <div style={s.modalHint}>
              {activeConflict.hint}
            </div>
          </div>
        </div>
      )}

      {/* ── Flip card ── */}
      {doneStep === "card" && (
        <div style={s.overlay2}>
          <div style={s.flipWrap}>
            <div style={s.flipStageLabel}>Stage 4 · ACID Transactions</div>
            <div style={s.flipTitle}><SuccessCircle /><span>All Orders Committed</span></div>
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
                  <div style={s.flipFrontBig}>Stage 4 Complete</div>
                  <div style={s.flipFrontSub}>3 transactions committed · 0 partial writes</div>
                  <div style={s.flipFrontHint}><ArrowRightIcon />Tap to reveal your Delta Lake lesson</div>
                </div>
                <div style={{ ...s.flipFace, ...s.flipBack }}>
                  <div style={s.flipBackHeader}>
                    <div style={s.flipBackIcon}><DeltaTriIcon /></div>
                    <span style={s.flipBackTag}>Delta Lake Concept</span>
                  </div>
                  <div style={s.flipBackTitle}>ACID Transactions</div>
                  <div style={s.flipBackCode}>Atomicity · Consistency · Isolation · Durability</div>
                  <p style={s.flipBackText}>
                    <em style={{ color:"#fff" }}>A</em>tomicity — a write is all-or-nothing: if interrupted, it rolls back.{" "}
                    <em style={{ color:"#fff" }}>C</em>onsistency — only valid states are committed.{" "}
                    <em style={{ color:"#fff" }}>I</em>solation — concurrent writers don't corrupt each other (optimistic concurrency control).{" "}
                    <em style={{ color:"#fff" }}>D</em>urability — once committed, data survives failures.
                    Delta Lake guarantees all four on top of plain Parquet files.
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
                  <div style={s.handoffName}>Player 4</div>
                  <div style={s.handoffRole}>ACID Engineer</div>
                </div>
                <div style={s.handoffArrow}>
                  <div style={s.handoffArrowLine} />
                  <div style={{ color: T.red, display: "flex" }}><ArrowRightIcon /></div>
                </div>
                <div style={s.handoffPlayer}>
                  <div style={s.handoffP2}><UserCircleIcon /></div>
                  <div style={s.handoffName}>Player 5</div>
                  <div style={s.handoffRole}>Time Traveller</div>
                </div>
              </div>
              <button onClick={handleStartStage5} style={s.handoffBtn}>
                <span>Begin Stage 5 — Time Travel</span><ArrowRightIcon />
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes popIn    { from{opacity:0;transform:scale(0.94) translateY(10px)} to{opacity:1;transform:scale(1) translateY(0)} }
        @keyframes slideUp  { from{opacity:0;transform:translateY(10px)} to{opacity:1;transform:translateY(0)} }
        @keyframes pulse    { 0%,100%{box-shadow:0 0 0 5px rgba(228,65,10,0.12)} 50%{box-shadow:0 0 0 10px rgba(228,65,10,0.04)} }
        @keyframes ghostDot { 0%,80%,100%{transform:scale(0.6);opacity:0.35} 40%{transform:scale(1.2);opacity:1} }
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
  versionTag:      { color:"rgba(255,255,255,0.75)", fontSize:10.5, fontFamily:T.mono, cursor:"default", padding:"3px 8px", borderRadius:5, border:"1px solid rgba(255,255,255,0.30)", background:"rgba(255,255,255,0.10)", flexShrink:0 },

  // Main
  main: { flex:1, minWidth:0, padding:"18px 24px 0", display:"flex", flexDirection:"column", gap:14, overflowY:"auto" },

  // Hint banner
  hintBanner: { display:"flex", alignItems:"center", gap:14, background:T.blueBg, border:`1px solid ${T.blueBd}`, borderRadius:10, padding:"13px 18px", flexShrink:0 },
  hintIcon:   { color:T.blue, display:"flex", flexShrink:0, background:T.white, borderRadius:8, padding:8, border:`1px solid ${T.blueBd}` },
  hintBody:   { flex:1 },
  hintTitle:  { color:T.blue, fontWeight:700, fontSize:14, marginBottom:3 },
  hintText:   { color:"#334E88", fontSize:12.5, lineHeight:1.6 },
  hintBadge:  { color:"#fff", background:T.blue, borderRadius:20, padding:"5px 14px", fontSize:13, fontWeight:700, flexShrink:0, fontFamily:T.mono },
  inlineCode: { fontFamily:T.mono, padding:"1px 6px", borderRadius:4, fontSize:12 },

  // Legend
  legend:      { display:"flex", gap:16, flexWrap:"wrap", flexShrink:0 },
  legendItem:  { display:"flex", alignItems:"center", gap:6 },
  legendDot:   { width:10, height:10, borderRadius:"50%", flexShrink:0 },
  legendLabel: { fontSize:11, color:T.sub, fontFamily:T.mono },

  // Game zone
  gameZone: {
    display:"grid", gridTemplateColumns:"1fr 60px 1fr",
    background:T.white, border:`1px solid ${T.border}`, borderRadius:12,
    overflow:"hidden", position:"relative", flex:1, minHeight:220,
  },
  tableBox:    { background:T.white, overflow:"hidden" },
  tableHeader: { display:"flex", justifyContent:"space-between", alignItems:"center", padding:"10px 14px", background:T.bg, borderBottom:`1px solid ${T.border}` },
  tableTitle:  { fontWeight:700, fontSize:12, fontFamily:T.mono },
  tableCount:  { color:T.muted, fontSize:11, fontFamily:T.mono },
  row:         { display:"flex", alignItems:"center", gap:10, padding:"10px 14px", fontSize:12, fontFamily:T.mono, transition:"background 0.15s" },
  rowPending:  { background:T.white, borderBottom:`1px solid ${T.border}`, color:T.sub },
  rowId:       { color:"#2563EB", minWidth:76 },
  rowCustomer: { flex:1, color:T.sub },
  rowAmount:   { color:T.green, minWidth:56 },
  dragHint:    { color:T.muted, fontSize:10 },
  emptyTable:  { padding:20, color:T.green, fontSize:12, fontFamily:T.mono, textAlign:"center" },
  centerZone:  { display:"flex", alignItems:"center", justifyContent:"center", borderLeft:`1px solid ${T.border}`, borderRight:`1px solid ${T.border}` },
  arrow:       { color:T.muted, fontSize:22, fontWeight:700 },
  dropTarget:  { padding:12, textAlign:"center", color:T.green, fontSize:12, fontFamily:T.mono },
  dragGhost:   { position:"fixed", zIndex:1000, background:T.blueBg, border:`1px solid ${T.blueBd}`, borderRadius:6, padding:"6px 14px", color:T.blue, fontSize:12, fontFamily:T.mono, fontWeight:600, pointerEvents:"none", whiteSpace:"nowrap", boxShadow:"0 4px 20px rgba(37,99,235,0.18)" },

  // Feedback
  feedbackBanner: { border:"1px solid", borderRadius:8, padding:"12px 16px", fontSize:13, fontFamily:T.mono, lineHeight:1.5, flexShrink:0 },

  // Log
  logPanel:  { background:T.white, border:`1px solid ${T.border}`, borderRadius:10, padding:"10px 14px", display:"flex", flexDirection:"column", gap:6, flexShrink:0 },
  logTitle:  { color:T.muted, fontSize:10, fontWeight:700, fontFamily:T.mono, textTransform:"uppercase", letterSpacing:"0.06em" },
  logEntries:{ display:"flex", flexDirection:"column", gap:5 },
  logEntry:  { display:"flex", gap:12, padding:"5px 8px", background:T.bg, borderRadius:5, border:"1px solid", alignItems:"center" },
  logOp:     { fontSize:10, fontWeight:700, fontFamily:T.mono, letterSpacing:"0.05em", minWidth:130 },
  logDetail: { fontSize:11, color:T.muted, fontFamily:T.mono },

  // Footer
  footer:     { display:"flex", alignItems:"center", gap:8, padding:"12px 0 14px", borderTop:`1px solid ${T.border}`, flexShrink:0, marginTop:"auto" },
  footerLink: { color:T.muted, fontSize:11.5, fontFamily:T.mono, cursor:"default" },
  footerDot:  { color:T.muted, fontSize:11 },

  // Interruption modal
  modalOverlay: { position:"fixed", inset:0, background:"rgba(0,0,0,0.55)", zIndex:500, display:"flex", alignItems:"center", justifyContent:"center" },
  modal:        { background:T.white, border:`1px solid ${T.redBd}`, borderRadius:14, padding:28, maxWidth:520, width:"90%", boxShadow:"0 4px 40px rgba(220,38,38,0.12)" },
  modalBadge:   { display:"inline-block", borderRadius:4, padding:"3px 10px", fontSize:11, fontWeight:700, letterSpacing:"0.1em", marginBottom:12, fontFamily:T.mono },
  modalTitle:   { color:T.text, fontSize:18, fontWeight:700, marginBottom:10 },
  modalDesc:    { color:T.sub, fontSize:13, lineHeight:1.6, marginBottom:16 },
  stateViz:     { display:"flex", alignItems:"center", gap:12, background:T.bg, border:`1px solid ${T.border}`, borderRadius:8, padding:14, marginBottom:20 },
  stateBox:     { flex:1 },
  stateLabel:   { color:T.muted, fontSize:10, fontFamily:T.mono, marginBottom:4, textTransform:"uppercase", letterSpacing:"0.05em" },
  stateArrow:   { fontSize:22, fontWeight:900, width:28, textAlign:"center" },
  choiceRow:    { display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:14 },
  commitBtn:    { background:T.redBg, border:`1px solid ${T.redBd}`, borderRadius:8, padding:14, cursor:"pointer", textAlign:"left" },
  rollbackBtn:  { background:T.greenBg, border:`1px solid ${T.greenBd}`, borderRadius:8, padding:14, cursor:"pointer", textAlign:"left" },
  choiceBtnLabel:{ fontWeight:700, fontSize:14, fontFamily:T.mono, marginBottom:4, color:T.text },
  choiceBtnDesc: { fontSize:11, color:T.sub, lineHeight:1.4 },
  modalHint:    { color:T.muted, fontSize:12, fontStyle:"italic", borderTop:`1px solid ${T.border}`, paddingTop:12 },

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