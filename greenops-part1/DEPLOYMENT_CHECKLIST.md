# 📋 Quick Deployment Checklist

## ✅ Pre-Deployment (5 minutes)

- [ ] **GitHub Token Ready**
  - Go to [GitHub Settings → Tokens](https://github.com/settings/tokens)
  - Generate new token with `repo` and `actions:read` permissions
  - Copy token to clipboard

- [ ] **Code Pushed to GitHub**
  ```bash
  git add .
  git commit -m "Ready for deployment"
  git push origin main
  ```

## 🚀 Fastest Deployment (10 minutes)

### **Backend: Railway** (3 minutes)
1. Go to [railway.app](https://railway.app) → Sign up with GitHub
2. "New Project" → "Deploy from GitHub repo" → Select your repository
3. Set root directory: `backend`
4. Add environment variables:
   - `GITHUB_TOKEN` = your_github_token
   - `PORT` = 80
5. Deploy automatically starts!

### **Frontend: Vercel** (3 minutes)
1. Go to [vercel.com](https://vercel.com) → Sign up with GitHub  
2. "New Project" → Import your repository
3. Set root directory: `frontend`
4. Add environment variable:
   - `REACT_APP_API_URL` = your_railway_backend_url
5. Deploy!

### **Connect Them** (2 minutes)
1. Copy Railway backend URL (e.g., `https://your-app.railway.app`)
2. In Vercel, go to Settings → Environment Variables
3. Update `REACT_APP_API_URL` with Railway URL
4. Redeploy frontend

## 🎯 Test Your Live Site

- [ ] Frontend loads at your Vercel URL
- [ ] Backend API health check works: `your-railway-url/api/health`
- [ ] Add a repository (try `microsoft/vscode`)
- [ ] Test real-time refresh functionality
- [ ] Share your live dashboard! 🌱

## 💡 Alternative Options

### **Free Tier Limits**
- **Railway**: 500 hours/month, $5 credit
- **Vercel**: 100GB bandwidth, unlimited projects  
- **Netlify**: 100GB bandwidth, 300 build minutes
- **Heroku**: 550 hours/month (sleeps after 30min)

### **Other Combinations**
- **Netlify + Railway**: Similar to Vercel + Railway
- **GitHub Pages + Heroku**: Good for learning
- **Vercel + Render**: Alternative backend option

## 🆘 Troubleshooting

**Build Fails?**
- Check Node.js version (should be 16+)
- Ensure all dependencies in package.json
- Check backend requirements.txt

**CORS Errors?**  
- Verify Flask-CORS is installed
- Check API URL is correct
- Ensure backend allows frontend domain

**GitHub Token Issues?**
- Token needs `repo` and `actions:read` permissions
- Check token isn't expired
- Verify token is set in backend environment

**Database Issues?**
- SQLite works fine for demos
- Check file permissions
- Consider PostgreSQL for production

---

**🌍 Your GreenOps platform will be live worldwide in ~10 minutes!**

**Example Live Sites:**
- Frontend: `https://greenops-demo.vercel.app`
- Backend: `https://greenops-api.railway.app`
- API Health: `https://greenops-api.railway.app/api/health`
