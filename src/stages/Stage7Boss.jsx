import { useState, useEffect, useRef, useCallback } from "react";
import { useGame } from "../context/GameContext";
import { submitScore, fetchSessionScores, isConnected } from "../lib/leaderboard";

// ── Theme ─────────────────────────────────────────────────────────────────────
const T = {
  white:"#FFFFFF", bg:"#F7F8FA", border:"#E1E4E8",
  text:"#1A2332",  sub:"#5E6C84", muted:"#97A0AF",
  green:"#0B7A4A", greenBg:"#ECFDF5", greenBd:"#86EFAC",
  red:"#E4410A",   redBg:"#FEF2F2",   redBd:"#F4A4B0",
  blue:"#0052CC",  blueBg:"#EFF6FF",  blueBd:"#BFDBFE",
  gold:"#B45309",  goldBg:"#FFFBEB",  goldBd:"#FDE68A",
  body:"'Segoe UI', system-ui, -apple-system, sans-serif",
  mono:"'Courier New', monospace",
};

// ── Icons ─────────────────────────────────────────────────────────────────────
const Icon = ({ d, size=16 }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" style={{ flexShrink:0 }}>
    <path d={d} stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
  </svg>
);
const HomeIcon   = () => <Icon d="M2 6.5L8 2l6 4.5V14H10v-4H6v4H2z" />;
const TableIcon  = () => <Icon d="M2 3h12v10H2zm0 4h12M6 3v10" />;
const CheckIcon  = () => <Icon d="M3 8l3 3 7-7" />;
const ListIcon   = () => <Icon d="M2 8h2l2-4 2 8 2-5 2 3h2" />;
const PipeIcon   = () => <Icon d="M3 8l3 3 7-7" />;
const SettingsIcon=() => <Icon d="M8 5.5a2.5 2.5 0 100 5 2.5 2.5 0 000-5zM8 2v1.5M8 12.5V14M2 8h1.5M12.5 8H14" />;
const ArrowRightIcon=()=><Icon d="M3 8h10M9 4l4 4-4 4" />;
const UserCircleIcon=()=><Icon d="M8 6.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5zM2 14c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5" size={20}/>;
const DeltaTriIcon=()=>(
  <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
    <path d="M6.5 1.5L12 11H1L6.5 1.5Z" fill="currentColor"/>
  </svg>
);
const TrophyIcon=({ size=20 })=>(
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={{ display:"inline", verticalAlign:"middle" }}>
    <path d="M6 3h12v8a6 6 0 01-12 0V3z" stroke="currentColor" strokeWidth="1.5" fill="none"/>
    <path d="M6 5H3a2 2 0 002 2h1M18 5h3a2 2 0 01-2 2h-1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
    <path d="M12 17v3M8 20h8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
  </svg>
);
const WarnIcon=()=>(
  <svg width="13" height="13" viewBox="0 0 13 13" fill="none" style={{ display:"inline", verticalAlign:"middle" }}>
    <path d="M6.5 1.5L12 11H1L6.5 1.5Z" stroke="currentColor" strokeWidth="1.2" fill="none" strokeLinejoin="round"/>
    <path d="M6.5 5.5v3" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
    <circle cx="6.5" cy="9.5" r="0.6" fill="currentColor"/>
  </svg>
);
const SuccessCircle=()=>(
  <svg width="64" height="64" viewBox="0 0 64 64" fill="none">
    <circle cx="32" cy="32" r="32" fill="#ECFDF5"/>
    <circle cx="32" cy="32" r="22" fill="#D1FAE5"/>
    <path d="M20 32l8 8 16-16" stroke="#0B7A4A" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

function rankSuffix(n) {
  if (n===1) return "st"; if (n===2) return "nd"; if (n===3) return "rd"; return "th";
}

// ── Sidebar ───────────────────────────────────────────────────────────────────
const SIDEBAR_ITEMS = [
  { label:"Boss Final",  Icon:HomeIcon    },
  { label:"Analytics",   Icon:TableIcon   },
  { label:"Leaderboard", Icon:ListIcon    },
  { label:"Query Log",   Icon:TableIcon   },
  { label:"Pipeline",    Icon:PipeIcon    },
  { label:"Settings",    Icon:SettingsIcon},
];

// ── Rival teams (simulated — each team's score is based on speed + randomness) ─
// NOTE: In a real multi-team deployment you'd POST finalScore to a shared
// backend (Firebase / Supabase) and read back all teams' scores here.
// For now, rivals are AI-simulated so any team can play independently.
const RIVAL_TEAMS = [
  { id:"team-alpha", name:"Team Parquet",  color:"#2563EB", speed:0.85 },
  { id:"team-beta",  name:"Data Swamp",    color:"#D97706", speed:0.55 },
  { id:"team-gamma", name:"Delta Force",   color:"#7C3AED", speed:0.72 },
  { id:"team-delta", name:"Lake Breakers", color:"#DC2626", speed:0.40 },
];
const MY_TEAM_KEY = "__your_team__";

const QUERY = `SELECT loyalty_tier,
       COUNT(*)    AS total_orders,
       SUM(amount) AS revenue,
       AVG(amount) AS avg_order
FROM   orders_delta
WHERE  status = 'fulfilled'
GROUP  BY loyalty_tier
ORDER  BY revenue DESC`;

// ── Component ─────────────────────────────────────────────────────────────────
export default function Stage7Boss() {
  const { stageScores, timeLeft, computeFinalScore, formatTime, teamName, sessionCode } = useGame();

  const [doneStep,      setDoneStep]      = useState(null);
  const [cardFlipped,   setCardFlipped]   = useState(false);
  const [hoveredSide,   setHoveredSide]   = useState(null);
  const [phase,         setPhase]         = useState("intro"); // intro | running | done | results
  const [myProgress,    setMyProgress]    = useState(0);
  const [rivalProgress, setRivalProgress] = useState(
    RIVAL_TEAMS.reduce((acc,t) => ({ ...acc, [t.id]:0 }), {})
  );
  const [issues,        setIssues]        = useState([]);
  const [results,       setResults]       = useState(null);
  const [finalScore,    setFinalScore]    = useState(0);
  const [rank,          setRank]          = useState(null);
  const [copied,        setCopied]        = useState(false);
  const [liveScores,    setLiveScores]    = useState(null); // null = loading, [] = no data
  const [backendOn,     setBackendOn]     = useState(isConnected());

  const myProgressRef    = useRef(0);
  const intervalRef      = useRef(null);
  const rivalIntervalRef = useRef(null);
  const displayName      = teamName || "Your team";

  const computeMySpeed = () => {
    const errors = Object.values(stageScores).reduce((s,v) => s+(v?.errors||0), 0);
    return Math.max(0.15, 1.0 - errors * 0.15);
  };
  const computeIssues = () => {
    const list = [];
    if (stageScores[3]?.errors > 0) list.push({ at:30, msg:"Schema inconsistency — missing columns detected",      severity:"error"   });
    if (stageScores[2]?.errors > 0) list.push({ at:50, msg:"Dirty data — results may be incorrect",                severity:"warning" });
    if (stageScores[4]?.errors > 0) list.push({ at:70, msg:"Partial transaction — duplicates in fulfilled_orders", severity:"error"   });
    if (stageScores[6]?.errors > 0) list.push({ at:85, msg:"Aggressive vacuum — missing Parquet files",            severity:"error"   });
    return list;
  };

  const totalErrors  = Object.values(stageScores).reduce((s,v) => s+(v?.errors||0), 0);
  const dataAccuracy = Math.max(0, 60 - totalErrors * 5); // out of 60 (accuracy portion)
  const mySpeed      = computeMySpeed();

  const startQuery = () => {
    setPhase("running");
    const speed  = computeMySpeed();
    const issueList = computeIssues();
    let shownIssues = [];

    intervalRef.current = setInterval(() => {
      myProgressRef.current = Math.min(100, myProgressRef.current + speed * 0.8);
      const p = myProgressRef.current;
      issueList.forEach(issue => {
        if (p >= issue.at && !shownIssues.includes(issue.at)) {
          shownIssues.push(issue.at);
          setIssues(prev => [...prev, issue]);
          if (issue.severity === "error") myProgressRef.current = Math.max(0, myProgressRef.current - 8);
        }
      });
      setMyProgress(Math.round(p));
      if (p >= 100) { clearInterval(intervalRef.current); finishQuery(speed); }
    }, 80);

    rivalIntervalRef.current = setInterval(() => {
      setRivalProgress(prev => {
        const updated = { ...prev };
        let allDone = true;
        RIVAL_TEAMS.forEach(t => {
          if (updated[t.id] < 100) { updated[t.id] = Math.min(100, updated[t.id] + t.speed * 0.8); allDone = false; }
        });
        if (allDone) clearInterval(rivalIntervalRef.current);
        return updated;
      });
    }, 80);
  };

  const finishQuery = async (speed) => {
    clearInterval(rivalIntervalRef.current);

    // Compute everything locally first (don't rely on state)
    const totalErr  = Object.values(stageScores).reduce((s,v) => s+(v?.errors||0), 0);
    const accScore  = Math.max(0, 60 - totalErr * 5);
    const timeScore = Math.round((timeLeft / 600) * 40);
    const score     = Math.min(100, accScore + timeScore);

    setFinalScore(score);

    // Submit to session-scoped Firebase (PUT = overwrites same team, no duplicates)
    if (isConnected() && sessionCode) {
      submitScore({ sessionCode, teamName: displayName, score, accuracyPts: accScore, timePts: timeScore, errors: totalErr, timeLeft });
    }

    // Simulated rivals for fallback leaderboard (only shown if no Firebase)
    const localTeams = [
      { name:displayName, key:MY_TEAM_KEY, score },
      ...RIVAL_TEAMS.map(t => ({ name:t.name, key:t.id, score:Math.round(t.speed*60 + Math.random()*20) })),
    ].sort((a,b) => b.score - a.score);
    const myRank = localTeams.findIndex(t => t.key === MY_TEAM_KEY) + 1;
    setRank(myRank);
    setResults(localTeams);
    setCardFlipped(false);
    setDoneStep("card");
  };

  const handleShowResults = () => {
    setDoneStep(null);
    setPhase("results");
    // Start polling live scores if backend is on
    if (isConnected()) pollScores();
  };

  const pollScores = useCallback(async () => {
    const data = await fetchSessionScores(sessionCode);
    if (data) {
      setLiveScores(data);
      const myIdx = data.findIndex(t => t.teamName === displayName);
      if (myIdx !== -1) setRank(myIdx + 1);
    }
  }, [displayName, sessionCode]);

  const handleCopyScore = () => {
    const code = `${displayName} | Score: ${finalScore} pts | Accuracy: ${dataAccuracy}% | Time: ${formatTime(timeLeft)}`;
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  useEffect(() => () => {
    clearInterval(intervalRef.current);
    clearInterval(rivalIntervalRef.current);
  }, []);

  // Poll live scores every 5s while on results page
  useEffect(() => {
    if (phase !== "results" || !isConnected()) return;
    const id = setInterval(pollScores, 5000);
    return () => clearInterval(id);
  }, [phase, pollScores]);

  // ── Score code for facilitator comparison ──────────────────────────────────
  const scoreCode = `${displayName.toUpperCase().replace(/\s/g,"-")}-${finalScore}pts`;

  return (
    <div style={S.wrapper}>
      <div style={S.layout}>

        {/* ── SIDEBAR ── */}
        <aside style={S.sidebar}>
          <div style={S.sideLogoWrap}>
            <div style={S.sideLogoBox}><img src="/acmecorp-logo.png" alt="ISIbricks" style={S.sideLogoImg} /></div>
            <div>
              <div style={S.sideLogoName}>ISIbricks</div>
              <div style={S.sideLogoSub}>Data Portal</div>
            </div>
          </div>
          <div style={S.sideDivider} />
          <div style={S.sideSection}>Navigation</div>
          <nav style={S.sideNav}>
            {SIDEBAR_ITEMS.map(item => {
              const isActive = item.label === "Boss Final";
              const isHov = hoveredSide === item.label && !isActive;
              return (
                <div key={item.label}
                  style={{ ...S.sideItem, ...(isActive ? S.sideItemActive : {}), ...(isHov ? S.sideItemHover : {}) }}
                  onMouseEnter={() => setHoveredSide(item.label)}
                  onMouseLeave={() => setHoveredSide(null)}
                >
                  <item.Icon /><span style={{ letterSpacing:"-0.01em" }}>{item.label}</span>
                </div>
              );
            })}
          </nav>
          <div style={{ flex:1 }} />
          <div style={S.sideDivider} />
          <div style={S.sideBottom}>
            <div style={S.sideUser}>
              <div style={S.sideAvatar}>P7</div>
              <div>
                <div style={S.sideUserName}>Player 7</div>
                <div style={S.sideUserRole}>Boss Challenger</div>
              </div>
            </div>
            <div style={S.sideVerTag}>v7.0</div>
          </div>
        </aside>

        {/* ── MAIN ── */}
        <div style={S.main}>

          {/* ══ INTRO ══ */}
          {phase === "intro" && (
            <div style={S.centeredView}>
              <div style={S.badge}>BOSS FINAL — ANALYTICS RACE</div>

              <div style={S.bossHeader}>
                <div style={S.bossIconWrap}><TrophyIcon size={32} /></div>
                <div>
                  <h2 style={S.title}>All teams run the same query simultaneously</h2>
                  <p style={S.sub}>Your pipeline quality determines your speed. Past mistakes slow you down.</p>
                </div>
              </div>

              {/* Stage summary */}
              <div style={S.summaryGrid}>
                {[1,2,3,4,5,6].map(n => {
                  const sc = stageScores[n]; const errors = sc?.errors || 0;
                  return (
                    <div key={n} style={{ ...S.summaryCard,
                      borderColor: errors===0 ? T.greenBd : errors===1 ? T.goldBd : T.redBd,
                      background:  errors===0 ? T.greenBg : errors===1 ? T.goldBg : T.redBg,
                    }}>
                      <div style={S.summaryNum}>Step {n}</div>
                      <div style={{ fontSize:16, fontWeight:700, fontFamily:T.mono,
                        color: errors===0 ? T.green : errors===1 ? T.gold : "#DC2626",
                        display:"flex", alignItems:"center", justifyContent:"center", gap:4 }}>
                        {errors===0 ? <><CheckIcon /> OK</> : `${errors} err`}
                      </div>
                      <div style={S.summaryImpact}>
                        {errors===0 ? "perfect" : `−${errors*15}% speed`}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Pre-launch stats */}
              <div style={S.preStats}>
                {[
                  { label:"Data accuracy",    val:`${dataAccuracy}%`,            color: dataAccuracy>70 ? T.green : "#DC2626" },
                  { label:"Time remaining",   val:formatTime(timeLeft),           color: T.blue },
                  { label:"Query speed est.", val:`${Math.round(mySpeed*100)}%`,  color: mySpeed>0.7 ? T.green : "#D97706" },
                ].map(st => (
                  <div key={st.label} style={S.preStat}>
                    <div style={S.preStatLabel}>{st.label}</div>
                    <div style={{ ...S.preStatVal, color:st.color }}>{st.val}</div>
                  </div>
                ))}
              </div>

              <button onClick={startQuery} style={S.launchBtn}>
                Run Query →
              </button>
            </div>
          )}

          {/* ══ RUNNING ══ */}
          {(phase === "running" || phase === "done") && (
            <div style={S.centeredView}>
              <div style={S.badge}>
                {phase === "done" ? "BOSS FINAL — COMPLETE" : "BOSS FINAL — QUERY RUNNING"}
              </div>

              <div style={S.queryBox}>
                <pre style={S.queryCode}>{QUERY}</pre>
              </div>

              <div style={S.raceBars}>
                <div style={S.raceRow}>
                  <div style={S.raceTeamName}><span style={{ color:T.green, fontWeight:700 }}>▶ {displayName}</span></div>
                  <div style={S.raceBarWrap}>
                    <div style={{ ...S.raceBarFill, width:`${myProgress}%`,
                      background: issues.some(i=>i.severity==="error")
                        ? "linear-gradient(90deg,#16A34A,#D97706)"
                        : "linear-gradient(90deg,#16A34A,#22C55E)",
                      transition:"width 0.1s linear",
                    }} />
                  </div>
                  <div style={S.racePercent}>{myProgress}%</div>
                </div>
                {RIVAL_TEAMS.map(team => (
                  <div key={team.id} style={S.raceRow}>
                    <div style={S.raceTeamName}><span style={{ color:team.color }}>{team.name}</span></div>
                    <div style={S.raceBarWrap}>
                      <div style={{ ...S.raceBarFill, width:`${rivalProgress[team.id]||0}%`,
                        background:team.color, opacity:0.5, transition:"width 0.1s linear" }} />
                    </div>
                    <div style={{ ...S.racePercent, color:team.color }}>{Math.round(rivalProgress[team.id]||0)}%</div>
                  </div>
                ))}
              </div>

              {issues.length > 0 && (
                <div style={S.issuesList}>
                  <div style={S.issuesTitle}>Issues detected during execution</div>
                  {issues.map((issue,i) => (
                    <div key={i} style={{ ...S.issueRow,
                      background:  issue.severity==="error" ? T.redBg  : T.goldBg,
                      borderColor: issue.severity==="error" ? T.redBd  : T.goldBd,
                      color:       issue.severity==="error" ? "#DC2626": "#D97706",
                    }}><WarnIcon /> {issue.msg}</div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ══ RESULTS — rendered inside main, but no sidebar when phase=results ══ */}
          {phase === "results" && results && null /* rendered below as full-screen */}



          {/* Footer */}
          {phase !== "results" && (
            <div style={S.footer}>
              <span style={S.footerLink}>© 2024 ISIbricks Inc.</span>
              <span style={S.footerDot}>·</span>
              <span style={S.footerLink}>Legal Notice</span>
              <span style={S.footerDot}>·</span>
              <span style={S.footerLink}>Privacy Policy</span>
              <span style={{ ...S.footerLink, marginLeft:"auto", cursor:"default" }}>Build: 20240115-prod</span>
            </div>
          )}

        </div>{/* /main */}
      </div>{/* /layout */}

      {/* ══ PROFESSIONAL FULL-SCREEN RESULTS ══ */}
      {phase === "results" && (() => {
        // ONLY use real Firebase teams (have teamName field). If offline, show just current team.
        const realTeams = liveScores
          ? liveScores.filter(t => t && t.teamName)           // Firebase real teams only
          : [{ teamName: displayName, score: finalScore,
               accuracyPts: Math.max(0, 60 - totalErrors * 5),
               timePts: Math.round((timeLeft / 600) * 40) }]; // offline: just my team

        const list = realTeams.map((t, i) => ({
          ...t, isMe: t.teamName === displayName, pos: i,
        }));

        const me = list.find(t => t.isMe) ?? { teamName: displayName, score: finalScore, pos: 0 };
        const myRankNum = me.pos + 1;
        const maxScore  = list[0]?.score || 100;
        const n = list.length; // real number of teams

        // Podium: only show as many entries as we actually have
        const podiumSlots  = Math.min(n, 3);
        // Visual order: 2nd left, 1st center, 3rd right — only if ≥2 teams
        const podiumOrder  = podiumSlots === 1 ? [0]
          : podiumSlots === 2 ? [1, 0]
          : [1, 0, 2];
        const podiumH = [140, 180, 110]; // heights: silver, gold, bronze
        const podiumColors = ["#F59E0B", "#94A3B8", "#CD7F32"]; // gold, silver, bronze
        const medals = ["🥇","🥈","🥉"];

        const rankColor = ["#F59E0B","#94A3B8","#CD7F32"];

        return (
          <div style={S.fullScreen}>

            {/* ── TOP HEADER ── */}
            <div style={S.resultsHeader}>
              <div style={S.resultsHeaderLeft}>
                <img src="/acmecorp-logo.png" alt="" style={{width:26,height:26,objectFit:"contain"}}/>
                <span style={S.resultsHeaderBrand}>ISIbricks · Delta Lake Adventure</span>
              </div>
              <div style={S.resultsHeaderCenter}>
                {sessionCode && <span style={S.sessionBadge}>Session {sessionCode}</span>}
              </div>
              <div style={S.resultsHeaderRight}>
                {backendOn
                  ? <span style={S.livePill}>● Live · {list.length} team{list.length!==1?"s":""}</span>
                  : <span style={{...S.livePill,background:T.bg,color:T.muted,border:`1px solid ${T.border}`}}>Offline</span>}
              </div>
            </div>

            {/* ── YOUR RESULT BANNER ── */}
            <div style={{
              ...S.myBanner,
              background: myRankNum===1
                ? "linear-gradient(100deg,#064E3B 0%,#065F46 50%,#0B7A4A 100%)"
                : myRankNum===2
                ? "linear-gradient(100deg,#1E3A5F 0%,#1e40af 100%)"
                : "linear-gradient(100deg,#1E293B 0%,#334155 100%)",
            }}>
              {/* Delta watermark */}
              <svg width="180" height="180" viewBox="0 0 13 13" fill="none"
                style={{position:"absolute",right:220,top:"50%",transform:"translateY(-50%)",opacity:0.06,pointerEvents:"none"}}>
                <path d="M6.5 1L12.5 11.5H.5L6.5 1Z" fill="white"/>
              </svg>
              <div style={S.myBannerLeft}>
                <div style={{fontSize:52,lineHeight:1}}>
                  {myRankNum===1?"🏆":myRankNum===2?"🥈":myRankNum===3?"🥉":`#${myRankNum}`}
                </div>
                <div style={{display:"flex",flexDirection:"column",gap:6}}>
                  <div style={S.myBannerName}>{displayName}</div>
                  <div style={S.myBannerMsg}>
                    {myRankNum===1 && "Perfect pipeline — exactly how Delta Lake is meant to work"}
                    {myRankNum===2 && "So close — one cleaner pipeline and you'd have won"}
                    {myRankNum===3 && "Top 3 — solid pipeline, a few errors cost you speed"}
                    {myRankNum>=4  && "Every pipeline error compounds — clean data matters"}
                  </div>
                </div>
              </div>
              <div style={S.myBannerScore}>
                <div style={S.myBannerScoreNum}>{me.score ?? finalScore}</div>
                <div style={S.myBannerScoreLbl}>/ 100 pts</div>
              </div>
            </div>

            {/* ── BODY ── */}
            <div style={S.resultsBody}>

              {/* ── PODIUM — adapts to actual number of teams ── */}
              <div style={S.podiumWrap}>
                <div style={S.podiumTitle}>
                  {n === 1 ? "Your Result" : `Top ${Math.min(n, 3)}`}
                </div>

                <div style={{...S.podiumStage, justifyContent: n===1?"center":n===2?"center":"center"}}>
                  {podiumOrder.map(pos => {
                    const team = list[pos];
                    if (!team) return null;
                    const isFirst  = pos === 0;
                    const isSecond = pos === 1;
                    const height   = isFirst ? 170 : isSecond ? 130 : 100;
                    const color    = isFirst ? "#F59E0B" : isSecond ? "#94A3B8" : "#CD7F32";
                    const bg       = isFirst ? "#FFFBEB" : isSecond ? "#F8FAFC" : "#FDF4EE";
                    return (
                      <div key={team.teamName} style={{display:"flex",flexDirection:"column",alignItems:"center",gap:10,minWidth:100}}>
                        {/* Avatar circle */}
                        <div style={{
                          width:56, height:56, borderRadius:"50%",
                          background:`linear-gradient(135deg,${color},${color}bb)`,
                          display:"flex",alignItems:"center",justifyContent:"center",
                          fontSize:26, boxShadow:`0 6px 20px ${color}44`,
                          border:`3px solid ${color}`,
                        }}>{medals[pos]}</div>
                        {/* Name */}
                        <div style={{fontSize:13,fontWeight:700,color:T.text,textAlign:"center",maxWidth:100,wordBreak:"break-word",lineHeight:1.3}}>
                          {team.teamName}
                          {team.isMe && <div style={{...S.youBadge,display:"inline-block",marginLeft:4}}>YOU</div>}
                        </div>
                        {/* Score */}
                        <div style={{fontSize:16,fontWeight:900,color:color,fontFamily:T.mono}}>
                          {team.score} pts
                        </div>
                        {/* Block */}
                        <div style={{
                          width:96, height,
                          background:bg,
                          border:`2px solid ${color}44`,
                          borderRadius:"10px 10px 0 0",
                          display:"flex",alignItems:"center",justifyContent:"center",
                          fontSize:32,fontWeight:900,color,
                        }}>{pos+1}</div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* ── RANKINGS TABLE ── */}
              <div style={S.rankTable}>
                <div style={S.rankTableTitle}>
                  Rankings
                  {backendOn && <span style={{fontSize:11,fontWeight:400,color:T.muted,marginLeft:8,fontFamily:T.mono}}>updates every 3s</span>}
                </div>

                {/* Header */}
                <div style={S.rankTableHead}>
                  <span style={{width:52,textAlign:"center"}}>#</span>
                  <span style={{flex:1}}>Team</span>
                  <span style={{width:100,textAlign:"right"}}>Accuracy</span>
                  <span style={{width:80, textAlign:"right"}}>Time</span>
                  <span style={{width:80, textAlign:"right"}}>Score</span>
                </div>

                {/* Rows — exactly as many as real teams */}
                {list.map((team, i) => {
                  const pct = Math.round((team.score / maxScore) * 100);
                  return (
                    <div key={team.teamName} style={{
                      ...S.rankRow,
                      background:  team.isMe ? "#EFF6FF" : i%2===0 ? T.white : "#FAFBFC",
                      borderLeft:  `4px solid ${team.isMe ? T.blue : "transparent"}`,
                    }}>
                      {/* Rank */}
                      <div style={{width:52,textAlign:"center",flexShrink:0}}>
                        {i<3
                          ? <span style={{fontSize:20}}>{medals[i]}</span>
                          : <span style={{fontSize:14,fontWeight:700,color:T.muted,fontFamily:T.mono}}>{i+1}</span>}
                      </div>

                      {/* Name + bar */}
                      <div style={{flex:1,display:"flex",flexDirection:"column",gap:5}}>
                        <div style={{display:"flex",alignItems:"center",gap:8}}>
                          <span style={{fontSize:14,fontWeight:team.isMe?700:500,color:team.isMe?T.blue:T.text}}>
                            {team.teamName}
                          </span>
                          {team.isMe && <span style={S.youBadge}>YOU</span>}
                        </div>
                        <div style={{height:5,background:"#E8EBF0",borderRadius:3,overflow:"hidden",maxWidth:260}}>
                          <div style={{
                            height:"100%",width:`${pct}%`,borderRadius:3,
                            background:team.isMe ? T.blue : i===0?"#F59E0B":i===1?"#94A3B8":i===2?"#CD7F32":"#CBD5E1",
                            transition:"width 1.2s cubic-bezier(0.4,0,0.2,1)"
                          }}/>
                        </div>
                      </div>

                      {/* Accuracy */}
                      <div style={{width:100,textAlign:"right"}}>
                        {team.accuracyPts != null
                          ? <><span style={{fontSize:15,fontWeight:700,fontFamily:T.mono,color:T.text}}>{team.accuracyPts}</span><span style={{fontSize:11,color:T.muted}}> pts</span></>
                          : <span style={{color:T.muted,fontFamily:T.mono,fontSize:13}}>—</span>}
                      </div>

                      {/* Time */}
                      <div style={{width:80,textAlign:"right"}}>
                        {team.timePts != null
                          ? <><span style={{fontSize:15,fontWeight:700,fontFamily:T.mono,color:T.text}}>{team.timePts}</span><span style={{fontSize:11,color:T.muted}}> pts</span></>
                          : <span style={{color:T.muted,fontFamily:T.mono,fontSize:13}}>—</span>}
                      </div>

                      {/* Total */}
                      <div style={{width:80,textAlign:"right"}}>
                        <span style={{fontSize:20,fontWeight:900,fontFamily:T.mono,color:team.isMe?T.blue:i===0?"#F59E0B":T.text}}>
                          {team.score}
                        </span>
                      </div>
                    </div>
                  );
                })}

                {/* Footer note */}
                <div style={{padding:"10px 20px",fontSize:11,color:T.muted,fontFamily:T.mono,borderTop:`1px solid ${T.border}`,background:"#FAFBFC"}}>
                  Score = accuracy pts (max 60) + time pts (max 40) · total max 100
                </div>
              </div>
            </div>

            <div style={S.rfooter}>© 2024 ISIbricks Inc. · Delta Lake Adventure</div>
          </div>
        );
      })()}

      {/* ── Flip card ── */}
      {doneStep === "card" && (
        <div style={S.overlay2}>
          <div style={S.flipWrap}>
            <div style={S.flipStageLabel}>Stage 7 · Boss Final</div>
            <div style={S.flipTitle}><SuccessCircle /><span>Pipeline Complete</span></div>
            <div style={{ perspective:1000, width:"100%", marginBottom:20 }}
              onClick={() => !cardFlipped && setCardFlipped(true)}>
              <div style={{ position:"relative", width:"100%", height:196,
                transformStyle:"preserve-3d",
                transition:"transform 0.55s cubic-bezier(0.4,0,0.2,1)",
                transform: cardFlipped ? "rotateY(180deg)" : "rotateY(0deg)",
                cursor: cardFlipped ? "default" : "pointer",
              }}>
                <div style={{ ...S.flipFace, ...S.flipFront }}>
                  <div style={S.flipFrontBig}>Mission Accomplished</div>
                  <div style={S.flipFrontSub}>All 7 stages cleared · Delta pipeline built end-to-end</div>
                  <div style={S.flipFrontHint}><ArrowRightIcon />Tap to reveal your Delta Lake lesson</div>
                </div>
                <div style={{ ...S.flipFace, ...S.flipBack }}>
                  <div style={S.flipBackHeader}>
                    <div style={S.flipBackIcon}><DeltaTriIcon /></div>
                    <span style={S.flipBackTag}>Delta Lake Concept</span>
                  </div>
                  <div style={S.flipBackTitle}>Delta Lake</div>
                  <div style={S.flipBackCode}>ACID + Versioning + Performance</div>
                  <p style={S.flipBackText}>
                    Delta Lake brings reliability to data lakes: <em style={{ color:"#fff" }}>ACID transactions</em>,
                    versioned history, schema enforcement, and fast reads via statistics —
                    all on open Parquet files. You've just simulated a complete Delta pipeline end-to-end.
                  </p>
                </div>
              </div>
            </div>
            {cardFlipped && (
              <button onClick={handleShowResults} style={S.flipContinueBtn}>
                See Final Results <ArrowRightIcon />
              </button>
            )}
          </div>
        </div>
      )}

      <style>{`
        @keyframes popIn   { from{opacity:0;transform:scale(0.94) translateY(10px)} to{opacity:1;transform:scale(1) translateY(0)} }
        @keyframes slideUp { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:translateY(0)} }
        @keyframes fadeIn  { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
        @keyframes shimmer { 0%{background-position:-200% 0} 100%{background-position:200% 0} }
      `}</style>
    </div>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────
const S = {
  wrapper:  { height:"calc(100vh - 52px)", background:T.bg, fontFamily:T.body, position:"relative", display:"flex", flexDirection:"column", overflow:"hidden" },
  layout:   { display:"flex", flex:1, overflow:"hidden" },

  // Sidebar
  sidebar:      { width:220, flexShrink:0, background:"#E4410A", display:"flex", flexDirection:"column", overflow:"hidden", boxShadow:"2px 0 12px rgba(228,65,10,0.25)" },
  sideLogoWrap: { display:"flex", alignItems:"center", gap:11, padding:"16px 18px", flexShrink:0 },
  sideLogoBox:  { width:36, height:36, borderRadius:8, background:"#fff", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0, boxShadow:"0 1px 4px rgba(0,0,0,0.15)" },
  sideLogoImg:  { width:30, height:30, objectFit:"contain" },
  sideLogoName: { color:"#fff", fontWeight:700, fontSize:16, letterSpacing:"-0.025em", lineHeight:1.2 },
  sideLogoSub:  { color:"rgba(255,255,255,0.65)", fontSize:10, fontFamily:T.mono, marginTop:2 },
  sideDivider:  { height:1, background:"rgba(255,255,255,0.18)", flexShrink:0 },
  sideSection:  { padding:"14px 18px 6px", fontSize:10, fontWeight:700, color:"rgba(255,255,255,0.55)", textTransform:"uppercase", letterSpacing:"0.09em", flexShrink:0 },
  sideNav:      { display:"flex", flexDirection:"column", gap:2, padding:"0 8px", overflowY:"auto" },
  sideItem:     { display:"flex", alignItems:"center", gap:10, padding:"9px 12px", borderRadius:7, cursor:"pointer", color:"rgba(255,255,255,0.80)", fontSize:13.5, transition:"background 0.14s", userSelect:"none" },
  sideItemHover:{ background:"rgba(255,255,255,0.12)", color:"#fff" },
  sideItemActive:{ background:"#fff", color:"#E4410A", fontWeight:700 },
  sideBottom:   { padding:"12px 16px", display:"flex", alignItems:"center", justifyContent:"space-between", gap:8, flexShrink:0 },
  sideUser:     { display:"flex", alignItems:"center", gap:9 },
  sideAvatar:   { width:30, height:30, borderRadius:"50%", background:"rgba(255,255,255,0.22)", color:"#fff", border:"1.5px solid rgba(255,255,255,0.45)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:10, fontWeight:700, flexShrink:0 },
  sideUserName: { color:"#fff", fontSize:12.5, fontWeight:600, whiteSpace:"nowrap" },
  sideUserRole: { color:"rgba(255,255,255,0.60)", fontSize:10.5, marginTop:1 },
  sideVerTag:   { color:"rgba(255,255,255,0.75)", fontSize:10.5, fontFamily:T.mono, cursor:"default", padding:"3px 8px", borderRadius:5, border:"1px solid rgba(255,255,255,0.30)", background:"rgba(255,255,255,0.10)", flexShrink:0 },

  // Main
  main:        { flex:1, minWidth:0, display:"flex", flexDirection:"column", overflowY:"auto" },
  centeredView:{ padding:"24px 32px", display:"flex", flexDirection:"column", gap:20, maxWidth:780, width:"100%", margin:"0 auto" },

  // Shared
  badge:      { display:"inline-block", background:"#EEF2FF", color:"#4338CA", border:"1px solid #C7D2FE", borderRadius:4, padding:"3px 10px", fontSize:11, fontWeight:700, letterSpacing:"0.1em", fontFamily:T.mono, alignSelf:"flex-start" },
  title:      { color:T.text, fontSize:20, fontWeight:800, letterSpacing:"-0.02em", margin:"4px 0 0" },
  sub:        { color:T.sub, fontSize:13, lineHeight:1.6, maxWidth:520, margin:0 },

  // Intro
  bossHeader:  { display:"flex", gap:16, alignItems:"flex-start" },
  bossIconWrap:{ width:52, height:52, borderRadius:12, background:"#EEF2FF", border:"1px solid #C7D2FE", display:"flex", alignItems:"center", justifyContent:"center", color:"#4338CA", flexShrink:0 },
  summaryGrid: { display:"grid", gridTemplateColumns:"repeat(6,1fr)", gap:8 },
  summaryCard: { border:"1px solid", borderRadius:8, padding:"12px 8px", textAlign:"center" },
  summaryNum:  { color:T.muted, fontSize:10, fontFamily:T.mono, marginBottom:4, textTransform:"uppercase" },
  summaryImpact:{ color:T.muted, fontSize:10, fontFamily:T.mono, marginTop:4 },
  preStats:    { display:"flex", gap:0, background:T.white, border:`1px solid ${T.border}`, borderRadius:10, overflow:"hidden" },
  preStat:     { flex:1, display:"flex", flexDirection:"column", gap:4, textAlign:"center", padding:"16px 12px", borderRight:`1px solid ${T.border}` },
  preStatLabel:{ color:T.muted, fontSize:10, fontFamily:T.mono, textTransform:"uppercase", letterSpacing:"0.06em" },
  preStatVal:  { fontSize:24, fontWeight:800, fontFamily:T.mono },
  launchBtn:   { padding:"12px 22px", borderRadius:8, border:"none", fontSize:14, fontWeight:700, cursor:"pointer", fontFamily:T.body, background:T.blue, color:"#fff", boxShadow:"0 2px 8px rgba(0,82,204,0.22)", display:"flex", alignItems:"center", gap:8, alignSelf:"flex-start" },

  // Running
  queryBox:    { background:T.white, border:`1px solid ${T.border}`, borderRadius:8, padding:"12px 16px", overflow:"auto" },
  queryCode:   { color:T.blue, fontSize:12, fontFamily:T.mono, margin:0, lineHeight:1.6 },
  raceBars:    { display:"flex", flexDirection:"column", gap:10, background:T.white, border:`1px solid ${T.border}`, borderRadius:12, padding:20 },
  raceRow:     { display:"flex", alignItems:"center", gap:12 },
  raceTeamName:{ minWidth:150, fontSize:12, fontFamily:T.mono },
  raceBarWrap: { flex:1, height:18, background:"#E8EBF0", borderRadius:9, overflow:"hidden" },
  raceBarFill: { height:"100%", borderRadius:9, minWidth:4 },
  racePercent: { minWidth:40, textAlign:"right", color:T.muted, fontSize:12, fontFamily:T.mono },
  issuesList:  { display:"flex", flexDirection:"column", gap:6 },
  issuesTitle: { color:T.muted, fontSize:10, fontFamily:T.mono, textTransform:"uppercase", letterSpacing:"0.05em", marginBottom:4 },
  issueRow:    { padding:"8px 12px", borderRadius:6, border:"1px solid", fontSize:12, fontFamily:T.mono, display:"flex", alignItems:"center", gap:8 },

  // ── PROFESSIONAL FULL-SCREEN RESULTS ──────────────────────────
  fullScreen:    { position:"fixed", inset:0, zIndex:700, display:"flex", flexDirection:"column", background:"#F0F4F8", overflowY:"auto", animation:"fadeIn 0.4s ease-out" },

  // Header
  resultsHeader:      { display:"flex", alignItems:"center", padding:"13px 32px", background:T.white, borderBottom:`1px solid ${T.border}`, gap:16, flexShrink:0, boxShadow:"0 1px 4px rgba(0,0,0,0.06)" },
  resultsHeaderLeft:  { display:"flex", alignItems:"center", gap:10, flex:1 },
  resultsHeaderBrand: { fontSize:13, fontWeight:600, color:T.sub },
  resultsHeaderCenter:{ flex:1, display:"flex", justifyContent:"center" },
  resultsHeaderRight: { flex:1, display:"flex", justifyContent:"flex-end" },
  sessionBadge: { background:"#EEF2FF", color:"#4338CA", border:"1px solid #C7D2FE", borderRadius:20, padding:"4px 16px", fontSize:11, fontWeight:700, fontFamily:T.mono, letterSpacing:"0.12em" },
  livePill:     { background:T.greenBg, color:T.green, border:`1px solid ${T.greenBd}`, borderRadius:20, padding:"4px 14px", fontSize:11, fontWeight:700, fontFamily:T.mono },

  // My result banner
  myBanner:        { display:"flex", alignItems:"center", justifyContent:"space-between", padding:"28px 40px", flexShrink:0, position:"relative", overflow:"hidden" },
  myBannerLeft:    { display:"flex", alignItems:"center", gap:24, zIndex:1 },
  myBannerName:    { fontSize:28, fontWeight:900, color:"#fff", letterSpacing:"-0.03em", lineHeight:1.1 },
  myBannerMsg:     { fontSize:13, color:"rgba(255,255,255,0.6)", lineHeight:1.5 },
  myBannerScore:   { textAlign:"right", zIndex:1 },
  myBannerScoreNum:{ fontSize:64, fontWeight:900, color:"#fff", fontFamily:T.mono, letterSpacing:"-0.04em", lineHeight:1 },
  myBannerScoreLbl:{ fontSize:13, color:"rgba(255,255,255,0.4)", fontFamily:T.mono },

  // Body — two-column: podium left, table right
  resultsBody: { display:"grid", gridTemplateColumns:"300px 1fr", gap:20, padding:"20px 28px", flex:1, alignItems:"start" },

  // Podium card
  podiumWrap:  { background:T.white, borderRadius:16, padding:"20px 16px 0", display:"flex", flexDirection:"column", gap:14, boxShadow:"0 2px 12px rgba(0,0,0,0.07)", border:`1px solid ${T.border}`, overflow:"hidden" },
  podiumTitle: { fontSize:10, fontWeight:700, color:T.muted, textTransform:"uppercase", letterSpacing:"0.12em", fontFamily:T.mono },
  podiumStage: { display:"flex", alignItems:"flex-end", justifyContent:"center", gap:12 },

  // Rankings table
  rankTable:     { background:T.white, borderRadius:16, overflow:"hidden", display:"flex", flexDirection:"column", boxShadow:"0 2px 12px rgba(0,0,0,0.07)", border:`1px solid ${T.border}` },
  rankTableTitle:{ padding:"16px 24px", fontSize:17, fontWeight:800, color:T.text, borderBottom:`1px solid ${T.border}`, display:"flex", alignItems:"center", letterSpacing:"-0.01em" },
  rankTableHead: { display:"flex", alignItems:"center", padding:"9px 20px", background:"#F8FAFC", borderBottom:`1px solid ${T.border}`, fontSize:10, fontWeight:700, color:T.muted, textTransform:"uppercase", letterSpacing:"0.08em", fontFamily:T.mono },
  rankRow:       { display:"flex", alignItems:"center", padding:"14px 20px", borderBottom:`1px solid ${T.border}`, transition:"background 0.12s", gap:0 },

  youBadge:   { fontSize:9, fontWeight:700, background:T.blue, color:"#fff", borderRadius:4, padding:"2px 6px", letterSpacing:"0.05em" },
  rfooter:    { padding:"12px 32px", fontSize:11, color:T.muted, fontFamily:T.mono, background:T.white, borderTop:`1px solid ${T.border}`, flexShrink:0 },

  // Footer
  footer:     { display:"flex", alignItems:"center", gap:8, padding:"12px 24px 14px", borderTop:`1px solid ${T.border}`, flexShrink:0, marginTop:"auto" },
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
};
