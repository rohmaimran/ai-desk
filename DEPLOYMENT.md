# Deployment Guide for AI News Website

This guide will help you deploy your AI News Website to Vercel (frontend) and a backend hosting service.

## 📋 Prerequisites

1. **GitHub Account** - Your code should be in a GitHub repository
2. **Vercel Account** - Sign up at [vercel.com](https://vercel.com)
3. **Backend Hosting** - Choose one:
   - **Railway** (Recommended) - [railway.app](https://railway.app)
   - **Render** - [render.com](https://render.com)
   - **Fly.io** - [fly.io](https://fly.io)

---

## 🚀 Part 1: Deploy Backend (Python FastAPI)

### Option A: Deploy to Railway (Recommended)

1. **Sign up/Login** to [Railway](https://railway.app)

2. **Create New Project**:
   - Click "New Project"
   - Select "Deploy from GitHub repo"
   - Choose your repository
   - Select the `backend` folder as the root

3. **Configure Environment Variables**:
   - Go to your service → Variables
   - Add: `OPENAI_API_KEY=your_openai_api_key_here`
   - Add: `PORT=8000` (optional, Railway auto-assigns)

4. **Configure Build Settings**:
   - Build Command: `uv sync`
   - Start Command: `uv run uvicorn main:app --host 0.0.0.0 --port $PORT`

5. **Deploy**:
   - Railway will automatically detect Python and deploy
   - Note the generated URL (e.g., `https://your-app.railway.app`)

### Option B: Deploy to Render

1. **Sign up/Login** to [Render](https://render.com)

2. **Create New Web Service**:
   - Connect your GitHub repository
   - Root Directory: `backend`
   - Environment: `Python 3`
   - Build Command: `uv sync`
   - Start Command: `uv run uvicorn main:app --host 0.0.0.0 --port $PORT`

3. **Add Environment Variables**:
   - `OPENAI_API_KEY`: Your OpenAI API key
   - `PORT`: `8000`

4. **Deploy**:
   - Click "Create Web Service"
   - Note the generated URL (e.g., `https://your-app.onrender.com`)

### Option C: Deploy to Fly.io

1. **Install Fly CLI**: `npm install -g @fly/cli`

2. **Login**: `fly auth login`

3. **Initialize** (in backend directory):
   ```bash
   cd backend
   fly launch
   ```

4. **Create `fly.toml`** (if not auto-generated):
   ```toml
   app = "your-app-name"
   primary_region = "iad"

   [build]

   [http_service]
     internal_port = 8000
     force_https = true
     auto_stop_machines = false
     auto_start_machines = true
     min_machines_running = 1

   [[vm]]
     memory_mb = 512
   ```

5. **Set Secrets**:
   ```bash
   fly secrets set OPENAI_API_KEY=your_openai_api_key_here
   ```

6. **Deploy**:
   ```bash
   fly deploy
   ```

---

## 🌐 Part 2: Deploy Frontend to Vercel

### Step 1: Prepare Your Repository

1. **Push your code to GitHub** (if not already):
   ```bash
   git add .
   git commit -m "Prepare for deployment"
   git push origin main
   ```

### Step 2: Deploy to Vercel

#### Method 1: Using Vercel Dashboard (Easiest)

1. **Go to [Vercel Dashboard](https://vercel.com/dashboard)**

2. **Click "Add New Project"**

3. **Import Your Repository**:
   - Select your GitHub repository
   - Click "Import"

4. **Configure Project**:
   - **Framework Preset**: Next.js (auto-detected)
   - **Root Directory**: `frontend` (IMPORTANT!)
   - **Build Command**: `npm run build` (default)
   - **Output Directory**: `.next` (default)
   - **Install Command**: `npm install` (default)

5. **Add Environment Variables**:
   - Click "Environment Variables"
   - Add: `NEXT_PUBLIC_API_URL` = `https://your-backend-url.railway.app` (or your backend URL)
   - Make sure it's available for:
     - ✅ Production
     - ✅ Preview
     - ✅ Development

6. **Deploy**:
   - Click "Deploy"
   - Wait for build to complete
   - Your site will be live at `https://your-project.vercel.app`

#### Method 2: Using Vercel CLI

1. **Install Vercel CLI**:
   ```bash
   npm install -g vercel
   ```

2. **Login**:
   ```bash
   vercel login
   ```

3. **Navigate to frontend directory**:
   ```bash
   cd frontend
   ```

4. **Deploy**:
   ```bash
   vercel
   ```
   - Follow the prompts
   - When asked for root directory, confirm it's `frontend`
   - Add environment variable: `NEXT_PUBLIC_API_URL`

5. **Set Production Environment Variable**:
   ```bash
   vercel env add NEXT_PUBLIC_API_URL production
   # Enter your backend URL when prompted
   ```

6. **Deploy to Production**:
   ```bash
   vercel --prod
   ```

---

## 🔧 Configuration Updates Needed

### Update Frontend API URL

After deploying the backend, update your frontend's environment variable:

1. **In Vercel Dashboard**:
   - Go to your project → Settings → Environment Variables
   - Update `NEXT_PUBLIC_API_URL` to your backend URL
   - Redeploy if needed

2. **Or update `frontend/.env.local`** (for local development):
   ```env
   NEXT_PUBLIC_API_URL=https://your-backend-url.railway.app
   ```

### Update Backend CORS (if needed)

If you get CORS errors, update `backend/main.py`:

```python
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Or specific: ["https://your-frontend.vercel.app"]
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

---

## ✅ Post-Deployment Checklist

- [ ] Backend is deployed and accessible
- [ ] Frontend environment variable `NEXT_PUBLIC_API_URL` is set correctly
- [ ] Test the frontend can fetch news from backend
- [ ] Check browser console for any errors
- [ ] Verify images are loading correctly
- [ ] Test theme switching (light/dark)
- [ ] Test all navigation links
- [ ] Verify news refresh functionality

---

## 🔄 Updating Your Deployment

### Update Frontend:
- Push changes to GitHub
- Vercel will automatically redeploy

### Update Backend:
- Push changes to GitHub
- Your hosting service will redeploy (or trigger manual deploy)

---

## 🐛 Troubleshooting

### Frontend can't connect to backend:
- Check `NEXT_PUBLIC_API_URL` is set correctly in Vercel
- Verify backend URL is accessible (try opening in browser)
- Check CORS settings in backend

### Images not loading:
- Verify `next.config.ts` has correct `remotePatterns`
- Check Unsplash URLs are accessible
- Check browser console for image errors

### Build fails:
- Check Vercel build logs
- Ensure all dependencies are in `package.json`
- Verify Node.js version (Vercel auto-detects)

### Backend not starting:
- Check environment variables are set
- Verify `uv` is available (may need to install in build)
- Check logs for specific errors

---

## 📝 Notes

- **Free Tier Limits**:
  - Vercel: Unlimited for personal projects
  - Railway: $5/month free credit
  - Render: Free tier with limitations (sleeps after inactivity)

- **Custom Domain**:
  - Vercel: Add domain in project settings
  - Backend: Configure in your hosting service

- **Environment Variables**:
  - Never commit `.env` files to GitHub
  - Always set them in your hosting platform's dashboard

---

## 🎉 You're Done!

Your AI News Website should now be live! Share your Vercel URL with others.

