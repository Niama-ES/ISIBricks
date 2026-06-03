/**
 * leaderboard.js — real-time multi-team scoring via Firebase Realtime Database
 *
 * SETUP (one-time, ~2 minutes):
 *   1. Go to https://console.firebase.google.com → Create project
 *   2. Build → Realtime Database → Create database → Start in TEST mode
 *   3. Copy the database URL (e.g. https://your-project-default-rtdb.firebaseio.com)
 *   4. Create a file  acmecorp-game/.env.local  with this line:
 *        VITE_FIREBASE_URL=https://your-project-default-rtdb.firebaseio.com
 *   5. Restart the dev server (`npm run dev`)
 *
 * Without .env.local the leaderboard falls back to simulated local scores — game works fine.
 */

const BASE = import.meta.env.VITE_FIREBASE_URL ?? null;

/** POST this team's final score. Called once when Stage 7 finishes. */
export async function submitScore({ teamName, score, accuracy, timeLeft, errors }) {
  if (!BASE) return false;
  const key = encodeURIComponent(teamName.trim().replace(/\s+/g, "_"));
  try {
    await fetch(`${BASE}/scores/${key}.json`, {
      method:  "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ teamName, score, accuracy, timeLeft, errors, ts: Date.now() }),
    });
    return true;
  } catch { return false; }
}

/** GET all teams' scores, sorted highest first. Returns null if not connected. */
export async function fetchScores() {
  if (!BASE) return null;
  try {
    const res  = await fetch(`${BASE}/scores.json`);
    const data = await res.json();
    if (!data || typeof data !== "object") return [];
    return Object.values(data)
      .filter(Boolean)
      .sort((a, b) => b.score - a.score);
  } catch { return null; }
}

/** Returns true when a Firebase URL is configured. */
export const isConnected = () => Boolean(BASE);
