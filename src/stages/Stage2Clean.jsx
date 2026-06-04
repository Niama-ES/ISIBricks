import { useState } from "react";
import { useGame } from "../context/GameContext";

// ── Theme (matches Stage 1) ──────────────────────────────────────────────────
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

// ── Icons ────────────────────────────────────────────────────────────────────
const Icon = ({ d, size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" style={{ flexShrink: 0 }}>
    <path d={d} stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
  </svg>
);
const HomeIcon     = () => <Icon d="M2 6.5L8 2l6 4.5V14H10v-4H6v4H2z" />;
const TableIcon    = () => <Icon d="M2 3h12v10H2zm0 4h12M6 3v10" />;
const CheckIcon    = () => <Icon d="M3 8l3 3 7-7" />;
const PipeIcon     = () => <Icon d="M2 8h3l2-3h2l2 3h3M5 8l2 3h2l2-3" />;
const ActivityIcon = () => <Icon d="M2 8h2l2-4 2 8 2-5 2 3h2" />;
const SettingsIcon = () => <Icon d="M8 5.5a2.5 2.5 0 100 5 2.5 2.5 0 000-5zM8 2v1.5M8 12.5V14M2 8h1.5M12.5 8H14" />;
const BoltIcon     = () => <Icon d="M10 2L5 9h5l-4 5 9-8H9z" />;
const TrashIcon    = () => <Icon d="M3 4h10M5 4V3h6v1M6 7v5M10 7v5M4 4l.7 9.3a1 1 0 001 .7h4.6a1 1 0 001-.7L12 4" />;
const ArrowRightIcon  = () => <Icon d="M3 8h10M9 4l4 4-4 4" />;
const UserCircleIcon  = () => <Icon d="M8 6.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5zM2 14c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5" size={20} />;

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

// ── Sidebar nav ───────────────────────────────────────────────────────────────
const SIDEBAR_ITEMS = [
  { label: "Overview",      Icon: HomeIcon     },
  { label: "Schema",        Icon: TableIcon    },
  { label: "Quality Rules", Icon: CheckIcon    },
  { label: "Pipeline",      Icon: PipeIcon     },
  { label: "Lineage",       Icon: ActivityIcon },
  { label: "Settings",      Icon: SettingsIcon },
];

// ── Dataset — merged from 5 collected files ───────────────────────────────────
// 22 rows: 5 real errors spread across valid rows to make discovery non-trivial
// type is internal only — never shown to player
const RAW_ROWS = [
  { id: 1,  order_id: "ORD-1001", customer: "Alice Martin",    amount: "142.00", date: "2024-01-15", status: "shipped",   type: "valid"         },
  { id: 2,  order_id: "ORD-1002", customer: "Youssef Ben Ali", amount: "88.50",  date: "2024-01-17", status: "delivered", type: "valid"         },
  { id: 3,  order_id: "ORD-1011", customer: "Marie Fontaine",  amount: "95.50",  date: "2024-01-26", status: "delivered", type: "valid"         },
  { id: 4,  order_id: "ORD-1001", customer: "Alice Martin",    amount: "142.00", date: "2024-01-15", status: "shipped",   type: "duplicate",    error: "Duplicate row — ORD-1001 ingested twice across source files"        },
  { id: 5,  order_id: "ORD-1012", customer: "Hassan Alami",    amount: "430.00", date: "2024-01-27", status: "shipped",   type: "valid"         },
  { id: 6,  order_id: "ORD-1003", customer: "Camille Dupont",  amount: "NULL",   date: "2024-01-18", status: "pending",   type: "null",         error: "NULL amount — required field missing, cannot be cast to DOUBLE"     },
  { id: 7,  order_id: "ORD-1013", customer: "Priya Sharma",    amount: "67.25",  date: "2024-01-28", status: "delivered", type: "valid"         },
  { id: 8,  order_id: "ORD-1004", customer: "Nour Al-Said",    amount: "210.00", date: "2024-01-19", status: "shipped",   type: "valid"         },
  { id: 9,  order_id: "ORD-1014", customer: "Thomas Müller",   amount: "180.00", date: "2024-01-29", status: "shipped",   type: "valid"         },
  { id: 10, order_id: "ORD-1005", customer: "Emma Walsh",      amount: "0.01",   date: "2024-99-99", status: "error",     type: "invalid_type", error: "Invalid date — month/day out of range, row rejected by schema"      },
  { id: 11, order_id: "ORD-1015", customer: "Amina Osei",      amount: "245.00", date: "2024-01-30", status: "pending",   type: "valid"         },
  { id: 12, order_id: "ORD-1006", customer: "Marco Esposito",  amount: "55.00",  date: "2024-01-21", status: "delivered", type: "valid"         },
  { id: 13, order_id: "ORD-1007", customer: "Sara Leblanc",    amount: "-30.00", date: "2024-01-22", status: "refund",    type: "trap",
    trapMsg: "Careful — negative amounts indicate refunds in this schema. This row is valid."       },
  { id: 14, order_id: "ORD-1016", customer: "James O'Connor",  amount: "88.00",  date: "2024-01-31", status: "delivered", type: "valid"         },
  { id: 15, order_id: "ORD-1008", customer: "Karim Mansouri",  amount: "320.00", date: "2024-01-23", status: "shipped",   type: "valid"         },
  { id: 16, order_id: "ORD-1008", customer: "Karim Mansouri",  amount: "320.00", date: "2024-01-23", status: "shipped",   type: "duplicate",    error: "Duplicate row — ORD-1008 ingested twice across source files"        },
  { id: 17, order_id: "ORD-1017", customer: "Sophie Laurent",  amount: "310.50", date: "2024-02-01", status: "shipped",   type: "valid"         },
  { id: 18, order_id: "ORD-1009", customer: "O'Brien, Pat",    amount: "75.00",  date: "2024-01-24", status: "delivered", type: "trap",
    trapMsg: "Careful — special characters in names are expected in this dataset. This row is valid." },
  { id: 19, order_id: "ORD-1018", customer: "Carlos Mendez",   amount: "52.75",  date: "2024-02-02", status: "delivered", type: "valid"         },
  { id: 20, order_id: "ORD-1019", customer: "Nadia Ivanova",   amount: "198.00", date: "2024-02-03", status: "shipped",   type: "valid"         },
  { id: 21, order_id: "ORD-1010", customer: "Léa Moreau",      amount: "abc",    date: "2024-01-25", status: "shipped",   type: "invalid_type", error: "Non-numeric amount — 'abc' cannot be cast to DOUBLE, row corrupted" },
  { id: 22, order_id: "ORD-1020", customer: "Wei Chen",        amount: "425.00", date: "2024-02-04", status: "pending",   type: "valid"         },
];

const ERRORS_TO_FIX = RAW_ROWS.filter(r => ["duplicate", "null", "invalid_type"].includes(r.type)).length;

// ── Component ─────────────────────────────────────────────────────────────────
export default function Stage2Clean() {
  const { completeStage, applyPenalty, recordError, timeLeft, formatTime, isTimeCritical } = useGame();

  const [removedIds,   setRemovedIds]   = useState([]);
  const [doneStep,     setDoneStep]     = useState(null);
  const [cardFlipped,  setCardFlipped]  = useState(false);
  const [logEntries, setLogEntries] = useState([
    { type: "add", msg: "MERGE orders_v2", detail: "5 files · 70,250 rows", version: "v1",
      partFile: "part-00000-init.parquet" },
  ]);
  const [writingLog, setWritingLog] = useState(false);
  const [toast,      setToast]      = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [hovered,    setHovered]    = useState(null);

  const fixedCount = removedIds.filter(id => {
    const row = RAW_ROWS.find(r => r.id === id);
    return row && ["duplicate", "null", "invalid_type"].includes(row.type);
  }).length;

  const remainingErrors = ERRORS_TO_FIX - fixedCount;
  const allFixed = fixedCount >= ERRORS_TO_FIX;

  const showToast = (msg, type = "info", ms = 3500) => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), ms);
  };

  const addLog = entry => {
    const hash = Math.random().toString(36).substring(2, 8);
    const part = `part-0000${Math.floor(Math.random() * 9) + 1}-${hash}.parquet`;
    setLogEntries(prev => [
      ...prev,
      { ...entry, version: `v${prev.length + 1}`, partFile: part },
    ]);
    setWritingLog(true);
    setTimeout(() => setWritingLog(false), 1400);
  };

  const handleRowClick = row => {
    if (removedIds.includes(row.id)) return;
    setSelectedId(prev => prev === row.id ? null : row.id);
  };

  const handleDelete = (e, row) => {
    e.stopPropagation();
    setSelectedId(null);

    if (row.type === "trap") {
      recordError(2); applyPenalty("Valid row deleted in step 2");
      showToast(`−90s penalty. ${row.trapMsg}`, "error", 5000);
      setRemovedIds(prev => [...prev, row.id]);
      addLog({ type: "remove", msg: `${row.order_id} · ${row.customer.split(" ")[0]}`, detail: "penalty: valid row removed" });
      return;
    }
    if (row.type === "valid") {
      recordError(2); applyPenalty("Valid row deleted in step 2");
      showToast("−90s penalty. This row was clean — deleting valid data costs time.", "error", 4500);
      return;
    }
    setRemovedIds(prev => [...prev, row.id]);
    addLog({ type: "remove", msg: `${row.order_id} · ${row.customer.split(" ")[0]}`, detail: row.error });
    showToast(`Removed — ${row.error}`, "success", 3000);
  };

  const handleKeep = (e, row) => {
    e.stopPropagation();
    setSelectedId(null);
    if (row.type === "trap")    showToast(`Correct. ${row.trapMsg}`, "success", 3000);
    else if (row.type === "valid") showToast("Correct — this row is clean data.", "success", 2000);
    else showToast("This row contains an error. Look more carefully before keeping it.", "info", 3500);
  };

  const handleCommit = () => {
    if (!allFixed) return;
    setCardFlipped(false);
    setDoneStep("card");
  };

  const handleStartStage3 = () =>
    completeStage(2, removedIds.filter(id => RAW_ROWS.find(r => r.id === id)?.type === "trap").length);

  return (
    <div style={s.wrapper}>

      {/* Toast */}
      {toast && (
        <div style={{
          ...s.toast,
          background: toast.type === "success" ? T.greenBg : toast.type === "error" ? T.redBg : T.blueBg,
          border: `1px solid ${toast.type === "success" ? T.greenBd : toast.type === "error" ? T.redBd : T.blueBd}`,
          color:  toast.type === "success" ? T.green  : toast.type === "error" ? T.red  : T.blue,
        }}>
          {toast.msg}
        </div>
      )}

      {/* Layout */}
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
              const isActive = item.label === "Overview";
              const isHov    = hovered === item.label && !isActive;
              return (
                <div
                  key={item.label}
                  style={{ ...s.sideItem, ...(isActive ? s.sideItemActive : {}), ...(isHov ? s.sideItemHover : {}) }}
                  onMouseEnter={() => setHovered(item.label)}
                  onMouseLeave={() => setHovered(null)}
                >
                  <item.Icon />
                  <span style={s.sideItemLabel}>{item.label}</span>
                </div>
              );
            })}
          </nav>

          <div style={{ flex: 1 }} />
          <div style={s.sidebarDivider} />

          <div style={s.sidebarBottom}>
            <div style={s.sidebarUser}>
              <div style={s.navAvatar}>P2</div>
              <div>
                <div style={s.sidebarUserName}>Player 2</div>
                <div style={s.sidebarUserRole}>Data Cleaner</div>
              </div>
            </div>
            <div style={s.versionTag}>v2.0</div>
          </div>
        </aside>

        {/* ── MAIN CONTENT ── */}
        <div style={s.main}>

          {/* Blue hint banner — same style as Stage 1 */}
          <div style={s.hintBanner}>
            <div style={s.hintIcon}><BoltIcon /></div>
            <div style={s.hintBody}>
              <div style={s.hintTitle}>Delta merge complete — data quality scan required</div>
              <div style={s.hintText}>
                5 source files have been merged into{" "}
                <span style={s.inlineCode}>orders_v2</span>.
                Scan every row carefully and remove corrupted records before committing to the pipeline.
                Warning: not every unusual row is an error — use your judgment.
              </div>
            </div>
            <div
              style={{
                ...s.hintBadge,
                background: T.blue,
                cursor: allFixed ? "pointer" : "default",
                opacity: allFixed ? 1 : 0.5,
              }}
              onClick={allFixed ? handleCommit : undefined}
            >
              {allFixed ? "Commit →" : `${remainingErrors} left`}
            </div>
          </div>

          {/* Table title row */}
          <div style={s.tableTopRow}>
            <div style={s.tableLabel}>
              <span style={s.tableName}>orders_v2</span>
              <span style={s.tableTag}>{RAW_ROWS.length} rows ingested</span>
            </div>
            <div style={s.tableRight}>
              <span style={{ color: T.sub, fontSize: 12 }}>
                {RAW_ROWS.length - removedIds.length} active
              </span>
              {removedIds.length > 0 && (
                <span style={{ color: T.red, fontSize: 12 }}>· {removedIds.length} removed</span>
              )}
              {allFixed && fixedCount > 0 && (
                <span style={{ color: T.green, fontSize: 12, fontWeight: 600 }}>· Clean</span>
              )}
            </div>
          </div>

          {/* Table */}
          <div style={s.tableWrap}>
            <table style={s.table}>
              <thead>
                <tr>
                  {["ORDER_ID", "CUSTOMER", "AMOUNT", "DATE", "STATUS", ""].map((h, i) => (
                    <th key={i} style={s.th}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {RAW_ROWS.map(row => {
                  const isRemoved  = removedIds.includes(row.id);
                  const isSelected = selectedId === row.id;
                  const isHov      = hovered === `row-${row.id}` && !isRemoved;

                  // Amount styling — data itself reveals the issue (no badges)
                  const amountColor = isRemoved  ? T.muted
                    : row.amount === "NULL"         ? T.muted      // greyed-out null
                    : row.amount === "abc"           ? "#DC2626"    // red for non-numeric
                    : row.amount?.startsWith("-")    ? T.blue       // blue for negatives
                    : T.text;

                  // Date styling — invalid date is red (naturally obvious)
                  const dateColor = isRemoved ? T.muted
                    : row.date === "2024-99-99" ? "#DC2626"
                    : T.text;

                  // Status pill
                  const pill = row.status === "error"     ? { bg: T.redBg,   fg: T.red   }
                    : row.status === "delivered"           ? { bg: T.greenBg, fg: T.green }
                    : row.status === "refund"              ? { bg: T.blueBg,  fg: T.blue  }
                    : row.status === "pending"             ? { bg: "#FFFBEB", fg: "#D97706" }
                    : { bg: T.bg, fg: T.sub };

                  return (
                    <tr
                      key={row.id}
                      onClick={() => handleRowClick(row)}
                      onMouseEnter={() => !isRemoved && setHovered(`row-${row.id}`)}
                      onMouseLeave={() => setHovered(null)}
                      style={{
                        background:   isRemoved  ? "#FAFAFA"
                                    : isSelected ? "#EFF6FF"
                                    : isHov      ? T.bg : T.white,
                        borderBottom: `1px solid ${T.border}`,
                        cursor:        isRemoved ? "default" : "pointer",
                        opacity:       isRemoved ? 0.38 : 1,
                        transition:    "background 0.12s",
                      }}
                    >
                      {/* ORDER_ID */}
                      <td style={{ ...s.td, color: T.sub, fontWeight: 500 }}>
                        {isRemoved ? <s>{row.order_id}</s> : row.order_id}
                      </td>

                      {/* CUSTOMER */}
                      <td style={{ ...s.td, color: isRemoved ? T.muted : T.text, fontFamily: T.body }}>
                        {isRemoved ? <s>{row.customer}</s> : row.customer}
                      </td>

                      {/* AMOUNT */}
                      <td style={{ ...s.td, color: amountColor }}>
                        {isRemoved ? <s>{row.amount}</s> : row.amount}
                      </td>

                      {/* DATE */}
                      <td style={{ ...s.td, color: dateColor }}>
                        {isRemoved ? <s>{row.date}</s> : row.date}
                      </td>

                      {/* STATUS */}
                      <td style={s.td}>
                        {isRemoved
                          ? <s style={{ color: T.muted, fontSize: 11 }}>{row.status}</s>
                          : (
                            <span style={{
                              background: pill.bg, color: pill.fg,
                              fontSize: 11, padding: "2px 9px", borderRadius: 4,
                              fontFamily: T.mono, fontWeight: 500,
                            }}>
                              {row.status}
                            </span>
                          )
                        }
                      </td>

                      {/* ACTIONS */}
                      <td style={{ ...s.td, width: 180, textAlign: "right" }}>
                        {isRemoved ? (
                          <span style={{ color: T.muted, fontSize: 10 }}>removed</span>
                        ) : isSelected ? (
                          <div style={{ display: "flex", gap: 6, justifyContent: "flex-end" }}>
                            <button onClick={e => handleDelete(e, row)} style={s.btnDelete}>
                              <TrashIcon /> Remove
                            </button>
                            <button onClick={e => handleKeep(e, row)} style={s.btnKeep}>
                              <CheckIcon /> Keep
                            </button>
                          </div>
                        ) : isHov ? (
                          <span style={{ color: T.muted, fontSize: 11 }}>click to review</span>
                        ) : null}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Footer — same style as Stage 1 */}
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

        {/* ── Delta log panel ── */}
        <div style={s.logPanel}>

          {/* Header */}
          <div style={s.logTitle}>
            <span style={{ fontWeight: 700, color: T.sub }}>Transaction log</span>
            <span style={{ color: T.muted, fontSize: 10, fontFamily: T.mono }}>_delta_log/</span>
          </div>

          {/* Writing indicator */}
          <div style={{
            ...s.logWritingBar,
            opacity: writingLog ? 1 : 0,
            transition: "opacity 0.3s",
          }}>
            <div style={s.logWritingDot} />
            <span style={{ flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              Writing {String(logEntries.length).padStart(20, "0")}.json
            </span>
          </div>

          {/* Entries — newest first */}
          <div style={s.logEntries}>
            {[...logEntries].reverse().map((entry, i) => {
              const isNewest = i === 0 && logEntries.length > 1;
              const isAdd    = entry.type === "add";
              return (
                <div
                  key={entry.version}
                  style={{
                    ...s.logEntry,
                    borderLeft: `3px solid ${isAdd ? T.green : T.red}`,
                    animation: isNewest ? "logEntryIn 0.35s ease-out" : "none",
                  }}
                >
                  <div style={s.logEntryTop}>
                    <span style={s.logVersion}>{entry.version}</span>
                    {isNewest && <span style={s.logNewTag}>NEW</span>}
                  </div>
                  <div style={{ ...s.logOp, color: isAdd ? T.green : T.red }}>
                    {isAdd ? "MERGE" : "REMOVE"}
                  </div>
                  <div style={s.logMsg}>{entry.msg}</div>
                  {entry.detail && (
                    <div style={s.logDetail}>{entry.detail}</div>
                  )}
                  <div style={s.logPartFile}>{entry.partFile}</div>
                </div>
              );
            })}
          </div>

          {/* Stats */}
          <div style={s.statsBox}>
            {[
              { label: "Total rows", val: RAW_ROWS.length,                     color: T.text  },
              { label: "Removed",    val: removedIds.length,                   color: T.red   },
              { label: "Clean rows", val: RAW_ROWS.length - removedIds.length, color: T.green },
            ].map(st => (
              <div key={st.label} style={s.statRow}>
                <span style={{ color: T.sub, fontSize: 12 }}>{st.label}</span>
                <span style={{ color: st.color, fontFamily: T.mono, fontSize: 12, fontWeight: 700 }}>
                  {st.val}
                </span>
              </div>
            ))}
          </div>
        </div>

      </div>{/* /layout */}

      {/* ── SCREEN 1: Flip-card lesson ── */}
      {doneStep === "card" && (
        <div style={s.overlay2}>
          <div style={s.flipWrap}>
            <div style={s.flipStageLabel}>Stage 2 · Data Cleaning</div>
            <div style={s.flipTitle}><SuccessCircle /><span>Dataset Cleaned</span></div>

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
                <div style={{ ...s.flipFace, ...s.flipFront }}>
                  <div style={s.flipFrontBig}>Stage 2 Complete</div>
                  <div style={s.flipFrontSub}>{ERRORS_TO_FIX} errors removed · {RAW_ROWS.length - removedIds.length} clean rows</div>
                  <div style={s.flipFrontHint}><ArrowRightIcon />Tap to reveal your Delta Lake lesson</div>
                </div>
                <div style={{ ...s.flipFace, ...s.flipBack }}>
                  <div style={s.flipBackHeader}>
                    <div style={s.flipBackIcon}><DeltaTriIcon /></div>
                    <span style={s.flipBackTag}>Delta Lake Concept</span>
                  </div>
                  <div style={s.flipBackTitle}>Delta Lake DELETE</div>
                  <div style={s.flipBackCode}>DELETE FROM orders WHERE status = 'corrupted'</div>
                  <p style={s.flipBackText}>
                    Deleting rows in Delta Lake never erases data immediately. Instead it writes
                    a <em style={{ color: "#fff" }}>remove entry</em> to the _delta_log — the old
                    Parquet files stay on disk. That is why Time Travel still works after a DELETE,
                    and why VACUUM is needed later to reclaim space.
                    The corrupted rows you removed became a <em style={{ color: "#fff" }}>soft delete</em> — invisible to queries, but recoverable.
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
                  <div style={s.handoffName}>Player 2</div>
                  <div style={s.handoffRole}>Data Cleaner</div>
                </div>
                <div style={s.handoffArrow}>
                  <div style={s.handoffArrowLine} />
                  <div style={{ color: T.red, display: "flex" }}><ArrowRightIcon /></div>
                </div>
                <div style={s.handoffPlayer}>
                  <div style={s.handoffP2}><UserCircleIcon /></div>
                  <div style={s.handoffName}>Player 3</div>
                  <div style={s.handoffRole}>Schema Engineer</div>
                </div>
              </div>
              <button onClick={handleStartStage3} style={s.handoffBtn}>
                <span>Begin Stage 3 — Schema</span>
                <ArrowRightIcon />
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes popIn {
          from { opacity:0; transform:scale(0.94) translateY(10px); }
          to   { opacity:1; transform:scale(1) translateY(0); }
        }
        @keyframes slideUp {
          from { opacity:0; transform:translateY(10px); }
          to   { opacity:1; transform:translateY(0); }
        }
        @keyframes pulse {
          0%, 100% { box-shadow: 0 0 0 5px rgba(228,65,10,0.12); }
          50%       { box-shadow: 0 0 0 10px rgba(228,65,10,0.04); }
        }
        @keyframes logEntryIn {
          from { opacity:0; transform:translateY(-8px); background:#ECFDF5; }
          to   { opacity:1; transform:translateY(0);    background:#FFFFFF; }
        }
        @keyframes logDotPulse {
          0%, 100% { opacity:1; transform:scale(1); }
          50%      { opacity:0.4; transform:scale(0.7); }
        }
      `}</style>
    </div>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────
const s = {
  wrapper: {
    height: "calc(100vh - 52px)",
    background: T.bg, fontFamily: T.body,
    position: "relative", display: "flex", flexDirection: "column",
    overflow: "hidden",
  },
  toast: {
    position: "fixed", top: 68, left: "50%", transform: "translateX(-50%)",
    zIndex: 400, padding: "10px 22px", borderRadius: 8, fontSize: 13, fontWeight: 600,
    boxShadow: "0 4px 24px rgba(0,0,0,0.12)", whiteSpace: "nowrap", maxWidth: 580, textAlign: "center",
  },
  layout: { display: "flex", flex: 1, overflow: "hidden" },

  // ── Sidebar — identical to Stage 1 ──
  sidebar: {
    width: 220, flexShrink: 0, background: "#E4410A",
    display: "flex", flexDirection: "column", overflow: "hidden",
    boxShadow: "2px 0 12px rgba(228,65,10,0.25)",
  },
  sidebarLogoWrap: { display: "flex", alignItems: "center", gap: 11, padding: "16px 18px", flexShrink: 0 },
  logoImgBox: {
    width: 36, height: 36, borderRadius: 8, background: "#fff",
    display: "flex", alignItems: "center", justifyContent: "center",
    flexShrink: 0, boxShadow: "0 1px 4px rgba(0,0,0,0.15)",
  },
  logoImg:  { width: 30, height: 30, objectFit: "contain" },
  logoName: { color: "#fff", fontWeight: 700, fontSize: 16, letterSpacing: "-0.025em", lineHeight: 1.2 },
  logoSub:  { color: "rgba(255,255,255,0.65)", fontSize: 10, fontFamily: T.mono, marginTop: 2 },
  sidebarDivider: { height: 1, background: "rgba(255,255,255,0.18)", flexShrink: 0 },
  sidebarSection: {
    padding: "14px 18px 6px", fontSize: 10, fontWeight: 700,
    color: "rgba(255,255,255,0.55)", textTransform: "uppercase", letterSpacing: "0.09em", flexShrink: 0,
  },
  sidebarNav: { display: "flex", flexDirection: "column", gap: 2, padding: "0 8px", overflowY: "auto" },
  sideItem: {
    display: "flex", alignItems: "center", gap: 10, padding: "9px 12px", borderRadius: 7,
    cursor: "pointer", color: "rgba(255,255,255,0.80)", fontSize: 13.5,
    transition: "background 0.14s, color 0.14s", userSelect: "none",
  },
  sideItemHover:  { background: "rgba(255,255,255,0.12)", color: "#fff" },
  sideItemActive: { background: "#fff", color: "#E4410A", fontWeight: 700 },
  sideItemLabel:  { letterSpacing: "-0.01em" },
  sidebarBottom: {
    padding: "12px 16px", display: "flex", alignItems: "center",
    justifyContent: "space-between", gap: 8, flexShrink: 0,
  },
  sidebarUser:     { display: "flex", alignItems: "center", gap: 9, minWidth: 0 },
  navAvatar: {
    width: 30, height: 30, borderRadius: "50%",
    background: "rgba(255,255,255,0.22)", color: "#fff",
    border: "1.5px solid rgba(255,255,255,0.45)",
    display: "flex", alignItems: "center", justifyContent: "center",
    fontSize: 10, fontWeight: 700, flexShrink: 0,
  },
  sidebarUserName: { color: "#fff", fontSize: 12.5, fontWeight: 600, whiteSpace: "nowrap" },
  sidebarUserRole: { color: "rgba(255,255,255,0.60)", fontSize: 10.5, marginTop: 1 },
  versionTag: {
    color: "rgba(255,255,255,0.75)", fontSize: 10.5, fontFamily: T.mono, cursor: "default",
    padding: "3px 8px", borderRadius: 5,
    border: "1px solid rgba(255,255,255,0.30)", background: "rgba(255,255,255,0.10)",
    flexShrink: 0, whiteSpace: "nowrap",
  },

  // ── Main content ──
  main: {
    flex: 1, minWidth: 0, padding: "20px 24px 16px",
    display: "flex", flexDirection: "column", gap: 14, overflowY: "auto",
  },

  // Hint banner — matches Stage 1
  hintBanner: {
    display: "flex", alignItems: "center", gap: 14,
    background: T.blueBg, border: `1px solid ${T.blueBd}`,
    borderRadius: 10, padding: "14px 18px", flexShrink: 0,
  },
  hintIcon: {
    color: T.blue, display: "flex", flexShrink: 0,
    background: T.white, borderRadius: 8, padding: 8, border: `1px solid ${T.blueBd}`,
  },
  hintBody:  { flex: 1 },
  hintTitle: { color: T.blue, fontWeight: 700, fontSize: 14, marginBottom: 3 },
  hintText:  { color: "#334E88", fontSize: 12.5, lineHeight: 1.6 },
  hintBadge: {
    color: "#fff", borderRadius: 8, padding: "12px 22px",
    fontSize: 14, fontWeight: 700, flexShrink: 0, fontFamily: T.body,
    transition: "all 0.3s", border: "none",
    boxShadow: "0 2px 8px rgba(0,82,204,0.22)",
    display: "flex", alignItems: "center", gap: 8,
  },
  inlineCode: {
    fontFamily: T.mono, background: "rgba(0,82,204,0.08)",
    padding: "1px 6px", borderRadius: 4, fontSize: 12,
  },

  // Table title row
  tableTopRow: {
    display: "flex", alignItems: "center", justifyContent: "space-between", flexShrink: 0,
  },
  tableLabel:  { display: "flex", alignItems: "center", gap: 10 },
  tableName:   { color: T.text, fontWeight: 700, fontSize: 15, fontFamily: T.mono, letterSpacing: "-0.02em" },
  tableTag: {
    color: T.muted, fontSize: 11, background: T.bg,
    border: `1px solid ${T.border}`, borderRadius: 4, padding: "2px 8px", fontFamily: T.mono,
  },
  tableRight: { display: "flex", alignItems: "center", gap: 8 },

  // Table
  tableWrap: {
    background: T.white, border: `1px solid ${T.border}`,
    borderRadius: 10, overflow: "hidden", flex: 1, minHeight: 0, overflowY: "auto",
  },
  table: { width: "100%", borderCollapse: "collapse", fontSize: 13 },
  th: {
    padding: "10px 14px", background: T.bg, color: T.muted,
    fontSize: 10.5, fontWeight: 700, textAlign: "left",
    borderBottom: `1px solid ${T.border}`, fontFamily: T.mono,
    letterSpacing: "0.06em", whiteSpace: "nowrap",
  },
  td: { padding: "11px 14px", fontFamily: T.mono, fontSize: 13, color: T.text },

  // Action buttons
  btnDelete: {
    display: "flex", alignItems: "center", gap: 5,
    background: T.redBg, color: T.red, border: `1px solid ${T.redBd}`,
    borderRadius: 5, padding: "5px 10px", fontSize: 11,
    cursor: "pointer", fontFamily: T.body, fontWeight: 600,
  },
  btnKeep: {
    display: "flex", alignItems: "center", gap: 5,
    background: T.greenBg, color: T.green, border: `1px solid ${T.greenBd}`,
    borderRadius: 5, padding: "5px 10px", fontSize: 11,
    cursor: "pointer", fontFamily: T.body, fontWeight: 600,
  },

  // Footer — matches Stage 1
  footer: {
    display: "flex", alignItems: "center", gap: 8,
    padding: "12px 0 16px",
    borderTop: `1px solid ${T.border}`,
    flexShrink: 0,
  },
  footerLink: { color: T.muted, fontSize: 11.5, fontFamily: T.mono, cursor: "default" },
  footerDot:  { color: T.muted, fontSize: 11 },

  // Bottom row
  bottomRow: {
    display: "flex", alignItems: "center", justifyContent: "space-between",
    paddingTop: 10, borderTop: `1px solid ${T.border}`, gap: 16, flexShrink: 0,
  },
  validateBtn: {
    display: "flex", alignItems: "center", gap: 8,
    background: T.bg, color: T.muted, border: `1px solid ${T.border}`,
    borderRadius: 8, padding: "12px 22px", fontSize: 14,
    fontFamily: T.body, fontWeight: 700, cursor: "not-allowed",
    transition: "all 0.3s", whiteSpace: "nowrap",
  },
  validateReady: {
    background: T.blue, color: "#fff", border: "none",
    cursor: "pointer", boxShadow: "0 2px 8px rgba(0,82,204,0.22)",
  },

  // Delta log panel
  logPanel: {
    width: 230, background: T.white, borderLeft: `1px solid ${T.border}`,
    display: "flex", flexDirection: "column", flexShrink: 0,
  },
  logTitle: {
    padding: "12px 14px", display: "flex", justifyContent: "space-between", alignItems: "center",
    borderBottom: `1px solid ${T.border}`, color: T.sub, fontSize: 12, fontWeight: 600, flexShrink: 0,
  },
  logWritingBar: {
    display: "flex", alignItems: "center", gap: 6,
    padding: "5px 12px",
    background: "rgba(11,122,74,0.06)", borderBottom: `1px solid ${T.greenBd}`,
    color: T.green, fontSize: 10, fontFamily: T.mono, fontWeight: 600,
    flexShrink: 0,
  },
  logWritingDot: {
    width: 6, height: 6, borderRadius: "50%",
    background: T.green, flexShrink: 0,
    animation: "logDotPulse 0.8s ease-in-out infinite",
  },
  logEntries: { flex: 1, overflowY: "auto", padding: "8px 10px", display: "flex", flexDirection: "column", gap: 7 },
  logEntry:   {
    background: T.white, border: `1px solid ${T.border}`,
    borderRadius: 6, padding: "9px 10px",
    boxShadow: "0 1px 3px rgba(0,0,0,0.04)",
  },
  logEntryTop: { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 4 },
  logVersion:  { color: T.muted, fontSize: 9, fontFamily: T.mono },
  logNewTag: {
    background: T.green, color: "#fff",
    fontSize: 8, fontWeight: 700, padding: "1px 5px", borderRadius: 3,
    letterSpacing: "0.06em",
  },
  logOp:      { fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", fontFamily: T.mono, marginBottom: 3 },
  logMsg:     { color: T.text, fontSize: 11, fontFamily: T.mono, fontWeight: 500, marginBottom: 2 },
  logDetail:  { color: T.muted, fontSize: 10, fontFamily: T.mono, marginBottom: 3, lineHeight: 1.4 },
  logPartFile: {
    color: T.muted, fontSize: 9.5, fontFamily: T.mono,
    background: T.bg, border: `1px solid ${T.border}`,
    borderRadius: 3, padding: "1px 5px", marginTop: 4,
    overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
  },
  statsBox:   { borderTop: `1px solid ${T.border}`, padding: 12, display: "flex", flexDirection: "column", gap: 6, flexShrink: 0 },
  statRow:    { display: "flex", justifyContent: "space-between" },

  // ── Shared overlay ──
  overlay2: {
    position: "fixed", inset: 0,
    background: "rgba(10,18,32,0.75)",
    backdropFilter: "blur(10px)", WebkitBackdropFilter: "blur(10px)",
    zIndex: 600,
    display: "flex", alignItems: "center", justifyContent: "center", padding: 24,
  },
  // Flip card screen
  flipWrap: { display: "flex", flexDirection: "column", alignItems: "center", width: "100%", maxWidth: 420, animation: "popIn 0.28s cubic-bezier(0.34,1.56,0.64,1)" },
  flipStageLabel: { color: "rgba(255,255,255,0.5)", fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 10 },
  flipTitle: { display: "flex", alignItems: "center", gap: 12, color: "#fff", fontSize: 22, fontWeight: 800, letterSpacing: "-0.02em", marginBottom: 20 },
  flipFace: { position: "absolute", inset: 0, borderRadius: 16, backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "24px 28px", textAlign: "center" },
  flipFront: { background: "#fff", boxShadow: "0 20px 60px rgba(0,0,0,0.3)" },
  flipBack:  { background: "#0F172A", transform: "rotateY(180deg)", alignItems: "flex-start", textAlign: "left", boxShadow: "0 20px 60px rgba(0,0,0,0.4)" },
  flipFrontBig:  { color: T.text, fontSize: 20, fontWeight: 800, letterSpacing: "-0.02em", marginBottom: 6 },
  flipFrontSub:  { color: T.muted, fontSize: 12, fontFamily: T.mono, marginBottom: 18 },
  flipFrontHint: { display: "flex", alignItems: "center", gap: 6, color: T.blue, fontSize: 12, fontWeight: 600, background: T.blueBg, border: `1px solid ${T.blueBd}`, padding: "7px 14px", borderRadius: 20 },
  flipBackHeader: { display: "flex", alignItems: "center", gap: 8, marginBottom: 10 },
  flipBackIcon:   { width: 22, height: 22, borderRadius: 5, flexShrink: 0, background: "rgba(228,65,10,0.2)", color: "#E4410A", display: "flex", alignItems: "center", justifyContent: "center" },
  flipBackTag:    { color: "rgba(255,255,255,0.35)", fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em" },
  flipBackTitle:  { color: "#fff", fontSize: 18, fontWeight: 800, letterSpacing: "-0.02em", marginBottom: 6 },
  flipBackCode:   { display: "inline-block", background: "rgba(228,65,10,0.15)", color: "#FF6B3D", fontFamily: T.mono, fontSize: 11, padding: "2px 9px", borderRadius: 4, border: "1px solid rgba(228,65,10,0.22)", marginBottom: 10 },
  flipBackText:   { color: "rgba(255,255,255,0.62)", fontSize: 12.5, lineHeight: 1.68, margin: 0 },
  flipContinueBtn: { display: "flex", alignItems: "center", gap: 8, background: T.red, color: "#fff", border: "none", borderRadius: 10, padding: "12px 24px", fontSize: 14, fontWeight: 700, cursor: "pointer", fontFamily: T.body, boxShadow: "0 4px 20px rgba(228,65,10,0.4)", animation: "slideUp 0.25s ease-out" },
  // Handoff screen
  handoffWrap:    { background: "#fff", borderRadius: 20, width: 400, maxWidth: "92vw", boxShadow: "0 24px 70px rgba(0,0,0,0.28), 0 0 0 1px rgba(0,0,0,0.05)", overflow: "hidden", animation: "popIn 0.28s cubic-bezier(0.34,1.56,0.64,1)" },
  handoffStripe:  { height: 5, background: "linear-gradient(90deg, #0B7A4A 0%, #0EA472 55%, #0052CC 100%)" },
  handoffInner:   { padding: "28px", display: "flex", flexDirection: "column", alignItems: "center" },
  handoffHeading: { color: T.text, fontSize: 16, fontWeight: 700, textAlign: "center", marginBottom: 28, letterSpacing: "-0.01em" },
  handoffRow:     { display: "flex", alignItems: "center", width: "100%", justifyContent: "center", marginBottom: 28 },
  handoffPlayer:  { display: "flex", flexDirection: "column", alignItems: "center", gap: 6, width: 90 },
  handoffP1:      { width: 52, height: 52, borderRadius: "50%", background: "#F1F5F9", border: "2px solid #CBD5E1", display: "flex", alignItems: "center", justifyContent: "center", color: "#94A3B8" },
  handoffP2:      { width: 52, height: 52, borderRadius: "50%", background: T.red, border: `2px solid ${T.red}`, display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", boxShadow: "0 0 0 5px rgba(228,65,10,0.12)", animation: "pulse 2s ease-in-out infinite" },
  handoffName:    { fontSize: 12, fontWeight: 700, color: T.text },
  handoffRole:    { fontSize: 10, color: T.muted, fontFamily: T.mono },
  handoffArrow:   { flex: 1, display: "flex", alignItems: "center", gap: 2, padding: "0 8px", marginBottom: 20 },
  handoffArrowLine: { flex: 1, height: 2, background: "linear-gradient(90deg, #CBD5E1 0%, #E4410A 100%)", borderRadius: 4 },
  handoffBtn:     { width: "100%", padding: "14px", background: T.red, color: "#fff", border: "none", borderRadius: 12, fontSize: 14, fontWeight: 700, cursor: "pointer", fontFamily: T.body, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, boxShadow: "0 4px 20px rgba(228,65,10,0.38)" },
};
