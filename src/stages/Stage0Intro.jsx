import { useState, useEffect } from "react";
import { useGame } from "../context/GameContext";
import { generateSessionCode, createSession, sessionExists, isConnected } from "../lib/leaderboard";

// ─── Design tokens ────────────────────────────────────────────────────────────
const T = {
  white:  "#FFFFFF",
  bg:     "#F7F8FA",
  border: "#E1E4E8",
  text:   "#1A2332",
  sub:    "#5E6C84",
  muted:  "#97A0AF",
  red:    "#E4410A",
  redBg:  "#FEF0EC",
  redBdr: "#F5B8A8",
  dark:   "#0A1929",
  body:   "'Segoe UI', system-ui, -apple-system, sans-serif",
  mono:   "'Courier New', monospace",
};

// ─── SVG Icons ────────────────────────────────────────────────────────────────
const ChevronRight = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" style={{ flexShrink: 0 }}>
    <path d="M5 3L9 7L5 11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const CheckSmall = () => (
  <svg width="11" height="11" viewBox="0 0 11 11" fill="none" style={{ flexShrink: 0 }}>
    <path d="M2 5.5L4.5 8L9 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const AlertIcon = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 14 14" fill="none" style={{ flexShrink: 0 }}>
    <circle cx="7" cy="7" r="5.8" stroke="currentColor" strokeWidth="1.3"/>
    <path d="M7 4.5V7.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
    <circle cx="7" cy="9.5" r="0.7" fill="currentColor"/>
  </svg>
);

// ─── Resolution steps ─────────────────────────────────────────────────────────
const RESOLUTION_STEPS = [
  "Collect missing source files",
  "Clean corrupted records",
  "Migrate schema — Add Column",
  "Repair partial transaction — ROLLBACK",
  "Restore deleted data — Time Travel v4",
  "Run VACUUM to free storage",
];

// ─── Main component ───────────────────────────────────────────────────────────
export default function Stage0Intro() {
  const { setCurrentStage, startTimer, setTeamName, setSessionCode } = useGame();
  const [showAlert,    setShowAlert]    = useState(false);
  const [teamInput,    setTeamInput]    = useState("");
  const [codeInput,    setCodeInput]    = useState("");
  const [teamError,    setTeamError]    = useState("");
  const [codeError,    setCodeError]    = useState("");
  const [loading,      setLoading]      = useState(false);
  // Facilitator mode
  const [facMode,      setFacMode]      = useState(false);
  const [genCode,      setGenCode]      = useState("");
  const [codeCreating, setCodeCreating] = useState(false);
  const connected = isConnected();

  useEffect(() => {
    const t = setTimeout(() => setShowAlert(true), 2000);
    return () => clearTimeout(t);
  }, []);

  // Facilitator: generate + create session
  const handleCreateSession = async () => {
    setCodeCreating(true);
    const code = generateSessionCode();
    if (connected) await createSession(code);
    setGenCode(code);
    setCodeCreating(false);
  };

  // Team: join session and start
  const handleTakeOwnership = async () => {
    let valid = true;
    if (!teamInput.trim()) { setTeamError("Team name is required."); valid = false; }
    if (connected && !codeInput.trim()) { setCodeError("Session code is required."); valid = false; }
    if (!valid) return;

    setLoading(true);

    // Validate session code exists (if online)
    if (connected && codeInput.trim()) {
      const exists = await sessionExists(codeInput.trim().toUpperCase());
      if (!exists) {
        setCodeError("Session not found. Ask your facilitator for the code.");
        setLoading(false);
        return;
      }
    }

    setTeamName(teamInput.trim());
    setSessionCode(connected ? codeInput.trim().toUpperCase() : "OFFLINE");
    startTimer();
    setCurrentStage(1);
  };

  return (
    <div style={{ fontFamily: T.body, minHeight: "100vh", background: T.white, color: T.text }}>

      {/* ══ Navbar ══ */}
      <nav style={n.nav}>
        <div style={n.left}>
          <div style={n.logoWrap}>
            <img src="/acmecorp-logo.png" alt="ISIbricks" style={n.logoImg} />
            <span style={n.logoText}>ISIbricks</span>
          </div>
          <div style={n.sep} />
          {["Platform", "Solutions", "Customers", "Resources"].map(item => (
            <span key={item} style={n.link}>{item}</span>
          ))}
        </div>
        <div style={n.right}>
          <span style={n.signIn}>Sign In</span>
          <button style={n.cta}>Request Demo</button>
        </div>
      </nav>

      {/* ══ Hero ══ */}
      <section style={h.section}>
        <div style={h.left}>
          <div style={h.tag}>Enterprise Data Platform</div>
          <h1 style={h.title}>The reliable data<br />platform for teams<br />that move fast.</h1>
          <p style={h.sub}>
            Unified lakehouse architecture for analytics, machine learning,
            and data engineering — powered by Delta Lake.
          </p>
          <div style={h.btns}>
            <button style={h.btnPrimary}>Start Free Trial</button>
            <button style={h.btnSecondary}>
              View Documentation <ChevronRight />
            </button>
          </div>
          <div style={h.chips}>
            {["ACID Transactions", "Schema Evolution", "Time Travel", "Auto-scaling"].map(c => (
              <div key={c} style={h.chip}>
                <CheckSmall />
                <span>{c}</span>
              </div>
            ))}
          </div>
        </div>
        <div style={h.right}>
          <FakeDashboard />
        </div>
      </section>

      {/* ══ Trusted by ══ */}
      <div style={tb.bar}>
        <span style={tb.label}>TRUSTED BY DATA TEAMS AT</span>
        {["Accenture", "Deloitte", "Capgemini", "Infosys", "Wipro"].map(c => (
          <span key={c} style={tb.name}>{c}</span>
        ))}
      </div>

      {/* ══ Features ══ */}
      <section style={ft.section}>
        <div style={ft.inner}>
          <h2 style={ft.title}>Everything your data pipeline needs</h2>
          <p style={ft.sub}>
            Delta Lake-powered features that make your data reliable, scalable, and always queryable.
          </p>
          <div style={ft.grid}>
            {[
              { title: "ACID Transactions",   desc: "Full atomicity and consistency for every write operation on your lakehouse." },
              { title: "Schema Evolution",    desc: "Add or modify columns without breaking existing downstream consumers." },
              { title: "Time Travel",         desc: "Query historical snapshots and restore deleted data to any point in time." },
              { title: "Storage Optimization",desc: "Compact and vacuum old file versions to keep costs and latency low." },
            ].map(f => (
              <div key={f.title} style={ft.card}>
                <div style={ft.cardTitle}>{f.title}</div>
                <div style={ft.cardDesc}>{f.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══ Footer ══ */}
      <footer style={fo.footer}>
        <div style={fo.inner}>
          <span style={fo.brand}>ISIbricks Data Portal</span>
          <div style={fo.links}>
            {["Privacy Policy", "Terms of Service", "Status Page", "Support"].map(l => (
              <span key={l} style={fo.link}>{l}</span>
            ))}
          </div>
          <span style={fo.copy}>© 2024 ISIbricks. All rights reserved.</span>
        </div>
      </footer>

      {/* ══ Alert Popup ══ */}
      {showAlert && (
        <div style={al.overlay}>
          <div style={al.card}>
            {/* Header */}
            <div style={al.header}>
              <div style={al.headerTop}>
                <div style={al.dot} />
                <span style={al.sevBadge}>CRITICAL — SEV 1</span>
                <span style={al.incId}>INC-2024-0892</span>
              </div>
              <div style={al.headerTitle}>Data pipeline failure detected</div>
              <div style={al.headerDesc}>
                45,210 records unprocessed. Pipeline halted at 08:42 UTC.
                Immediate action required.
              </div>
            </div>

            {/* Body */}
            <div style={al.body}>
              <div style={al.stepsLabel}>Resolution Steps</div>
              <div style={al.stepsList}>
                {RESOLUTION_STEPS.map((step, i) => (
                  <div key={i} style={al.stepItem}>
                    <span style={al.stepNum}>{i + 1}</span>
                    <span style={al.stepText}>{step}</span>
                  </div>
                ))}
              </div>

              <div style={al.divider} />

              {/* ── Facilitator mode: create session ── */}
              {facMode ? (
                <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
                  <div style={{ fontSize:12, color:T.sub, lineHeight:1.6 }}>
                    Generate a session code and share it with all teams. Each team enters it when they start.
                  </div>
                  {genCode ? (
                    <div style={{ background:"#0F172A", borderRadius:10, padding:"18px 20px", textAlign:"center" }}>
                      <div style={{ color:"rgba(255,255,255,0.45)", fontSize:10, fontFamily:T.mono, textTransform:"uppercase", letterSpacing:"0.1em", marginBottom:8 }}>
                        Session Code — write this on the board
                      </div>
                      <div style={{ color:"#3FB950", fontSize:36, fontWeight:900, fontFamily:T.mono, letterSpacing:"0.15em" }}>
                        {genCode}
                      </div>
                      <div style={{ color:"rgba(255,255,255,0.35)", fontSize:11, marginTop:8, fontFamily:T.mono }}>
                        All teams enter this code when they start
                      </div>
                    </div>
                  ) : (
                    <button onClick={handleCreateSession} disabled={codeCreating}
                      style={{ ...al.btn, background: codeCreating ? T.muted : "#0F172A", cursor: codeCreating ? "wait" : "pointer" }}>
                      {codeCreating ? "Generating…" : "Generate Session Code"}
                    </button>
                  )}
                  <button onClick={() => setFacMode(false)}
                    style={{ background:"none", border:"none", color:T.sub, fontSize:12, cursor:"pointer", textDecoration:"underline", alignSelf:"flex-start" }}>
                    ← Back to team join
                  </button>
                </div>
              ) : (
                <>
                  {/* Session code input (only shown when Firebase connected) */}
                  {connected && (
                    <div style={al.inputWrap}>
                      <label style={al.inputLabel}>Session Code</label>
                      <input
                        type="text"
                        placeholder="e.g. DELTA7"
                        value={codeInput}
                        onChange={e => { setCodeInput(e.target.value.toUpperCase()); setCodeError(""); }}
                        style={{ ...al.input, borderColor: codeError ? T.red : T.border, fontFamily:T.mono, letterSpacing:"0.15em", fontSize:16, fontWeight:700 }}
                        maxLength={6}
                      />
                      {codeError && <span style={al.inputErr}>{codeError}</span>}
                    </div>
                  )}

                  {/* Team name */}
                  <div style={al.inputWrap}>
                    <label style={al.inputLabel}>Team Name</label>
                    <input
                      type="text"
                      placeholder="e.g. Team Alpha"
                      value={teamInput}
                      onChange={e => { setTeamInput(e.target.value); setTeamError(""); }}
                      onKeyDown={e => e.key === "Enter" && handleTakeOwnership()}
                      style={{ ...al.input, borderColor: teamError ? T.red : T.border }}
                      autoFocus={!connected}
                    />
                    {teamError && <span style={al.inputErr}>{teamError}</span>}
                  </div>

                  <button onClick={handleTakeOwnership} disabled={loading}
                    style={{ ...al.btn, background: loading ? T.muted : T.red, cursor: loading ? "wait" : "pointer" }}>
                    {loading ? "Joining…" : "Take Ownership"}
                    {!loading && <ChevronRight />}
                  </button>

                  {connected && (
                    <button onClick={() => setFacMode(true)}
                      style={{ background:"none", border:"none", color:T.sub, fontSize:11, cursor:"pointer", textDecoration:"underline", alignSelf:"flex-start" }}>
                      I'm the facilitator — create a session
                    </button>
                  )}
                </>
              )}

              <div style={al.disclaimer}>
                <AlertIcon size={12} />
                Timer starts immediately · Each mistake costs −10 seconds
              </div>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes pulse    { 0%, 100% { opacity: 1; } 50% { opacity: 0.3; } }
        @keyframes slideDown {
          from { opacity: 0; transform: translateY(-18px) scale(0.98); }
          to   { opacity: 1; transform: translateY(0)    scale(1);    }
        }
      `}</style>
    </div>
  );
}

// ─── FakeDashboard ────────────────────────────────────────────────────────────
function FakeDashboard() {
  const bars = [55, 70, 65, 80, 74, 88, 82, 91, 88];
  return (
    <div style={dd.outer}>
      <div style={dd.sidebar}>
        <div style={dd.sidebarLogo}>AC</div>
        {["Dashboard", "Pipelines", "Catalog", "Monitor", "Settings"].map((item, i) => (
          <div key={item} style={{ ...dd.sidebarItem, fontWeight: i === 0 ? 700 : 400, opacity: i === 0 ? 1 : 0.6 }}>
            {item}
          </div>
        ))}
      </div>
      <div style={dd.main}>
        <div style={dd.mainHeader}>
          <span style={dd.mainTitle}>Pipeline Monitor</span>
          <div style={dd.statusPill}>All systems operational</div>
        </div>
        <div style={dd.metrics}>
          {[
            { label: "Pipelines", val: "12" },
            { label: "Quality",   val: "98%" },
            { label: "Latency",   val: "1.2s" },
          ].map(m => (
            <div key={m.label} style={dd.metric}>
              <div style={dd.metricVal}>{m.val}</div>
              <div style={dd.metricLbl}>{m.label}</div>
            </div>
          ))}
        </div>
        <div style={dd.chartWrap}>
          {bars.map((h, i) => (
            <div key={i} style={{ ...dd.bar, height: `${h}%`, opacity: 0.12 + i * 0.09 }} />
          ))}
        </div>
        <div style={dd.chartLabel}>Pipeline Health — Last 7 days</div>
        <div style={dd.tableRows}>
          {["sales_pipeline", "orders_delta", "customer_sync"].map(name => (
            <div key={name} style={dd.tableRow}>
              <div style={dd.rowDot} />
              <span style={dd.rowName}>{name}</span>
              <span style={dd.rowStatus}>Running</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const n = {
  nav: {
    position: "sticky", top: 0, zIndex: 100,
    display: "flex", alignItems: "center", justifyContent: "space-between",
    padding: "0 48px", height: 58,
    background: T.white, borderBottom: `1px solid ${T.border}`,
    boxShadow: "0 1px 3px rgba(0,0,0,0.06)",
  },
  left:    { display: "flex", alignItems: "center", height: "100%" },
  logoWrap:{ display: "flex", alignItems: "center", gap: 9, marginRight: 28 },
  logoImg: { width: 32, height: 32, objectFit: "contain", flexShrink: 0 },
  logoText:{ color: "#1B1B1B", fontWeight: 700, fontSize: 19, letterSpacing: "-0.025em" },
  sep:     { width: 1, height: 22, background: T.border, marginRight: 20 },
  link:    {
    padding: "0 14px", height: 58, display: "flex", alignItems: "center",
    fontSize: 14, color: T.sub, cursor: "pointer",
    borderBottom: "2px solid transparent", boxSizing: "border-box",
  },
  right:   { display: "flex", alignItems: "center", gap: 14 },
  signIn:  { color: T.sub, fontSize: 14, cursor: "pointer" },
  cta:     {
    background: T.red, color: T.white, border: "none", borderRadius: 6,
    padding: "8px 18px", fontSize: 14, fontWeight: 600, cursor: "pointer",
  },
};

const h = {
  section: {
    display: "flex", alignItems: "center", gap: 64,
    padding: "72px 80px 64px", maxWidth: 1200, margin: "0 auto",
    boxSizing: "border-box",
  },
  left: { flex: 1, minWidth: 0 },
  tag:  {
    display: "inline-block", background: T.redBg, color: T.red,
    border: `1px solid ${T.redBdr}`, borderRadius: 4,
    padding: "3px 10px", fontSize: 11, fontWeight: 700,
    letterSpacing: "0.06em", marginBottom: 20, textTransform: "uppercase",
  },
  title: {
    color: T.text, fontSize: 44, fontWeight: 800, lineHeight: 1.18,
    letterSpacing: "-0.02em", marginBottom: 20,
  },
  sub: { color: T.sub, fontSize: 16, lineHeight: 1.7, marginBottom: 32, maxWidth: 480 },
  btns:{ display: "flex", gap: 12, alignItems: "center", marginBottom: 28 },
  btnPrimary: {
    background: T.red, color: T.white, border: "none", borderRadius: 6,
    padding: "12px 24px", fontSize: 15, fontWeight: 600, cursor: "pointer",
  },
  btnSecondary: {
    background: "transparent", color: T.sub, border: `1px solid ${T.border}`,
    borderRadius: 6, padding: "11px 20px", fontSize: 15, cursor: "pointer",
    display: "flex", alignItems: "center", gap: 6, fontFamily: T.body,
  },
  chips: { display: "flex", flexWrap: "wrap", gap: 8 },
  chip:  {
    display: "flex", alignItems: "center", gap: 5,
    background: T.bg, border: `1px solid ${T.border}`,
    borderRadius: 20, padding: "4px 10px",
    fontSize: 12, color: T.sub,
  },
  right: { flexShrink: 0, width: 460 },
};

const tb = {
  bar: {
    display: "flex", alignItems: "center", gap: 28, flexWrap: "wrap",
    padding: "14px 80px",
    background: T.bg, borderTop: `1px solid ${T.border}`, borderBottom: `1px solid ${T.border}`,
  },
  label: { fontSize: 11, fontWeight: 700, color: T.muted, letterSpacing: "0.08em", whiteSpace: "nowrap" },
  name:  { fontSize: 14, fontWeight: 600, color: T.muted },
};

const ft = {
  section: { padding: "72px 0", background: T.white },
  inner:   { maxWidth: 1100, margin: "0 auto", padding: "0 80px", boxSizing: "border-box" },
  title:   { color: T.text, fontSize: 30, fontWeight: 700, textAlign: "center", marginBottom: 12 },
  sub:     { color: T.sub, fontSize: 15, textAlign: "center", marginBottom: 48, maxWidth: 520, margin: "0 auto 48px" },
  grid:    { display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16 },
  card:    { background: T.bg, border: `1px solid ${T.border}`, borderRadius: 10, padding: "22px 18px" },
  cardTitle:{ color: T.text, fontSize: 14, fontWeight: 700, marginBottom: 8 },
  cardDesc: { color: T.sub, fontSize: 13, lineHeight: 1.6 },
};

const fo = {
  footer: { background: T.dark, padding: "28px 0" },
  inner:  {
    maxWidth: 1100, margin: "0 auto", padding: "0 80px",
    display: "flex", alignItems: "center", justifyContent: "space-between",
    gap: 20, flexWrap: "wrap", boxSizing: "border-box",
  },
  brand: { color: "rgba(255,255,255,0.9)", fontWeight: 700, fontSize: 15 },
  links: { display: "flex", gap: 20 },
  link:  { color: "rgba(255,255,255,0.5)", fontSize: 13, cursor: "pointer" },
  copy:  { color: "rgba(255,255,255,0.35)", fontSize: 12 },
};

const al = {
  overlay: {
    position: "fixed", inset: 0,
    background: "rgba(10,25,41,0.6)", backdropFilter: "blur(3px)",
    zIndex: 500, display: "flex", alignItems: "center", justifyContent: "center",
    padding: 24,
  },
  card: {
    background: T.white, borderRadius: 12,
    boxShadow: "0 20px 60px rgba(0,0,0,0.22)",
    width: "100%", maxWidth: 520,
    overflow: "hidden",
    animation: "slideDown 0.38s cubic-bezier(0.34, 1.2, 0.64, 1)",
  },
  header: {
    background: T.redBg, borderBottom: `1px solid ${T.redBdr}`,
    borderLeft: `4px solid ${T.red}`, padding: "20px 24px",
  },
  headerTop: { display: "flex", alignItems: "center", gap: 8, marginBottom: 12 },
  dot: {
    width: 8, height: 8, borderRadius: "50%", background: T.red, flexShrink: 0,
    animation: "pulse 1.2s ease-in-out infinite",
  },
  sevBadge: {
    background: T.red, color: T.white, borderRadius: 3,
    padding: "2px 8px", fontSize: 11, fontWeight: 700, letterSpacing: "0.06em",
  },
  incId: { color: T.red, fontSize: 12, fontFamily: T.mono, fontWeight: 700, marginLeft: "auto" },
  headerTitle: { color: T.text, fontSize: 17, fontWeight: 700, marginBottom: 5 },
  headerDesc:  { color: T.sub, fontSize: 13, lineHeight: 1.55 },
  body:        { padding: "22px 24px" },
  stepsLabel:  {
    fontSize: 11, fontWeight: 700, color: T.muted,
    textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 10,
  },
  stepsList: { display: "flex", flexDirection: "column", gap: 7, marginBottom: 0 },
  stepItem:  { display: "flex", alignItems: "center", gap: 10 },
  stepNum:   {
    width: 20, height: 20, borderRadius: "50%",
    background: T.bg, border: `1px solid ${T.border}`,
    fontSize: 10, fontWeight: 700, color: T.sub,
    display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
  },
  stepText: { color: T.text, fontSize: 13 },
  divider:  { height: 1, background: T.border, margin: "18px 0" },
  inputWrap:{ marginBottom: 14 },
  inputLabel:{
    display: "block", fontSize: 13, fontWeight: 600, color: T.text, marginBottom: 6,
  },
  input: {
    width: "100%", padding: "9px 12px",
    border: `1px solid ${T.border}`, borderRadius: 6,
    fontSize: 14, color: T.text, background: T.white,
    outline: "none", boxSizing: "border-box", fontFamily: T.body,
  },
  inputErr: { color: T.red, fontSize: 12, marginTop: 4, display: "block" },
  btn: {
    width: "100%", padding: "11px", marginBottom: 10,
    border: "none", borderRadius: 6, fontSize: 14, fontWeight: 700,
    color: T.white, cursor: "pointer",
    display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
    fontFamily: T.body, transition: "background 0.15s",
  },
  disclaimer: {
    display: "flex", alignItems: "center", gap: 6, justifyContent: "center",
    color: T.muted, fontSize: 12,
  },
};

const dd = {
  outer: {
    display: "flex", background: T.white,
    border: `1px solid ${T.border}`, borderRadius: 12,
    boxShadow: "0 8px 32px rgba(0,0,0,0.10)",
    overflow: "hidden", height: 360,
  },
  sidebar: {
    width: 120, background: T.bg, borderRight: `1px solid ${T.border}`,
    display: "flex", flexDirection: "column", padding: "14px 0",
  },
  sidebarLogo: {
    width: 30, height: 30, background: T.red, borderRadius: 6,
    display: "flex", alignItems: "center", justifyContent: "center",
    color: T.white, fontWeight: 700, fontSize: 12, margin: "0 14px 14px",
  },
  sidebarItem: { padding: "7px 14px", fontSize: 11, color: T.sub },
  main:        { flex: 1, padding: 16, display: "flex", flexDirection: "column", gap: 10, overflow: "hidden" },
  mainHeader:  { display: "flex", alignItems: "center", justifyContent: "space-between" },
  mainTitle:   { fontSize: 13, fontWeight: 700, color: T.text },
  statusPill:  {
    background: "#ECFDF5", color: "#0B7A4A", border: "1px solid #86EFAC",
    borderRadius: 20, padding: "2px 8px", fontSize: 10, fontWeight: 600,
  },
  metrics: { display: "flex", gap: 8 },
  metric:  {
    flex: 1, background: T.bg, border: `1px solid ${T.border}`,
    borderRadius: 6, padding: "7px 10px",
  },
  metricVal: { color: "#0052CC", fontSize: 17, fontWeight: 700 },
  metricLbl: { color: T.muted, fontSize: 10, marginTop: 1 },
  chartWrap: {
    display: "flex", gap: 3, height: 56, alignItems: "flex-end",
    background: T.bg, borderRadius: 6, padding: "6px 8px",
  },
  bar:       { flex: 1, borderRadius: "3px 3px 0 0", background: "#0052CC", minWidth: 4 },
  chartLabel:{ color: T.muted, fontSize: 10, textAlign: "center" },
  tableRows: { display: "flex", flexDirection: "column", gap: 4 },
  tableRow:  {
    display: "flex", alignItems: "center", gap: 8,
    padding: "5px 8px", background: T.bg, borderRadius: 5,
  },
  rowDot:    { width: 6, height: 6, borderRadius: "50%", background: "#0B7A4A", flexShrink: 0 },
  rowName:   { flex: 1, fontSize: 11, color: T.text, fontFamily: "'Courier New', monospace" },
  rowStatus: { fontSize: 10, color: "#0B7A4A", fontWeight: 600 },
};
