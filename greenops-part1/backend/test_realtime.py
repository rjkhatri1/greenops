#!/usr/bin/env python3
"""
Quick test script to verify real-time refresh functionality works.
This simulates what happens when you push commits to trigger workflows.
"""

import time
import requests
import json

def test_realtime_refresh():
    """Test the real-time refresh functionality."""
    
    API_BASE = "http://127.0.0.1:5001"
    
    print("🧪 Testing Real-time Refresh Functionality")
    print("=" * 50)
    
    # Step 1: Get current data
    print("\n1. Getting current workflow count...")
    try:
        response = requests.get(f"{API_BASE}/api/summary?repository=rjkhatri1/greenops-demo")
        if response.status_code == 200:
            current_data = response.json()
            current_count = current_data.get('workflow_summary', {}).get('total_runs', 0)
            print(f"   Current workflows: {current_count}")
        else:
            print(f"   ❌ Error getting current data: {response.status_code}")
            return
    except Exception as e:
        print(f"   ❌ Error connecting to API: {e}")
        return
    
    # Step 2: Trigger refresh from GitHub
    print("\n2. Triggering refresh from GitHub...")
    try:
        response = requests.post(f"{API_BASE}/api/refresh", 
                               headers={'Content-Type': 'application/json'})
        if response.status_code == 200:
            refresh_result = response.json()
            new_records = refresh_result.get('new_records', 0)
            print(f"   ✅ Refresh completed")
            print(f"   📊 New records found: {new_records}")
        else:
            print(f"   ❌ Refresh failed: {response.status_code}")
            print(f"   Response: {response.text}")
    except Exception as e:
        print(f"   ❌ Error during refresh: {e}")
    
    # Step 3: Check updated data
    print("\n3. Checking updated data...")
    time.sleep(2)  # Give it a moment to process
    
    try:
        response = requests.get(f"{API_BASE}/api/summary?repository=rjkhatri1/greenops-demo&t={int(time.time())}")
        if response.status_code == 200:
            updated_data = response.json()
            updated_count = updated_data.get('workflow_summary', {}).get('total_runs', 0)
            print(f"   Updated workflows: {updated_count}")
            
            if updated_count > current_count:
                print(f"   🎉 SUCCESS: Found {updated_count - current_count} new workflows!")
            elif updated_count == current_count:
                print(f"   📊 No new workflows found (this is normal if no new commits were pushed)")
            else:
                print(f"   ⚠️  Workflow count decreased (data might have been reset)")
                
        else:
            print(f"   ❌ Error getting updated data: {response.status_code}")
    except Exception as e:
        print(f"   ❌ Error connecting to API: {e}")
    
    # Step 4: Instructions
    print("\n4. Testing Instructions:")
    print("   📝 To test real-time updates:")
    print("   1. Make a commit and push to rjkhatri1/greenops-demo")
    print("   2. Wait for GitHub Actions to run (1-2 minutes)")
    print("   3. Click 'Force Refresh' button in the frontend")
    print("   4. Watch for the green notification popup!")
    print("\n   🌐 Frontend should be running on http://localhost:3000")
    print("   🔌 Backend should be running on http://localhost:5001")

if __name__ == "__main__":
    test_realtime_refresh()
