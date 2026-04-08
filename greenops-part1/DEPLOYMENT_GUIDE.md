# 🚀 Free Deployment Guide for GreenOps

## **Method 1: Vercel + Railway (Recommended)**

### 🌐 **Step 1: Deploy Backend on Railway**

1. **Sign up for Railway**
   - Go to [railway.app](https://railway.app)
   - Sign up with your GitHub account (free)

2. **Create New Project**
   - Click "New Project"
   - Select "Deploy from GitHub repo"
   - Choose your `greenops-part1` repository
   - Select the `backend` folder as root directory

3. **Configure Environment Variables**
   - In Railway dashboard, go to your project
   - Click "Variables" tab
   - Add these variables:
     ```
     GITHUB_TOKEN=your_github_token_here
     PORT=80
     ```

4. **Deploy Settings**
   - Railway will auto-detect Python and use `Procfile`
   - Build command: `pip install -r requirements.txt`
   - Start command: `web: python app.py` (from Procfile)

5. **Get Backend URL**
   - After deployment, Railway gives you a URL like:
   - `https://your-project-name.railway.app`

### 🎨 **Step 2: Deploy Frontend on Vercel**

1. **Sign up for Vercel**
   - Go to [vercel.com](https://vercel.com)
   - Sign up with your GitHub account (free)

2. **Create New Project**
   - Click "New Project"
   - Import your `greenops-part1` repository
   - Select the `frontend` folder as root directory

3. **Configure Build Settings**
   - Framework Preset: Create React App
   - Build Command: `npm run build`
   - Output Directory: `build`

4. **Set Environment Variables**
   - In Vercel dashboard, go to "Settings" → "Environment Variables"
   - Add:
     ```
     REACT_APP_API_URL=https://your-railway-backend-url.railway.app
     ```

5. **Deploy**
   - Click "Deploy"
   - Vercel gives you URLs like:
   - `https://your-project-name.vercel.app`

---

## **Method 2: Heroku (Alternative)**

### 🚀 **Deploy Backend on Heroku**

1. **Install Heroku CLI**
   ```bash
   # On macOS
   brew install heroku/brew/heroku
   ```

2. **Login and Create App**
   ```bash
   cd backend
   heroku login
   heroku create your-greenops-backend
   ```

3. **Configure Environment Variables**
   ```bash
   heroku config:set GITHUB_TOKEN=your_github_token_here
   ```

4. **Deploy**
   ```bash
   git init
   git add .
   git commit -m "Deploy backend"
   heroku git:remote -a your-greenops-backend
   git push heroku main
   ```

### 🎨 **Deploy Frontend on Netlify**

1. **Sign up for Netlify**
   - Go to [netlify.com](https://netlify.com)
   - Connect your GitHub account

2. **Create New Site**
   - "New site from Git"
   - Choose your repository
   - Set build settings:
     ```
     Base directory: frontend
     Build command: npm run build
     Publish directory: frontend/build
     ```

3. **Environment Variables**
   - Site Settings → Environment Variables
   - Add: `REACT_APP_API_URL=https://your-heroku-backend.herokuapp.com`

---

## **Method 3: GitHub Pages + Free Backend**

### 🌐 **Deploy Backend on Render**

1. **Sign up for Render**
   - Go to [render.com](https://render.com)
   - Connect GitHub account

2. **Create Web Service**
   - New → Web Service
   - Connect your repository
   - Settings:
     ```
     Root Directory: backend
     Build Command: pip install -r requirements.txt
     Start Command: python app.py
     ```

3. **Environment Variables**
   ```
   GITHUB_TOKEN=your_github_token
   PORT=10000
   ```

### 🎨 **Deploy Frontend on GitHub Pages**

1. **Install gh-pages**
   ```bash
   cd frontend
   npm install --save-dev gh-pages
   ```

2. **Update package.json**
   - Add homepage: `"homepage": "https://yourusername.github.io/greenops-part1"`
   - Add deploy scripts:
     ```json
     "scripts": {
       "predeploy": "npm run build",
       "deploy": "gh-pages -d build"
     }
     ```

3. **Deploy**
   ```bash
   npm run deploy
   ```

---

## **🔧 Pre-Deployment Setup**

### **1. Create GitHub Token**
1. Go to GitHub Settings → Developer settings → Personal access tokens
2. Generate new token with `repo` and `actions:read` permissions
3. Copy the token for environment variables

### **2. Update Frontend API URL**
Update your frontend to use production API URL:

```javascript
// In App.js, replace:
const API_URL = process.env.REACT_APP_API_URL || "http://127.0.0.1:5001";
```

### **3. Test Locally First**
```bash
# Backend
cd backend
python app.py

# Frontend (new terminal)
cd frontend
npm start
```

---

## **💰 Cost Breakdown (All Free!)**

| Service | Frontend | Backend | Database | Bandwidth |
|---------|----------|---------|----------|-----------|
| **Vercel + Railway** | ✅ Free | ✅ Free | ✅ SQLite | ✅ Limited |
| **Netlify + Heroku** | ✅ Free | ✅ 550hrs/month | ✅ SQLite | ✅ Limited |
| **GitHub Pages + Render** | ✅ Free | ✅ Free | ✅ SQLite | ✅ Limited |

---

## **🚀 Quick Start (Recommended: Vercel + Railway)**

1. **Deploy Backend First:**
   - Push code to GitHub
   - Sign up for Railway
   - Connect GitHub repo, select `backend` folder
   - Add `GITHUB_TOKEN` environment variable
   - Deploy!

2. **Deploy Frontend:**
   - Sign up for Vercel
   - Connect GitHub repo, select `frontend` folder  
   - Add `REACT_APP_API_URL` with Railway backend URL
   - Deploy!

3. **Test Your Live Site:**
   - Visit your Vercel URL
   - Add repositories and test real-time refresh
   - Share your energy analytics dashboard! 🌱

---

## **📋 Troubleshooting**

- **CORS Issues**: Make sure Flask-CORS is installed and configured
- **Environment Variables**: Double-check GitHub token and API URLs
- **Build Failures**: Check Node.js version compatibility
- **Database**: SQLite works fine for demos, consider PostgreSQL for production

Your GreenOps platform will be live and accessible worldwide! 🌍
