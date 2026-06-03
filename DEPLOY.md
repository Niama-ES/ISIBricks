# Deployment Guide

## 1. Firebase Realtime Database (for real multi-team scoring)

1. Go to https://console.firebase.google.com
2. Click "Add project" → name it (e.g. "acmecorp-game") → Continue
3. Disable Google Analytics → Create project
4. Left menu: Build → Realtime Database → Create Database
5. Choose location (any) → Start in **test mode** → Enable
6. Copy the database URL shown — looks like:
   https://acmecorp-game-default-rtdb.firebaseio.com

---

## 2. Deploy to Vercel (free, recommended)

1. Push this folder to a GitHub repo
2. Go to https://vercel.com → New Project → import your repo
3. Framework: Vite (auto-detected)
4. Add environment variable:
   - Name:  VITE_FIREBASE_URL
   - Value: https://your-project-default-rtdb.firebaseio.com
5. Deploy

All teams open the same URL. Each team's score is posted to Firebase automatically when they finish Stage 7. The leaderboard updates live every 5 seconds.

---

## 3. Reset scores between sessions

To clear all scores before a new game session, go to Firebase Console →
Realtime Database → click the three dots next to "scores" → Delete.

Or use the REST API:
  curl -X DELETE https://YOUR-URL.firebaseio.com/scores.json

---

## Without Firebase (manual scoring)

Each team's final screen shows a score code like:  TEAM-ALPHA-74pts
Collect these from each team and rank manually — no backend needed.
