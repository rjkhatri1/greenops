#!/bin/bash
# 🚀 Automated Deployment Setup Script for GreenOps

echo "🌱 GreenOps Deployment Setup"
echo "============================="

# Check if git is initialized
if [ ! -d ".git" ]; then
    echo "📝 Initializing Git repository..."
    git init
    git add .
    git commit -m "Initial commit for deployment"
    echo "✅ Git repository created"
fi

# Check for GitHub token
echo ""
echo "🔑 GitHub Token Setup"
echo "====================="
echo "You'll need a GitHub Personal Access Token for the backend."
echo "1. Go to https://github.com/settings/tokens"
echo "2. Generate new token with 'repo' and 'actions:read' permissions"
echo "3. Copy the token (you'll need it for deployment)"
echo ""
read -p "Press Enter when you have your GitHub token ready..."

# Frontend setup
echo ""
echo "🎨 Frontend Deployment Options"
echo "=============================="
echo "1. Vercel (Recommended)"
echo "2. Netlify"
echo "3. GitHub Pages"
echo ""
read -p "Choose frontend platform (1-3): " frontend_choice

case $frontend_choice in
    1)
        echo "📋 Vercel Deployment Steps:"
        echo "1. Go to https://vercel.com"
        echo "2. Sign up with GitHub"
        echo "3. Import your repository"
        echo "4. Set root directory to 'frontend'"
        echo "5. Add environment variable: REACT_APP_API_URL"
        ;;
    2)
        echo "📋 Netlify Deployment Steps:"
        echo "1. Go to https://netlify.com"
        echo "2. New site from Git"
        echo "3. Base directory: frontend"
        echo "4. Build command: npm run build"
        echo "5. Publish directory: frontend/build"
        ;;
    3)
        echo "📋 Setting up GitHub Pages..."
        cd frontend
        npm install --save-dev gh-pages
        echo "✅ gh-pages installed"
        echo "Run 'npm run deploy' to deploy to GitHub Pages"
        cd ..
        ;;
esac

# Backend setup
echo ""
echo "🚀 Backend Deployment Options"
echo "============================="
echo "1. Railway (Recommended)"
echo "2. Heroku"
echo "3. Render"
echo ""
read -p "Choose backend platform (1-3): " backend_choice

case $backend_choice in
    1)
        echo "📋 Railway Deployment Steps:"
        echo "1. Go to https://railway.app"
        echo "2. Sign up with GitHub"
        echo "3. New Project → Deploy from GitHub"
        echo "4. Select this repository"
        echo "5. Set root directory to 'backend'"
        echo "6. Add environment variables:"
        echo "   - GITHUB_TOKEN=your_token_here"
        echo "   - PORT=80"
        ;;
    2)
        echo "📋 Heroku Deployment Steps:"
        echo "1. Install Heroku CLI: brew install heroku"
        echo "2. Run: heroku login"
        echo "3. Run: heroku create your-app-name"
        echo "4. Set config: heroku config:set GITHUB_TOKEN=your_token"
        echo "5. Deploy: git push heroku main"
        ;;
    3)
        echo "📋 Render Deployment Steps:"
        echo "1. Go to https://render.com"
        echo "2. New → Web Service"
        echo "3. Connect GitHub repository"
        echo "4. Root directory: backend"
        echo "5. Build: pip install -r requirements.txt"
        echo "6. Start: python app.py"
        ;;
esac

# Final instructions
echo ""
echo "🎯 Next Steps"
echo "============="
echo "1. Push your code to GitHub if you haven't:"
echo "   git add ."
echo "   git commit -m 'Ready for deployment'"
echo "   git push origin main"
echo ""
echo "2. Follow the deployment steps above for your chosen platforms"
echo ""
echo "3. Test your deployment:"
echo "   - Frontend should load the dashboard"
echo "   - Backend should respond at /api/health"
echo "   - Add repositories and test functionality"
echo ""
echo "🌐 Your GreenOps platform will be live!"
echo ""
echo "📚 Full guide: See DEPLOYMENT_GUIDE.md"
echo "🆘 Need help? Check the troubleshooting section"
