# Workout_tracker — Deployment Guide

This guide walks you through deploying Workout_tracker to free hosting services.

## Architecture

- **Frontend**: Netlify (React/Vite static build)
- **Backend**: Render (Node.js/Express API)
- **Database**: MongoDB Atlas (free tier)

## Prerequisites

- GitHub account (to connect repos)
- Accounts on: [Netlify](https://netlify.com), [Render](https://render.com), [MongoDB Atlas](https://www.mongodb.com/atlas)

---

## Step 1: Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/YOUR_USERNAME/workout-tracker.git
git push -u origin main
```

---

## Step 2: Set Up MongoDB Atlas (Free)

1. Create a free account at https://www.mongodb.com/atlas
2. Create a new cluster (free M0 tier)
3. Create a database user:
   - Security → Database Access → Add new database user
   - Username: `workout-tracker`
   - Password: generate a secure password (save it!)
   - Role: `readWriteAnyDatabase`
4. Whitelist all IPs (or specific ones):
   - Security → Network Access → Add IP → Allow access from anywhere (0.0.0.0/0)
5. Get your connection string:
   - Click "Connect" → "Connect your application"
   - Copy the connection string: `mongodb+srv://workout-tracker:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority`
   - Replace `<password>` with your actual password

---

## Step 3: Deploy Backend to Render (Free)

1. Go to https://dashboard.render.com
2. Click "New" → "Web Service"
3. Connect your GitHub repo
4. Configure:
   - **Name**: `workout-tracker-api`
   - **Region**: Choose closest to you
   - **Branch**: `main`
   - **Root Directory**: `server`
   - **Build Command**: `npm install`
   - **Start Command**: `node src/index.js`
   - **Instance Type**: Free
5. Add environment variables:
   - `MONGODB_URI`: your Atlas connection string (from Step 2)
   - `JWT_SECRET`: any long random string (e.g., `your-super-secret-jwt-key-change-this`)
   - `CORS_ORIGIN`: leave empty for now (you'll update this after Netlify deploy)
6. Click "Create Web Service"
7. Wait for deploy to complete
8. Note your API URL: `https://workout-tracker-api.onrender.com`

**Note:** Render free tier spins down after 15 minutes of inactivity. First request after spin-down takes ~30 seconds.

---

## Step 4: Deploy Frontend to Netlify (Free)

### Option A: Netlify CLI (recommended)

```bash
# Install Netlify CLI
npm install -g netlify-cli

# Login to Netlify
netlify login

# Build the client
npm run build --prefix client

# Deploy
netlify deploy --prod
```

When prompted:
- Create a new site
- Choose a team
- Site name: `workout-tracker` (or your preference)
- Publish directory: `client/dist`

### Option B: Netlify Dashboard

1. Go to https://app.netlify.com
2. Click "Add new site" → "Import an existing project"
3. Connect your GitHub repo
4. Configure:
   - **Build command**: `npm run build --prefix client`
   - **Publish directory**: `client/dist`
5. Add environment variable (if needed):
   - `VITE_API_URL`: `https://workout-tracker-api.onrender.com` (optional, for custom API URL)
6. Click "Deploy site"
7. Note your site URL: `https://workout-tracker.netlify.app`

---

## Step 5: Connect Frontend to Backend

### Update CORS on Render

1. Go to your Render dashboard
2. Select your backend service
3. Environment → Add variable:
   - `CORS_ORIGIN`: `https://workout-tracker.netlify.app` (your Netlify URL)
4. Save changes (service will auto-redeploy)

### Update API URL (if needed)

The `netlify.toml` already proxies `/api/*` to `https://workout-tracker-api.onrender.com/api/*`.

If your Render URL is different, update `netlify.toml`:

```toml
[[redirects]]
  from = "/api/*"
  to = "https://YOUR-RENDER-URL.onrender.com/api/:splat"
  status = 200
  force = true
```

Then redeploy Netlify:

```bash
netlify deploy --prod
```

---

## Step 6: Test Your Deployment

1. Open your Netlify URL: `https://workout-tracker.netlify.app`
2. Click "Sign up" and create an account
3. Start a workout, add exercises, log sets
4. Complete the workout
5. Check Stats and History

---

## Troubleshooting

### Frontend loads but API calls fail

1. Check Render logs: Dashboard → Your Service → Logs
2. Verify `MONGODB_URI` is set correctly
3. Check `CORS_ORIGIN` matches your Netlify URL exactly (including `https://`)

### "MongoDB connection error" in Render logs

1. Verify Atlas cluster is running
2. Check database user credentials
3. Confirm IP whitelist includes `0.0.0.0/0` (allow all)

### Slow first request

Render free tier spins down after 15 min inactivity. First request wakes it up (~30s). This is expected.

### CORS errors in browser console

1. Check `CORS_ORIGIN` on Render matches your Netlify URL
2. Make sure there's no trailing slash in `CORS_ORIGIN`

---

## Environment Variables Summary

### Render (Backend)

| Variable | Value |
|----------|-------|
| `MONGODB_URI` | `mongodb+srv://workout-tracker:<password>@cluster0.xxxxx.mongodb.net/workout_tracker` |
| `JWT_SECRET` | Any long random string |
| `CORS_ORIGIN` | `https://workout-tracker.netlify.app` |

### Netlify (Frontend)

| Variable | Value |
|----------|-------|
| (optional) `VITE_API_URL` | Custom API URL if not using Netlify proxy |

---

## Cost

All services used are **free tiers**:
- **Netlify**: 100 GB bandwidth, 300 build minutes/month
- **Render**: 750 hours/month (spins down after 15 min inactivity)
- **MongoDB Atlas**: 512 MB storage, shared cluster

---

## Updating After Changes

```bash
git add .
git commit -m "Your changes"
git push
```

Both Netlify and Render will auto-deploy on push to main branch.
