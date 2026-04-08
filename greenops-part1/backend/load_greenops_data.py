#!/usr/bin/env python3
"""
GreenOps Data Loader - Focus on rjkhatri1 Repository
===================================================

This script loads data specifically from rjkhatri1/greenops-demo repository
for FYP evaluation and testing.

Usage:
    python load_greenops_data.py [--days DAYS] [--max-runs MAX_RUNS]

Examples:
    # Load recent data from greenops-demo
    python load_greenops_data.py
    
    # Load more historical data
    python load_greenops_data.py --days 30 --max-runs 50
"""

import os
import sys
import argparse
import time
from datetime import datetime

# Add the current directory to Python path for imports
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from models import init_db
from fetchers.fetch_github import fetch_and_store_workflows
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

def load_greenops_demo_data(days_back=7, max_runs=50):
    """Load workflow data specifically from rjkhatri1/greenops-demo repository."""
    
    # Focus only on your repository
    GREENOPS_REPO = "rjkhatri1/greenops-demo"
    
    print(f"🔄 Fetching workflow data from {GREENOPS_REPO}...")
    print(f"   📅 Looking back {days_back} days")
    print(f"   🔢 Maximum {max_runs} runs per repository")
    
    try:
        result = fetch_and_store_workflows(
            repo_list=[GREENOPS_REPO],
            days_back=days_back,
            max_runs_per_repo=max_runs,
            fast_mode=True  # Use fast mode for quicker data collection
        )
        
        if result is None:
            print("❌ Failed to fetch data")
            return False
            
        print(f"\n✅ Data collection completed!")
        print(f"   📊 Total new records: {result.get('total_new_records', 0)}")
        print(f"   ⚡ Processing time: {result.get('processing_time', 0):.1f} seconds")
        
        return True
        
    except Exception as e:
        print(f"❌ Data loading failed: {e}")
        return False

def display_summary():
    """Display current data summary."""
    print("\n" + "="*60)
    print("📊 GREENOPS REPOSITORY ANALYTICS")
    print("="*60)
    
    try:
        summary = compute_summary()
        ws = summary['workflow_summary']
        es = summary['energy_summary']
        
        print(f"\n🔄 WORKFLOW STATISTICS")
        print(f"  Total Workflows: {ws['total_runs']}")
        print(f"  Successful: {ws['success_runs']} ({ws['success_rate']}%)")
        print(f"  Failed: {ws['failed_runs']}")
        print(f"  Currently Running: {ws['running_runs']}")
        print(f"  Recent Activity (7 days): {ws['recent_7_days']} runs")
        
        print(f"\n⚡ ENERGY METRICS")
        print(f"  Total Energy Consumption: {es['total_energy_kwh']} kWh")
        print(f"  Total CO2 Emissions: {es['total_co2_kg']} kg")
        print(f"  Average Duration: {es['avg_duration_minutes']} minutes")
        print(f"  Total Compute Time: {es['total_duration_hours']} hours")
        
        # Repository breakdown (should only show greenops-demo)
        if summary['repository_breakdown']:
            print(f"\n📂 REPOSITORY DETAILS")
            for repo in summary['repository_breakdown']:
                print(f"  Repository: {repo['repository']}")
                print(f"  Total Runs: {repo['run_count']}")
                print(f"  Energy Consumed: {repo['total_energy_kwh']} kWh")
                print(f"  Average Duration: {repo['avg_duration_minutes']} minutes")
        
        return True
    except Exception as e:
        print(f"❌ Summary generation failed: {e}")
        return False

def display_energy_trends():
    """Display energy consumption trends."""
    print("\n" + "="*60)
    print("📈 ENERGY TRENDS - rjkhatri1/greenops-demo")
    print("="*60)
    
    try:
        trends = get_energy_trends(days=30)
        daily = trends['daily_trends']
        
        if daily:
            print(f"\n{'Date':<12} {'Runs':<6} {'Energy (kWh)':<12} {'CO2 (kg)':<10}")
            print("-" * 45)
            for day in daily[-10:]:  # Last 10 days
                if day['runs'] > 0:  # Only show days with activity
                    print(f"{day['date']:<12} {day['runs']:<6} "
                          f"{day['energy_kwh']:<12.6f} {day['co2_kg']:<10.6f}")
        else:
            print("No trend data available yet.")
            print("\n💡 Tip: Trigger more GitHub Actions in your repository to see trends!")
            
    except Exception as e:
        print(f"❌ Trends analysis failed: {e}")

def display_optimization_opportunities():
    """Display potential optimization opportunities."""
    print("\n" + "="*60)
    print("🎯 OPTIMIZATION OPPORTUNITIES - GreenOps Demo")
    print("="*60)
    
    try:
        ops = get_optimization_opportunities()
        
        # High energy workflows
        high_energy = ops['high_energy_workflows']
        if high_energy:
            print(f"\n🔥 High Energy Workflows:")
            for workflow in high_energy[:3]:  # Top 3
                print(f"  Run ID: {workflow['run_id']}")
                print(f"  Energy: {workflow['energy_kwh']} kWh")
                print(f"  Duration: {workflow['duration_minutes']} minutes")
                print(f"  Created: {workflow['created_at']}")
                print()
        else:
            print("\n💚 No high-energy workflows detected yet!")
            
        # Potential savings
        potential = ops['optimization_potential']
        print(f"\n💰 OPTIMIZATION POTENTIAL:")
        print(f"  Optimizable Energy: {potential['total_optimizable_energy_kwh']} kWh")
        print(f"  Potential 20% Savings: {potential['estimated_savings_20_percent']} kWh")
        print(f"  CO2 Reduction Potential: {potential['estimated_co2_reduction_kg']} kg")
        
    except Exception as e:
        print(f"❌ Optimization analysis failed: {e}")

def show_next_steps():
    """Show suggestions for increasing repository activity."""
    print("\n" + "="*60)
    print("🚀 NEXT STEPS FOR FYP EVALUATION")
    print("="*60)
    
    print("\n📈 To increase activity in rjkhatri1/greenops-demo:")
    print("\n1. 🔄 Trigger More Workflows:")
    print("   - Make commits to trigger CI/CD")
    print("   - Create pull requests")
    print("   - Add different workflow types (tests, build, deploy)")
    
    print("\n2. 📝 Add More GitHub Actions:")
    print("   - Create .github/workflows/ci.yml")
    print("   - Add matrix builds for multiple environments")
    print("   - Include linting, testing, security scans")
    
    print("\n3. 🎯 Workflow Examples to Add:")
    print("   - Node.js CI with npm test")
    print("   - Python CI with pytest")
    print("   - Docker build and push")
    print("   - Code quality checks")
    
    print("\n4. 📊 Monitor Energy Impact:")
    print("   - Run this script after each batch of commits")
    print("   - Compare energy consumption across workflow types")
    print("   - Identify optimization opportunities")
    
    print("\n💡 Sample commands to run after setup:")
    print("   python app.py                    # Start API server")
    print("   python load_greenops_data.py     # Refresh data")
    print("   # Access dashboard at http://localhost:3002")

def main():
    """Main execution function."""
    parser = argparse.ArgumentParser(
        description="Load GitHub Actions data specifically from rjkhatri1/greenops-demo"
    )
    parser.add_argument(
        '--days', 
        type=int, 
        default=7,
        help='Number of days to look back for workflows (default: 7)'
    )
    parser.add_argument(
        '--max-runs', 
        type=int, 
        default=50,
        help='Maximum workflow runs to fetch (default: 50)'
    )
    
    args = parser.parse_args()
    
    print("🌱 GreenOps Data Loader - Focus on rjkhatri1 Repository")
    print("="*60)
    print(f"📅 Looking back: {args.days} days")
    print(f"🔢 Max runs: {args.max_runs}")
    
    # Initialize database
    if not setup_database():
        sys.exit(1)
    
    # Load data from greenops-demo repository only
    result = load_greenops_demo_data(days_back=args.days, max_runs=args.max_runs)
    
    if not result:
        print("❌ Data loading failed. Please check your GitHub token and network connection.")
        sys.exit(1)
    
    # Display results
    print(f"\n⏱️  Waiting 2 seconds for database to sync...")
    time.sleep(2)
    
    display_summary()
    display_energy_trends()
    display_optimization_opportunities()
    show_next_steps()
    
    print("\n" + "="*60)
    print("✅ GreenOps Data Loading Complete!")
    print("="*60)
    print(f"\n📊 API Endpoints:")
    print(f"  Summary: http://localhost:5001/api/summary")
    print(f"  Workflows: http://localhost:5001/api/workflows")
    print(f"  Trends: http://localhost:5001/api/energy/trends")
    print(f"\n🌐 Dashboard: http://localhost:3002")

if __name__ == "__main__":
    main()
