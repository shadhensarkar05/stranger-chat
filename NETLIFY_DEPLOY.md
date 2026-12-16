# StrangerChat Deployment Guide

## Architecture
- **Frontend**: React.js deployed on Netlify.
- **Backend (WebSocket Server)**: Node.js/Socket.io deployed on Railway/Render/Fly.io.

## Prerequisites
1. Deploy the backend server to a platform like Railway, Render, or Fly.io.
   - Set `NODE_ENV=production`
   - Set `CORS_ORIGIN=https://your-frontend-site.netlify.app` (your actual Netlify site URL)
2. Get the production WebSocket URL (e.g., `wss://your-backend-app.railway.app`).

## Netlify Deployment
1. Connect your repository to Netlify.
2. In the Netlify build settings, ensure:
   - Base directory: `/`
   - Build command: `cd client && npm install && npm run build`
   - Publish directory: `client/build`
3. Add the `REACT_APP_SOCKET_URL` environment variable in Netlify dashboard under **Site configuration > Build & deploy > Environment > Environment variables**.
   - Set it to `wss://your-websocket-server.com` (from step 1.2).

## Local Development
1. Create `.env` in `server/` based on `server/.env.example`.
2. Create `.env.local` in `client/` based on `client/.env.example`.
3. Run `npm run dev` from the root directory.
