# Multi-Repository Support Guide

## 🎯 New Feature: Analyze Any GitHub Repository

The GreenOps platform now supports analyzing any public GitHub repository with Actions workflows!

## 🚀 How to Use

### 1. **Select Existing Repository**
- Use the dropdown to switch between already-added repositories
- Click "🔄 Load Data" to analyze the selected repository

### 2. **Add New Repository**
- Enter any public GitHub repository in format: `owner/repository`
- Examples:
  - `microsoft/vscode`
  - `facebook/react` 
  - `torvalds/linux`
  - `your-username/your-repo`
- Click "📥 Add Repository" to fetch workflow data

### 3. **Real-time Updates**
- Use "🔄 Refresh Data" to get latest workflows from GitHub API
- Auto-refresh runs every 30 seconds for the selected repository
- Green notifications appear when new workflows are detected

## 🔧 API Endpoints

### Add Repository
```bash
POST /api/repositories
{
  "repository": "owner/repo",
  "days_back": 7,
  "max_runs": 20
}
```

### Refresh Specific Repository
```bash
POST /api/refresh
{
  "repository": "owner/repo",
  "days_back": 1,
  "max_runs": 10
}
```

### Get Repository Summary
```bash
GET /api/summary?repository=owner/repo
```

## 📋 Examples to Try

1. **Popular Open Source Projects:**
   - `microsoft/vscode` - VS Code editor
   - `facebook/react` - React library
   - `golang/go` - Go programming language
   - `kubernetes/kubernetes` - Container orchestration

2. **Your Own Projects:**
   - Any public repo with GitHub Actions
   - Make sure it has workflow runs in the last 7 days

3. **Active Projects with CI/CD:**
   - `django/django` - Web framework
   - `nodejs/node` - Node.js runtime
   - `elastic/elasticsearch` - Search engine

## ⚠️ Requirements

- Repository must be **public** (private repos need authentication)
- Repository must have **GitHub Actions workflows**
- Recent workflow runs (within last 7 days) for data to appear

## 🎨 UI Features

- **Repository Selector**: Dropdown with all added repositories
- **Add Repository Input**: Type any `owner/repo` format
- **Visual Feedback**: Loading states and notifications
- **Real-time Updates**: Force refresh from GitHub API
- **Dynamic Breadcrumb**: Shows current repository being analyzed

Now you can analyze energy consumption across multiple GitHub repositories! 🌱
