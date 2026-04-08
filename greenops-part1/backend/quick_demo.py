#!/usr/bin/env python3
"""
Quick Demo for GreenOps FYP Part 1
===================================

Fast data loading and demonstration script.
"""

import os
import sys
import time
from datetime import datetime

# Add the current directory to Python path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from models import init_db
from fetchers.fetch_github import fetch_and_store_workflows
from analytics.metrics import compute_summary

def quick_demo():
    """Run a quick demonstration with minimal data."""
    
    print("🚀 GreenOps Quick Demo - FYP Part 1")
    print("="*40)
    
    # Setup database
    print("🔧 Setting up database...")
    init_db()
    print("✅ Database ready")
    
    # Load data from your configured repo only
    print("\n📦 Loading data from your repository...")
    try:
        result = fetch_and_store_workflows(
            repo_list=None,  # Use configured repo
            days_back=7,     # Just 7 days
            max_runs_per_repo=10,  # Limit to 10 runs
            fast_mode=True   # Skip detailed job fetching
        )
        print(f"✅ {result['message']}")
    except Exception as e:
        print(f"❌ Error: {e}")
        return
    
    # Show summary
    print("\n📊 Quick Analysis:")
    try:
        summary = compute_summary()
        ws = summary['workflow_summary']
        es = summary['energy_summary']
        
        print(f"Total Runs: {ws['total_runs']}")
        print(f"Success Rate: {ws['success_rate']}%")
        print(f"Energy Consumed: {es['total_energy_kwh']:.4f} kWh")
        print(f"CO2 Emissions: {es['total_co2_kg']:.4f} kg")
        
        if summary['repository_breakdown']:
            print(f"\nRepositories:")
            for repo in summary['repository_breakdown']:
                print(f"  📂 {repo['repository']}: {repo['run_count']} runs")
                
    except Exception as e:
        print(f"❌ Analysis error: {e}")
    
    print(f"\n🎉 Demo complete! Start the API with: python app.py")

if __name__ == "__main__":
    quick_demo()
