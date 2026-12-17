# AIDUBBER deployment (Vercel + Render)

## Architecture
- Vercel hosts the Vite/React frontend (`dist`).
- Render runs the Express API and FFmpeg worker from this repository's Dockerfile.
- Vercel proxies `/api/*` to `https://aidubber-api.onrender.com/api/*`.
- Render persistent disk stores uploaded videos, generated audio, subtitles and renders.

## 1. Deploy backend to Render
1. Push this repository to GitHub.
2. In Render, choose **New > Blueprint** and select the repository (or create a Docker Web Service).
3. Keep the service name `aidubber-api` so the Vercel rewrite hostname matches. If you use a different Render service name/domain, update `vercel.json` destination accordingly.
4. Ensure the persistent disk is mounted at `/var/data` and `DUB_STORAGE_DIR=/var/data/dubcraft-studio`.
5. Add `GEMINI_API_KEY` in Render Environment. Never put this key in a `VITE_` variable or frontend code.
6. Deploy, then open `https://aidubber-api.onrender.com/api/health`. It should return JSON with `status: ok`.

## 2. Deploy frontend to Vercel
1. Import the same GitHub repository into Vercel.
2. Framework: Vite; Build command: `npm run build`; Output directory: `dist`.
3. Deploy. The `vercel.json` rewrite sends every `/api/*` request to Render, including upload, progress events (SSE), media and downloads.
4. If the Render URL differs, edit the destination in `vercel.json` and redeploy Vercel.

## 3. Local development
- Install Node.js 22 and FFmpeg.
- Run `npm install`.
- Copy `.env.example` to `.env` and set `GEMINI_API_KEY`.
- Run `npm run dev` to run the API and Vite together on port 3000.

## Important operational notes
- Render must run a single API instance because this app currently stores active upload sessions, job state and SSE listeners in process memory. Do not scale to multiple instances until these are moved to shared storage/queue (e.g. Redis + object storage).
- Keep the persistent disk enabled; otherwise local video files may be lost on deploy/restart.
- FFmpeg is installed by the Dockerfile.
- Render free instances may sleep and have limited runtime/storage; long video rendering is better on a paid persistent service.
- Large uploads are chunked to 12 MB requests by the existing frontend. The app's configured maximum video size is 500 MB.
