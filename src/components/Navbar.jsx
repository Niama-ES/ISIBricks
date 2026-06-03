import { useGame } from "../context/GameContext";
import { C } from "../theme";

const STAGES = [
  { num: 1, label: "Collect" },
  { num: 2, label: "Clean" },
  { num: 3, label: "Schema" },
  { num: 4, label: "ACID" },
  { num: 5, label: "Time Travel" },
  { num: 6, label: "Vacuum" },
  { num: 7, label: "Boss Final" },
];

// SVG icons — no emoji
const CheckIcon = () => (
  <svg width="10" height="10" viewBox="0 0 10 10" fill="none" style={{ flexShrink: 0 }}>
    <path d="M1.5 5L4 7.5L8.5 2.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const WarnIcon = () => (
  <svg width="11" height="11" viewBox="0 0 11 11" fill="none" style={{ flexShrink: 0 }}>
    <path d="M5.5 1L10 9.5H1L5.5 1Z" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" fill="none"/>
    <path d="M5.5 4.5V6.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
    <circle cx="5.5" cy="8" r="0.5" fill="currentColor"/>
  </svg>
);

const ClockIcon = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" style={{ flexShrink: 0 }}>
    <circle cx="7" cy="7" r="5.5" stroke="currentColor" strokeWidth="1.3"/>
    <path d="M7 4V7L9 9" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

export default function Navbar() {
  const { currentStage, timeLeft, formatTime, isTimeCritical, penalties, teamName } = useGame();

  return (
    <nav style={styles.nav}>
      {/* Logo — Databricks-style: icon + bold single-line brand name */}
      <div style={styles.logo}>
        <img src="/acmecorp-logo.png" alt="ISIbricks" style={styles.logoImg} />
        <span style={styles.logoName}>ISIbricks</span>
      </div>

      {/* Stage progression */}
      <div style={styles.stages}>
        {STAGES.map((s) => {
          const isDone   = currentStage > s.num;
          const isActive = currentStage === s.num;
          return (
            <div key={s.num} style={{
              ...styles.chip,
              background:  isDone ? C.greenLight  : isActive ? C.blueLight  : C.surfaceSecond,
              color:       isDone ? C.green        : isActive ? C.blue       : C.textMuted,
              border:     `1px solid ${isDone ? C.greenBorder : isActive ? C.blueBorder : C.borderLight}`,
              fontWeight:  isActive ? 700 : 500,
            }}>
              {isDone && (
                <span style={{ marginRight: 3, display: "inline-flex", alignItems: "center" }}>
                  <CheckIcon />
                </span>
              )}
              {s.num}. {s.label}
            </div>
          );
        })}
      </div>

      {/* Right: penalties + team + timer */}
      <div style={styles.right}>
        {penalties > 0 && (
          <div style={styles.penaltyBadge}>
            <WarnIcon />
            {penalties} penalty{penalties > 1 ? "s" : ""}
          </div>
        )}
        <div style={styles.teamLabel}>{teamName}</div>
        <div style={{
          ...styles.timer,
          background:  isTimeCritical ? C.redLight  : C.blueLight,
          color:       isTimeCritical ? C.red       : C.blue,
          borderColor: isTimeCritical ? C.redBorder : C.blueBorder,
          animation:   isTimeCritical ? "pulse 1s ease-in-out infinite" : "none",
        }}>
          <ClockIcon />
          {formatTime(timeLeft)}
        </div>
      </div>
    </nav>
  );
}

const styles = {
  nav: {
    display: "flex", alignItems: "center", justifyContent: "space-between",
    padding: "0 20px", height: 52,
    background: "#FFFFFF", borderBottom: `1px solid ${C.borderLight}`,
    boxShadow: "0 1px 4px rgba(0,0,0,0.07)",
    position: "sticky", top: 0, zIndex: 100, gap: 16,
  },
  logo:    { display: "flex", alignItems: "center", gap: 9, flexShrink: 0 },
  logoImg: { width: 28, height: 28, objectFit: "contain", flexShrink: 0 },
  logoName:{ color: "#1B1B1B", fontWeight: 700, fontSize: 19, letterSpacing: "-0.025em",
             fontFamily: "'Segoe UI', system-ui, -apple-system, sans-serif" },
  stages:  { display: "flex", gap: 4, flex: 1, justifyContent: "center", flexWrap: "wrap" },
  chip:    {
    display: "flex", alignItems: "center",
    padding: "3px 10px", borderRadius: 20,
    fontSize: 11, whiteSpace: "nowrap", fontFamily: C.body,
  },
  right:       { display: "flex", alignItems: "center", gap: 10, flexShrink: 0 },
  penaltyBadge:{
    display: "flex", alignItems: "center", gap: 5,
    background: C.redLight, color: C.red,
    border: `1px solid ${C.redBorder}`,
    borderRadius: 5, padding: "2px 9px",
    fontSize: 11, fontWeight: 600,
  },
  teamLabel: { color: C.textMuted, fontSize: 12 },
  timer: {
    display: "flex", alignItems: "center", gap: 5,
    border: "1px solid", borderRadius: 6,
    padding: "4px 12px",
    fontFamily: C.mono, fontWeight: 700,
    fontSize: 15, minWidth: 80, textAlign: "center",
    transition: "all 0.3s",
  },
};
