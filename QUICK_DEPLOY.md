# 🚀 Quick Deploy Guide to Vercel

## Step 1: Deploy Backend (Choose One)

### Railway (Easiest - Recommended)
1. Go to [railway.app](https://railway.app) and sign up
2. Click "New Project" → "Deploy from GitHub repo"
3. Select your repo and set **Root Directory** to `backend`
4. Add environment variable: `OPENAI_API_KEY=your_key_here`
5. Railway auto-deploys! Copy the URL (e.g., `https://your-app.railway.app`)

### Render (Alternative)
1. Go to [render.com](https://render.com) and sign up
2. Click "New Web Service" → Connect GitHub
3. Set **Root Directory** to `backend`
4. Build: `uv sync`, Start: `uv run uvicorn main:app --host 0.0.0.0 --port $PORT`
5. Add `OPENAI_API_KEY` environment variable
6. Deploy and copy the URL

---

## Step 2: Deploy Frontend to Vercel

### Option A: Via Dashboard (Easiest)
1. Go to [vercel.com](https://vercel.com) and sign up/login
2. Click "Add New Project"
3. Import your GitHub repository
4. **IMPORTANT**: Set **Root Directory** to `frontend`
5. Add environment variable:
   - Name: `NEXT_PUBLIC_API_URL`
   - Value: Your backend URL (from Step 1)
6. Click "Deploy"
7. Done! Your site is live at `https://your-project.vercel.app`

### Option B: Via CLI
```bash
cd frontend
npm install -g vercel
vercel login
vercel
# Follow prompts, set root directory to "frontend"
vercel env add NEXT_PUBLIC_API_URL production
# Enter your backend URL
vercel --prod
```

---

## ✅ That's It!

Your website is now live! 

**Important Notes:**
- Make sure `NEXT_PUBLIC_API_URL` points to your deployed backend
- Backend URL should be `https://...` (not `http://localhost:8000`)
- If images don't load, check `next.config.ts` has correct `remotePatterns`

---

## 🔧 Troubleshooting

**Frontend can't connect to backend?**
- Check `NEXT_PUBLIC_API_URL` in Vercel dashboard → Settings → Environment Variables
- Verify backend URL works (open it in browser)
- Redeploy frontend after changing environment variables

**Need help?** See `DEPLOYMENT.md` for detailed instructions.

