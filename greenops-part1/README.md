# GreenOps: Energy-Aware DevOps Platform
## FYP Part 1 - Data Collection and Analysis

This repository implements the data collection and analysis components for the GreenOps Energy-Aware DevOps Platform, designed to monitor and optimize energy consumption in CI/CD pipelines.

## 🎯 Project Overview

GreenOps aims to reduce the energy consumption and carbon footprint of software development workflows by:

1. **Data Collection**: Fetching CI/CD pipeline data from GitHub Actions
2. **Energy Analysis**: Calculating energy consumption and carbon emissions
3. **Optimization Insights**: Identifying opportunities for energy savings
4. **Visualization**: Providing dashboards for monitoring and decision-making

## 🚀 Quick Start

### Prerequisites

- Python 3.8+
- GitHub Personal Access Token
- Git

### Installation

1. **Clone the repository**:
   ```bash
   git clone <your-repo-url>
   cd greenops-part1/backend
   ```

2. **Install dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

3. **Set up environment variables**:
   ```bash
   cp .env.example .env
   # Edit .env with your GitHub token and repository details
   ```

4. **Load sample data**:
   ```bash
   # Load data from your repository
   python load_sample_data.py
   
   # Or load from popular repositories
   python load_sample_data.py --popular --days 7
   ```

5. **Start the API server**:
   ```bash
   python app.py
   ```

## 📊 Data Collection Features

### GitHub Actions Integration

The platform collects comprehensive data from GitHub Actions workflows:

- **Workflow runs**: Status, duration, timestamps
- **Job details**: Runner information, execution times
- **Energy metrics**: Estimated energy consumption and CO2 emissions
- **Repository statistics**: Multi-repository support

### Energy Calculations

Energy consumption is estimated using:
- Job execution duration
- Runner type and specifications
- Regional carbon intensity factors
- Cloud provider energy data

### API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/fetch/github` | POST | Trigger data collection |
| `/api/workflows` | GET | List workflows with pagination |
| `/api/summary` | GET | Get comprehensive statistics |
| `/api/energy/trends` | GET | Energy consumption trends |
| `/api/energy/optimization` | GET | Optimization opportunities |

## 🔧 Usage Examples

### 1. Basic Data Loading

```bash
# Load data from your configured repository (last 30 days)
python load_sample_data.py

# Load data for specific time period
python load_sample_data.py --days 7
```

### 2. Multi-Repository Data Collection

```bash
# Load from specific repositories
python load_sample_data.py --repos "facebook/react,microsoft/vscode"

# Load from popular Python repositories
python load_sample_data.py --popular --language python --count 10
```

### 3. API Usage

```bash
# Get summary statistics
curl http://localhost:5000/api/summary

# List recent workflows
curl http://localhost:5000/api/workflows?page=1&per_page=10

# Get energy trends
curl http://localhost:5000/api/energy/trends?days=30

# Get optimization opportunities
curl http://localhost:5000/api/energy/optimization
```

## 📈 Sample Output

When you run the data loader, you'll see output like:

```
🚀 GreenOps Data Loader for FYP Part 1
==================================================
🔄 Setting up database...
✅ Database initialized successfully
📦 Loading data from popular python repositories...
📂 Found repositories: django/django, psf/requests, pallets/flask

==================================================
📊 DATA SUMMARY
==================================================
Total Workflow Runs: 150
Successful Runs: 142 (94.67%)
Failed Runs: 8
Recent Runs (7 days): 45

⚡ ENERGY METRICS
Total Energy Consumption: 2.4567 kWh
Total CO2 Emissions: 1.1055 kg
Average Duration: 12.5 minutes
Total Compute Time: 31.25 hours

📂 REPOSITORY BREAKDOWN
  django/django: 75 runs, 1.2345 kWh
  psf/requests: 50 runs, 0.8901 kWh
  pallets/flask: 25 runs, 0.3321 kWh
```

## 📊 Data Schema

### GitHubWorkflowRun Table

| Field | Type | Description |
|-------|------|-------------|
| `run_id` | String | Unique GitHub run ID |
| `repository` | String | Repository name (owner/repo) |
| `created_at` | DateTime | Workflow creation time |
| `status` | String | Current status (completed, in_progress, etc.) |
| `conclusion` | String | Final result (success, failure, etc.) |
| `duration_minutes` | Float | Total execution time |
| `estimated_energy_kwh` | Float | Estimated energy consumption |
| `estimated_co2_kg` | Float | Estimated CO2 emissions |
| `job_count` | Integer | Number of jobs in workflow |
| `details` | JSON | Complete workflow data |

## 🧮 Energy Calculation Methodology

The platform estimates energy consumption using:

1. **Base Calculation**:
   ```
   Energy (kWh) = (Duration in hours) × (Estimated CPU cores) × (Power per core)
   ```

2. **Default Assumptions**:
   - Average runner: 2 CPU cores
   - Power consumption: 50W per core
   - Baseline: 0.1 kWh per hour

3. **CO2 Calculation**:
   ```
   CO2 (kg) = Energy (kWh) × Carbon Intensity (kg CO2/kWh)
   ```
   - Default carbon intensity: 0.45 kg CO2/kWh (global grid average)

## 🎯 FYP Part 1 Deliverables

This implementation demonstrates:

1. ✅ **Data Integration**: Successfully connects to GitHub Actions API
2. ✅ **Multi-Repository Support**: Can collect data from multiple sources
3. ✅ **Energy Modeling**: Implements basic energy consumption calculations
4. ✅ **Data Storage**: Structured database schema for analysis
5. ✅ **API Development**: RESTful API for data access
6. ✅ **Analytics**: Summary statistics and trend analysis
7. ✅ **Documentation**: Comprehensive setup and usage guide

## 🔮 Future Enhancements (FYP Part 2)

- Cloud provider API integration (AWS, GCP, Azure)
- Real-time carbon intensity data
- ML-based energy optimization
- Interactive dashboard frontend
- CI/CD pipeline optimization recommendations

## 🐛 Troubleshooting

### Common Issues

1. **GitHub API Rate Limits**:
   - The script includes automatic rate limit handling
   - Uses authenticated requests with higher limits

2. **Database Connection**:
   - Default uses SQLite (no setup required)
   - For PostgreSQL, update DATABASE_URL in .env

3. **Missing Dependencies**:
   ```bash
   pip install --upgrade pip
   pip install -r requirements.txt
   ```

### Environment Variables

Required variables in `.env`:
```bash
GITHUB_TOKEN=your_personal_access_token
GITHUB_OWNER=your_username_or_org
GITHUB_REPO=your_repository_name
```

## 📝 Project Structure

```
backend/
├── app.py                 # Flask application
├── models.py              # Database models
├── load_sample_data.py    # Data loading script
├── requirements.txt       # Python dependencies
├── .env.example          # Environment variables template
├── fetchers/
│   └── fetch_github.py   # GitHub API integration
├── analytics/
│   └── metrics.py        # Data analysis functions
└── api/
    └── routes.py         # API endpoints
```

## 🤝 Contributing

This is an academic project for FYP Part 1. The implementation demonstrates the feasibility of energy-aware DevOps monitoring and sets the foundation for the complete platform development in Part 2.

## 📄 License

Academic project - University of [Your University Name]

---

**Author**: [Your Name]  
**Project**: GreenOps: Energy-Aware DevOps Platform  
**Course**: Final Year Project Part 1  
**Date**: November 2025
