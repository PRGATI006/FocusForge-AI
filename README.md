# FocusForge AI

An intelligent productivity and developer workspace: task planning, study planning, notes summaries, code explanations, and a lightweight progress dashboard.

## Run locally

Requirements: Node.js 20+ and npm.

```bash
npm install
cp .env.example .env
npm run dev
```

Open the Vite URL printed in your terminal (usually http://localhost:5173). The Express API runs on port 8080 and Vite proxies `/api` requests to it. The app works without credentials: assistant endpoints return helpful demo responses, and tasks are saved in this browser's local storage.

To enable Gemini, set `GEMINI_API_KEY` in `.env` (the key stays on the server and is never bundled into the frontend). Optionally set `GEMINI_MODEL`; the default is `gemini-2.0-flash`.

## Production build

```bash
npm run build
npm start
```

The production Express server serves both the built frontend and `/api` on the same port. Set `PORT` as needed.

## Deploy to Google Cloud Run

The included Dockerfile builds the React app and packages it with the API. From the repository root, build and deploy with the Google Cloud CLI:

```bash
gcloud run deploy focusforge-ai \
  --source . \
  --region YOUR_REGION \
  --allow-unauthenticated \
  --set-secrets GEMINI_API_KEY=focusforge-gemini-key:latest
```

Create the Secret Manager secret `focusforge-gemini-key` before deploying, and grant the Cloud Run service account access to it. If you have not configured Gemini, remove the `--set-secrets` option and the app remains usable in demo mode. Cloud Run provides the `PORT` environment variable automatically. For production, do not commit `.env` or API keys.

You can also deploy the container manually:

```bash
docker build -t focusforge-ai .
docker run --rm -p 8080:8080 -e GEMINI_API_KEY=your-key focusforge-ai
```

## What works now

- Responsive dashboard with task totals and completion progress.
- Create, complete, and delete tasks; task state persists in local storage on the current device/browser.
- Four assistant tools: task breakdown, study schedule, notes summary, and developer/code explanation.
- Gemini integration through a server-side API route, plus credential-free demo responses.
- Health endpoint at `/api/health`.

## Current limitations

This MVP does not yet include sign-in, shared/cloud task storage, or cross-device sync. Supabase credentials are not required and are not yet wired to persistence; browser local storage is used so the project runs immediately without creating external services. Add authentication and row-level-security-backed storage before storing sensitive or multi-user data.
