# backend/fetchers/fetch_github.py
import os
import requests
import time
from dotenv import load_dotenv
from sqlalchemy.orm import sessionmaker
from models import engine, GitHubWorkflowRun
from datetime import datetime, timedelta

load_dotenv()
Session = sessionmaker(bind=engine)

def fetch_and_store_workflows(repo_list=None, days_back=7, max_runs_per_repo=20, fast_mode=True):
    """
    Fetch GitHub Actions workflow runs and save to database (optimized version).
    
    Args:
        repo_list: List of repos in format ['owner/repo1', 'owner/repo2'] or None for single repo
        days_back: Number of days to look back for workflow runs
        max_runs_per_repo: Maximum number of runs to fetch per repository
        fast_mode: If True, skip detailed job fetching to speed up the process
    """
    token = os.getenv("GITHUB_TOKEN")
    
    if not token:
        raise ValueError("GITHUB_TOKEN environment variable is required")
    
    headers = {
        "Authorization": f"token {token}",
        "Accept": "application/vnd.github.v3+json"
    }
    
    # Handle multiple repositories or single repo
    if repo_list:
        repositories = repo_list
    else:
        owner = os.getenv("GITHUB_OWNER")
        repo = os.getenv("GITHUB_REPO")
        if not all([owner, repo]):
            raise ValueError("Missing GITHUB_OWNER/GITHUB_REPO or provide repo_list")
        repositories = [f"{owner}/{repo}"]
    
    session = Session()
    total_new_records = 0
    
    # Calculate date filter
    since_date = datetime.utcnow() - timedelta(days=days_back)
    since_str = since_date.strftime('%Y-%m-%dT%H:%M:%SZ')
    
    try:
        for repository in repositories:
            print(f"📂 Fetching data for repository: {repository}")
            repo_records = 0
            
            # Fetch only the first page to speed things up
            url = f"https://api.github.com/repos/{repository}/actions/runs"
            params = {
                'page': 1,
                'per_page': min(max_runs_per_repo, 50),  # Limit to speed up
                'created': f'>{since_str}'
            }
            
            try:
                r = requests.get(url, headers=headers, params=params, timeout=10)
                if r.status_code == 403:  # Rate limit
                    print(f"⚠️  Rate limit hit for {repository}, skipping...")
                    continue
                elif r.status_code == 404:
                    print(f"⚠️  Repository {repository} not found or no access, skipping...")
                    continue
                elif r.status_code != 200:
                    print(f"⚠️  API error for {repository}: {r.status_code}, skipping...")
                    continue
                
                data = r.json()
                runs = data.get("workflow_runs", [])
                
                if not runs:
                    print(f"   No recent runs found for {repository}")
                    continue
                
                # Process runs quickly
                print(f"   Processing {len(runs[:max_runs_per_repo])} runs...", end="")
                for i, run in enumerate(runs[:max_runs_per_repo]):
                    try:
                        new_record = process_workflow_run_fast(session, repository, run, fast_mode)
                        if new_record:
                            repo_records += 1
                            total_new_records += 1
                        
                        # Show progress
                        if (i + 1) % 5 == 0 or i == len(runs[:max_runs_per_repo]) - 1:
                            print(f" {i+1}/{len(runs[:max_runs_per_repo])}", end="")
                            
                    except Exception as e:
                        print(f"   ⚠️  Error processing run {run.get('id')}: {e}")
                        continue
                
                print(f"\n   ✅ Added {repo_records} new records from {repository}")
                
            except requests.RequestException as e:
                print(f"   ❌ Network error for {repository}: {e}")
                continue
        
        session.commit()
        
    finally:
        session.close()
    
    return {
        "total_new_records": total_new_records,
        "message": f"Fetched and stored {total_new_records} new workflow runs from {len(repositories)} repositories.",
        "repositories_processed": repositories,
        "days_back": days_back
    }

def process_workflow_run_fast(session, repository, run, fast_mode=True):
    """Process a single workflow run quickly without fetching detailed job information."""
    
    # Check if run already exists
    existing = session.query(GitHubWorkflowRun).filter_by(run_id=str(run["id"])).first()
    if existing:
        return False
    
    # Calculate basic energy metrics without fetching jobs
    energy_metrics = calculate_basic_energy_metrics(run)
    
    # Create minimal enhanced details
    enhanced_details = {
        **run,
        "repository": repository,
        "jobs": [],  # Skip job fetching in fast mode
        "energy_metrics": energy_metrics,
        "runner_info": [],
        "duration_minutes": calculate_duration(run),
        "billing_duration_minutes": energy_metrics.get("total_duration_minutes", 0)
    }
    
    record = GitHubWorkflowRun(
        run_id=str(run["id"]),
        created_at=datetime.fromisoformat(run["created_at"].replace("Z", "+00:00")),
        status=run.get("status"),
        conclusion=run.get("conclusion"),
        details=enhanced_details,
        repository=repository,
        duration_minutes=energy_metrics.get("total_duration_minutes", 0),
        estimated_energy_kwh=energy_metrics.get("estimated_energy_kwh", 0),
        estimated_co2_kg=energy_metrics.get("estimated_co2_kg", 0),
        job_count=energy_metrics.get("job_count", 1)  # Assume 1 job if unknown
    )
    
    session.add(record)
    return True

def calculate_basic_energy_metrics(run):
    """Calculate basic energy consumption estimates from workflow run data only."""
    
    # Calculate duration from workflow run times
    total_duration_seconds = 0
    if run.get("created_at") and run.get("updated_at"):
        try:
            start = datetime.fromisoformat(run["created_at"].replace("Z", "+00:00"))
            end = datetime.fromisoformat(run["updated_at"].replace("Z", "+00:00"))
            total_duration_seconds = (end - start).total_seconds()
        except:
            # Fallback to typical duration
            total_duration_seconds = 300  # 5 minutes default
    
    # Simplified energy calculation (basic estimation)
    # Assume 1 job with 2 CPU cores, 50W per core
    estimated_kwh = (total_duration_seconds / 3600) * 0.1  # 0.1 kWh per hour assumption
    
    # Estimated CO2 (using global average grid emission factor)
    co2_factor_kg_per_kwh = 0.45  # Global average
    estimated_co2_kg = estimated_kwh * co2_factor_kg_per_kwh
    
    return {
        "total_duration_seconds": total_duration_seconds,
        "total_duration_minutes": round(total_duration_seconds / 60, 2),
        "estimated_energy_kwh": round(estimated_kwh, 6),
        "estimated_co2_kg": round(estimated_co2_kg, 6),
        "runner_types": ["github-hosted"],  # Default assumption
        "job_count": 1  # Default assumption
    }
    """Process a single workflow run and fetch additional details."""
    
    # Check if run already exists
    existing = session.query(GitHubWorkflowRun).filter_by(run_id=str(run["id"])).first()
    if existing:
        return False
    
    # Fetch additional run details including jobs
    run_details = fetch_run_details(run["id"], repository, headers)
    
    # Calculate energy-related metrics
    energy_metrics = calculate_energy_metrics(run, run_details)
    
    # Enhance run data with additional metrics
    enhanced_details = {
        **run,
        "repository": repository,
        "jobs": run_details.get("jobs", []),
        "energy_metrics": energy_metrics,
        "runner_info": extract_runner_info(run_details.get("jobs", [])),
        "duration_minutes": calculate_duration(run),
        "billing_duration_minutes": calculate_billing_duration(run_details.get("jobs", []))
    }
    
    record = GitHubWorkflowRun(
        run_id=str(run["id"]),
        created_at=datetime.fromisoformat(run["created_at"].replace("Z", "+00:00")),
        status=run.get("status"),
        conclusion=run.get("conclusion"),
        details=enhanced_details,
        repository=repository,
        duration_minutes=energy_metrics.get("total_duration_minutes", 0),
        estimated_energy_kwh=energy_metrics.get("estimated_energy_kwh", 0),
        estimated_co2_kg=energy_metrics.get("estimated_co2_kg", 0),
        job_count=energy_metrics.get("job_count", 0)
    )
    
    session.add(record)
    return True

def fetch_run_details(run_id, repository, headers):
    """Fetch detailed information about a workflow run including jobs."""
    try:
        # Fetch jobs for this run
        jobs_url = f"https://api.github.com/repos/{repository}/actions/runs/{run_id}/jobs"
        jobs_response = requests.get(jobs_url, headers=headers)
        
        if jobs_response.status_code == 200:
            return jobs_response.json()
        else:
            print(f"Failed to fetch jobs for run {run_id}: {jobs_response.status_code}")
            return {"jobs": []}
            
    except Exception as e:
        print(f"Error fetching run details for {run_id}: {e}")
        return {"jobs": []}

def calculate_energy_metrics(run, run_details):
    """Calculate estimated energy consumption and carbon footprint."""
    jobs = run_details.get("jobs", [])
    
    total_duration_seconds = 0
    runner_types = []
    
    for job in jobs:
        if job.get("started_at") and job.get("completed_at"):
            start = datetime.fromisoformat(job["started_at"].replace("Z", "+00:00"))
            end = datetime.fromisoformat(job["completed_at"].replace("Z", "+00:00"))
            duration = (end - start).total_seconds()
            total_duration_seconds += duration
            
            # Extract runner info
            runner_name = job.get("runner_name", "unknown")
            runner_types.append(runner_name)
    
    # Simplified energy calculation (to be refined with real cloud data)
    # Assumptions: average runner consumes ~2 CPU cores, ~50W per core
    estimated_kwh = (total_duration_seconds / 3600) * 0.1  # 0.1 kWh per hour assumption
    
    # Estimated CO2 (using global average grid emission factor)
    co2_factor_kg_per_kwh = 0.45  # Global average
    estimated_co2_kg = estimated_kwh * co2_factor_kg_per_kwh
    
    return {
        "total_duration_seconds": total_duration_seconds,
        "total_duration_minutes": round(total_duration_seconds / 60, 2),
        "estimated_energy_kwh": round(estimated_kwh, 6),
        "estimated_co2_kg": round(estimated_co2_kg, 6),
        "runner_types": list(set(runner_types)),
        "job_count": len(jobs)
    }

def extract_runner_info(jobs):
    """Extract runner information from jobs."""
    runners = []
    for job in jobs:
        runner_info = {
            "runner_id": job.get("runner_id"),
            "runner_name": job.get("runner_name"),
            "runner_group_id": job.get("runner_group_id"),
            "runner_group_name": job.get("runner_group_name"),
            "labels": job.get("labels", [])
        }
        runners.append(runner_info)
    return runners

def calculate_duration(run):
    """Calculate workflow run duration in minutes."""
    if run.get("created_at") and run.get("updated_at"):
        start = datetime.fromisoformat(run["created_at"].replace("Z", "+00:00"))
        end = datetime.fromisoformat(run["updated_at"].replace("Z", "+00:00"))
        return round((end - start).total_seconds() / 60, 2)
    return 0

def calculate_billing_duration(jobs):
    """Calculate billable duration based on job execution times."""
    total_minutes = 0
    for job in jobs:
        if job.get("started_at") and job.get("completed_at"):
            start = datetime.fromisoformat(job["started_at"].replace("Z", "+00:00"))
            end = datetime.fromisoformat(job["completed_at"].replace("Z", "+00:00"))
            # GitHub Actions bills in 1-minute increments, minimum 1 minute
            duration_minutes = max(1, round((end - start).total_seconds() / 60))
            total_minutes += duration_minutes
    return total_minutes

def fetch_popular_repositories(language="python", count=10):
    """
    Fetch popular repositories for testing data collection.
    This can be used to get sample data from various repositories.
    """
    token = os.getenv("GITHUB_TOKEN")
    if not token:
        raise ValueError("GITHUB_TOKEN is required")
    
    headers = {"Authorization": f"token {token}"}
    
    # Search for popular repositories with GitHub Actions
    search_url = "https://api.github.com/search/repositories"
    params = {
        'q': f'language:{language} stars:>100',
        'sort': 'stars',
        'order': 'desc',
        'per_page': count
    }
    
    response = requests.get(search_url, headers=headers, params=params)
    if response.status_code != 200:
        raise Exception(f"GitHub search API error: {response.status_code}")
    
    repos = response.json().get('items', [])
    repo_list = [f"{repo['owner']['login']}/{repo['name']}" for repo in repos]
    
    return repo_list

