# Backend Deployment Guide (Vercel)

This guide explains how to deploy the UniTea backend to Vercel.

## ⚠️ CRITICAL WARNING: Data Persistence

**The current backend uses local JSON files (`data/*.json`) for storing users, rumors, and votes.**

**Vercel Serverless Functions have an emphemeral filesystem.**
- **This means all data written to `data/` will be LOST when the serverless function spins down (stops).**
- Every new deployment or cold start will reset your data to the initial state (empty or whatever is committed to git).

**Recommendation:**
For a production deployment on Vercel, you **MUST** migrate the storage layer to a database like **Supabase (PostgreSQL)**, **MongoDB**, or **Redis**.
The current file-based storage is only suitable for:
1. Local development
2. VPS/VM deployment (DigitalOcean, AWS EC2, Railway with volume)
3. Render/Heroku (with persistent disk, though difficult on free tiers)

If you strictly want to use Vercel, you must update `src/models/*.js` to read/write from an external database instead of `fs`.

## ⚠️ Audit Loop & Cron Jobs

The backend uses `node-cron` to schedule daily audits.
**Vercel Serverless Functions cannot run long-running background processes or cron jobs internally.**

**Solution:**
1. Defines the `cron` job in `vercel.json` (already pre-configured to hit `/admin/audit/trigger`).
2. Ensure Vercel can access this endpoint. You might need to configure authentication for the cron trigger.

## Deployment Steps

Since `vercel.json` and `.vercelignore` are now configured:

1. **Push to GitHub**
   Ensure your code is pushed to your GitHub repository.

2. **Import in Vercel**
   - Go to Vercel Dashboard -> Add New -> Project.
   - Import your GitHub repository.
   - **Root Directory**: Leave as `./` (Project Root). This is important because `vercel.json` is in the root.

3. **Environment Variables**
   In the Vercel Project Settings, add the following environment variables (copy from your local `.env`):

   - `NODE_ENV`: `production`
   - `ADMIN_SECRET`: (Your secure secret)
   - `FRONTEND_URL`: (The URL of your deployed frontend, e.g., `https://unitea-frontend.vercel.app`)
   - `PORT`: `5000` (Vercel ignores this usually, but good to keep)

   *Note: `DATA_DIR` and file paths are irrelevant if the filesystem is ephemeral, but if you keep the current code, the app will try to write to `/tmp` or fail.*

4. **Deploy**
   Click Deploy. Vercel will detect the `vercel.json` and treat `src/index.js` as the entry point API.

## Verifying Deployment

Once deployed, visit your Vercel URL.
- `GET /` should return the API info JSON.
- `GET /status` should return system status (uptime, etc.).
