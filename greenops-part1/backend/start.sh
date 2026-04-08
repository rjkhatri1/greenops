#!/bin/bash

# GreenOps FYP Part 1 - Quick Start Script
# This script sets up and demonstrates the GreenOps data collection system

echo "🚀 GreenOps FYP Part 1 - Quick Start"
echo "====================================="

# Check if we're in the right directory
if [ ! -f "app.py" ]; then
    echo "❌ Please run this script from the backend directory"
    exit 1
fi

# Check if .env file exists
if [ ! -f ".env" ]; then
    echo "⚠️  No .env file found. Creating from template..."
    cp .env.example .env
    echo "📝 Please edit .env file with your GitHub token and run this script again"
    echo "   Required: GITHUB_TOKEN=your_github_personal_access_token"
    exit 1
fi

# Check if GitHub token is set
if ! grep -q "^GITHUB_TOKEN=ghp_" .env && ! grep -q "^GITHUB_TOKEN=github_pat_" .env; then
    echo "⚠️  GitHub token not properly configured in .env file"
    echo "📝 Please set GITHUB_TOKEN in .env file and run this script again"
    exit 1
fi

echo "✅ Environment configuration found"

# Install dependencies
echo "📦 Installing Python dependencies..."
pip install -r requirements.txt

# Run system tests
echo "🧪 Running system tests..."
python test_system.py

if [ $? -ne 0 ]; then
    echo "❌ System tests failed. Please check the errors above."
    exit 1
fi

echo "✅ System tests passed!"

# Ask user for data loading option
echo ""
echo "📊 Data Loading Options:"
echo "1. Load from your configured repository"
echo "2. Load from popular Python repositories (recommended for demo)"
echo "3. Skip data loading"
echo ""
read -p "Choose an option (1-3): " choice

case $choice in
    1)
        echo "📥 Loading data from your configured repository..."
        python load_sample_data.py --days 14
        ;;
    2)
        echo "📥 Loading data from popular Python repositories..."
        python load_sample_data.py --popular --days 7 --count 3
        ;;
    3)
        echo "⏭️  Skipping data loading"
        ;;
    *)
        echo "❌ Invalid choice. Skipping data loading."
        ;;
esac

echo ""
echo "🌟 Setup complete! Your GreenOps system is ready."
echo ""
echo "🚀 To start the API server:"
echo "   python app.py"
echo ""
echo "🌐 API will be available at:"
echo "   http://localhost:5000/api/summary"
echo "   http://localhost:5000/api/workflows"
echo "   http://localhost:5000/api/energy/trends"
echo ""
echo "📊 To load more data later:"
echo "   python load_sample_data.py --popular"
echo ""
echo "🧪 To run tests again:"
echo "   python test_system.py"
echo ""
echo "📖 For more information, see README.md"
