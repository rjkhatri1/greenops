#!/usr/bin/env python3
"""
GreenOps Data Loader for FYP Part 1
====================================

This script demonstrates the data collection capabilities of the GreenOps platform
by fetching GitHub Actions workflow data from multiple repositories and computing
energy-related metrics.

Usage:
    python load_sample_data.py [--repos REPO1,REPO2] [--days DAYS] [--popular]

Examples:
    # Load data from your configured repository
    python load_sample_data.py
    
    # Load data from specific repositories
    python load_sample_data.py --repos facebook/react,microsoft/vscode
    
    # Load data from popular Python repositories
    python load_sample_data.py --popular --days 7
"""

import os
import sys
import argparse
import time
from datetime import datetime

# Add the current directory to Python path for imports
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from models import init_db
from fetchers.fetch_github import fetch_and_store_workflows, fetch_popular_repositories
from analytics.metrics import compute_summary, get_energy_trends, get_optimization_opportunities

def setup_database():
    """Initialize the database with required tables."""
    print("🔄 Setting up database...")
    try:
        init_db()
        print("✅ Database initialized successfully")
        return True
    except Exception as e:
        print(f"❌ Database setup failed: {e}")
        return False

def load_data_from_repos(repo_list, days_back=7, max_runs=20):
    """Load workflow data from specified repositories."""
    print(f"🔄 Fetching workflow data from {len(repo_list)} repositories...")
    print(f"📅 Looking back {days_back} days (max {max_runs} runs per repo)")
    
    try:
        result = fetch_and_store_workflows(
            repo_list=repo_list, 
            days_back=days_back,
            max_runs_per_repo=max_runs,
            fast_mode=True  # Use fast mode for quick data collection
        )
        print(f"✅ {result['message']}")
        return result
    except Exception as e:
        print(f"❌ Data loading failed: {e}")
        return None

def load_popular_repos_data(language="python", count=3, days_back=7, max_runs=15):
    """Load data from popular repositories."""
    print(f"🔄 Fetching popular {language} repositories...")
    
    try:
        # Get popular repositories
        repos = fetch_popular_repositories(language=language, count=count)
        print(f"📂 Found repositories: {', '.join(repos)}")
        
        # Load data from these repositories
        return load_data_from_repos(repos, days_back, max_runs)
    except Exception as e:
        print(f"❌ Popular repos data loading failed: {e}")
        return None

def display_summary():
    """Display a summary of loaded data."""
    print("\n" + "="*50)
    print("📊 DATA SUMMARY")
    print("="*50)
    
    try:
        summary = compute_summary()
        
        # Workflow summary
        ws = summary['workflow_summary']
        print(f"Total Workflow Runs: {ws['total_runs']}")
        print(f"Successful Runs: {ws['success_runs']} ({ws['success_rate']}%)")
        print(f"Failed Runs: {ws['failed_runs']}")
        print(f"Recent Runs (7 days): {ws['recent_7_days']}")
        
        # Energy summary
        es = summary['energy_summary']
        print(f"\n⚡ ENERGY METRICS")
        print(f"Total Energy Consumption: {es['total_energy_kwh']} kWh")
        print(f"Total CO2 Emissions: {es['total_co2_kg']} kg")
        print(f"Average Duration: {es['avg_duration_minutes']} minutes")
        print(f"Total Compute Time: {es['total_duration_hours']} hours")
        
        # Repository breakdown
        if summary['repository_breakdown']:
            print(f"\n📂 REPOSITORY BREAKDOWN")
            for repo in summary['repository_breakdown'][:5]:  # Top 5
                print(f"  {repo['repository']}: {repo['run_count']} runs, "
                      f"{repo['total_energy_kwh']} kWh")
        
        return True
    except Exception as e:
        print(f"❌ Summary generation failed: {e}")
        return False

def display_energy_trends():
    """Display energy consumption trends."""
    print("\n" + "="*50)
    print("📈 ENERGY TRENDS (Last 30 days)")
    print("="*50)
    
    try:
        trends = get_energy_trends(days=30)
        daily = trends['daily_trends']
        
        if daily:
            print(f"{'Date':<12} {'Runs':<6} {'Energy (kWh)':<12} {'CO2 (kg)':<10}")
            print("-" * 45)
            for day in daily[-10:]:  # Last 10 days
                print(f"{day['date']:<12} {day['runs']:<6} "
                      f"{day['energy_kwh']:<12.4f} {day['co2_kg']:<10.4f}")
        else:
            print("No trend data available yet.")
            
    except Exception as e:
        print(f"❌ Trends analysis failed: {e}")

def display_optimization_opportunities():
    """Display potential optimization opportunities."""
    print("\n" + "="*50)
    print("🎯 OPTIMIZATION OPPORTUNITIES")
    print("="*50)
    
    try:
        ops = get_optimization_opportunities()
        
        # High energy workflows
        high_energy = ops['high_energy_workflows']
        if high_energy:
            print("🔥 High Energy Workflows:")
            for workflow in high_energy[:3]:  # Top 3
                print(f"  {workflow['repository']}: {workflow['energy_kwh']:.4f} kWh, "
                      f"{workflow['duration_minutes']:.1f} min")
        
        # Optimization potential
        opt_potential = ops['optimization_potential']
        print(f"\n💡 Optimization Potential:")
        print(f"Total Optimizable Energy: {opt_potential['total_optimizable_energy_kwh']:.4f} kWh")
        print(f"Potential 20% Savings: {opt_potential['estimated_savings_20_percent']:.4f} kWh")
        print(f"Potential CO2 Reduction: {opt_potential['estimated_co2_reduction_kg']:.4f} kg")
        
    except Exception as e:
        print(f"❌ Optimization analysis failed: {e}")

def main():
    parser = argparse.ArgumentParser(
        description="Load sample data for GreenOps FYP Part 1 demonstration",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog=__doc__.split('Usage:')[1] if 'Usage:' in __doc__ else ''
    )
    
    parser.add_argument(
        '--repos', 
        type=str, 
        help='Comma-separated list of repositories (owner/repo format)'
    )
    parser.add_argument(
        '--days', 
        type=int, 
        default=7,  # Reduced from 30 to 7 for faster loading
        help='Number of days to look back (default: 7)'
    )
    parser.add_argument(
        '--popular', 
        action='store_true',
        help='Fetch data from popular repositories instead of specified ones'
    )
    parser.add_argument(
        '--language', 
        type=str, 
        default='python',
        help='Language for popular repositories (default: python)'
    )
    parser.add_argument(
        '--count', 
        type=int, 
        default=3,  # Reduced from 5 to 3 for faster loading
        help='Number of popular repositories to fetch (default: 3)'
    )
    
    args = parser.parse_args()
    
    print("🚀 GreenOps Data Loader for FYP Part 1")
    print("="*50)
    
    # Initialize database
    if not setup_database():
        sys.exit(1)
    
    # Load data
    if args.popular:
        print(f"\n📦 Loading data from popular {args.language} repositories...")
        result = load_popular_repos_data(
            language=args.language, 
            count=args.count, 
            days_back=args.days
        )
    elif args.repos:
        repo_list = [repo.strip() for repo in args.repos.split(',')]
        print(f"\n📦 Loading data from specified repositories...")
        result = load_data_from_repos(repo_list, args.days)
    else:
        print("\n📦 Loading data from configured repository...")
        result = load_data_from_repos(None, args.days)
    
    if result is None:
        print("❌ Data loading failed. Please check your configuration.")
        sys.exit(1)
    
    # Display results
    print(f"\n⏱️  Waiting 2 seconds for database to sync...")
    time.sleep(2)
    
    display_summary()
    display_energy_trends()
    display_optimization_opportunities()
    
    print("\n" + "="*50)
    print("✅ FYP Part 1 Data Loading Complete!")
    print("="*50)
    print("\n💡 Next steps:")
    print("  1. Start the Flask API: python app.py")
    print("  2. Access API at: http://localhost:5000/api/summary")
    print("  3. View workflow data: http://localhost:5000/api/workflows")
    print("  4. Check energy trends: http://localhost:5000/api/energy/trends")

if __name__ == "__main__":
    main()
