/**
 * leaderboard.js — session-based real-time scoring via Firebase Realtime Database
 *
 * HOW SESSIONS WORK:
 *  1. Facilitator opens the game → clicks "Create Session" → gets a 6-char code (e.g. DELTA7)
 *  2. Facilitator writes/projects that code for all teams to see
 *  3. Each team opens the game → enters the session code + their team name → plays
 *  4. Scores are saved under /sessions/DELTA7/teams/TeamName (PUT = overwrites, no duplicates)
 *  5. All teams in the same session see the live leaderboard updating every 3s
 *
 * SETUP: Add  VITE_FIREBASE_URL=https://your-project-default-rtdb.firebaseio.com  to Vercel env vars
 */

const BASE = import.meta.env.VITE_FIREBASE_URL ?? null;

/** Generate a random 6-char session code */
export function generateSessionCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no confusable chars (0/O, 1/I)
  return Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
}

/** Create a session in Firebase (facilitator only) */
export async function createSession(code) {
  if (!BASE) return false;
  try {
    await fetch(`${BASE}/sessions/${code}.json`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ created: Date.now(), active: true }),
    });
    return true;
  } catch { return false; }
}

/** Check if a session code exists */
export async function sessionExists(code) {
  if (!BASE) return true; // offline mode — always allow
  try {
    const res  = await fetch(`${BASE}/sessions/${code}.json`);
    const data = await res.json();
    return data !== null;
  } catch { return false; }
}

/**
 * Submit a team's final score to a session.
 * Using PUT with teamName as key means re-submitting overwrites — no duplicates.
 */
export async function submitScore({ sessionCode, teamName, score, accuracyPts, timePts, errors, timeLeft }) {
  if (!BASE) return false;
  const key = teamName.trim().toLowerCase().replace(/\s+/g, "_").replace(/[^a-z0-9_]/g, "");
  try {
    await fetch(`${BASE}/sessions/${sessionCode}/teams/${key}.json`, {
      method:  "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        teamName,
        score,
        accuracyPts,
        timePts,
        errors,
        timeLeft,
        submittedAt: Date.now(),
      }),
    });
    return true;
  } catch { return false; }
}

/** Fetch all teams in a session, sorted by score descending */
export async function fetchSessionScores(sessionCode) {
  if (!BASE || !sessionCode) return null;
  try {
    const res  = await fetch(`${BASE}/sessions/${sessionCode}/teams.json`);
    const data = await res.json();
    if (!data || typeof data !== "object") return [];
    return Object.values(data)
      .filter(Boolean)
      .sort((a, b) => b.score - a.score);
  } catch { return null; }
}

export const isConnected = () => Boolean(BASE);
