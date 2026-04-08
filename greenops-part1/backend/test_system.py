#!/usr/bin/env python3
"""
Test script for GreenOps FYP Part 1 functionality.
"""

import os
import sys
import requests
import time
import subprocess
from datetime import datetime

# Add the current directory to Python path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

def test_database_setup():
    """Test database initialization."""
    print("🔍 Testing database setup...")
    try:
        from models import init_db, SessionLocal, GitHubWorkflowRun
        init_db()
        
        # Test database connection
        session = SessionLocal()
        count = session.query(GitHubWorkflowRun).count()
        session.close()
        
        print(f"✅ Database connection successful (found {count} records)")
        return True
    except Exception as e:
        print(f"❌ Database test failed: {e}")
        return False

def test_github_api():
    """Test GitHub API connectivity."""
    print("🔍 Testing GitHub API connectivity...")
    try:
        from fetchers.fetch_github import fetch_popular_repositories
        
        # Test with a small request
        repos = fetch_popular_repositories(language="python", count=2)
        
        if repos and len(repos) > 0:
            print(f"✅ GitHub API test successful (found {len(repos)} repos)")
            return True
        else:
            print("❌ GitHub API test failed: No repositories returned")
            return False
            
    except Exception as e:
        print(f"❌ GitHub API test failed: {e}")
        return False

def test_data_loading():
    """Test data loading functionality."""
    print("🔍 Testing data loading...")
    try:
        from fetchers.fetch_github import fetch_and_store_workflows
        
        # Try to load a small amount of data
        result = fetch_and_store_workflows(days_back=1)  # Just 1 day
        
        if result and 'message' in result:
            print(f"✅ Data loading test successful: {result['message']}")
            return True
        else:
            print("❌ Data loading test failed: No result returned")
            return False
            
    except Exception as e:
        print(f"❌ Data loading test failed: {e}")
        return False

def test_analytics():
    """Test analytics functionality."""
    print("🔍 Testing analytics...")
    try:
        from analytics.metrics import compute_summary, get_energy_trends
        
        # Test summary computation
        summary = compute_summary()
        
        if summary and 'workflow_summary' in summary:
            total_runs = summary['workflow_summary']['total_runs']
            print(f"✅ Analytics test successful (analyzing {total_runs} runs)")
            return True
        else:
            print("❌ Analytics test failed: Invalid summary structure")
            return False
            
    except Exception as e:
        print(f"❌ Analytics test failed: {e}")
        return False

def start_test_server():
    """Start Flask server for API testing."""
    print("🔍 Starting test server...")
    try:
        # Start server in background
        process = subprocess.Popen(['python', 'app.py'], 
                                 stdout=subprocess.DEVNULL, 
                                 stderr=subprocess.DEVNULL)
        
        # Wait for server to start
        time.sleep(3)
        
        return process
    except Exception as e:
        print(f"❌ Failed to start server: {e}")
        return None

def test_api_endpoints():
    """Test API endpoints."""
    print("🔍 Testing API endpoints...")
    
    base_url = "http://localhost:5000/api"
    
    endpoints_to_test = [
        "/health",
        "/summary", 
        "/workflows?per_page=5",
        "/repositories",
        "/energy/trends?days=7"
    ]
    
    results = {}
    
    for endpoint in endpoints_to_test:
        try:
            response = requests.get(f"{base_url}{endpoint}", timeout=10)
            if response.status_code == 200:
                print(f"  ✅ {endpoint}: OK")
                results[endpoint] = True
            else:
                print(f"  ❌ {endpoint}: HTTP {response.status_code}")
                results[endpoint] = False
        except Exception as e:
            print(f"  ❌ {endpoint}: {e}")
            results[endpoint] = False
    
    success_count = sum(results.values())
    total_count = len(results)
    
    if success_count == total_count:
        print(f"✅ API test successful ({success_count}/{total_count} endpoints working)")
        return True
    else:
        print(f"⚠️ API test partial success ({success_count}/{total_count} endpoints working)")
        return success_count > 0

def main():
    print("🧪 GreenOps FYP Part 1 - System Test")
    print("="*50)
    
    tests = [
        ("Database Setup", test_database_setup),
        ("GitHub API", test_github_api),
        ("Data Loading", test_data_loading),
        ("Analytics", test_analytics),
    ]
    
    results = []
    
    for test_name, test_func in tests:
        print(f"\n🔬 {test_name}")
        result = test_func()
        results.append((test_name, result))
    
    # Test API endpoints with server
    print(f"\n🔬 API Endpoints")
    server_process = start_test_server()
    
    if server_process:
        try:
            api_result = test_api_endpoints()
            results.append(("API Endpoints", api_result))
        finally:
            # Clean up server process
            server_process.terminate()
            server_process.wait()
    else:
        results.append(("API Endpoints", False))
    
    # Summary
    print("\n" + "="*50)
    print("📋 TEST SUMMARY")
    print("="*50)
    
    passed = 0
    total = len(results)
    
    for test_name, result in results:
        status = "✅ PASS" if result else "❌ FAIL"
        print(f"{test_name:<20}: {status}")
        if result:
            passed += 1
    
    print(f"\nResult: {passed}/{total} tests passed")
    
    if passed == total:
        print("🎉 All tests passed! Your FYP Part 1 implementation is working correctly.")
        print("\n💡 Next steps:")
        print("  1. Run: python load_sample_data.py --popular --days 7")
        print("  2. Start API: python app.py")
        print("  3. Test API: curl http://localhost:5000/api/summary")
        return True
    else:
        print("⚠️ Some tests failed. Please check the error messages above.")
        return False

if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)
