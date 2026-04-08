# backend/api/routes.py
from flask import Blueprint, jsonify, request
from dotenv import load_dotenv
from sqlalchemy.orm import sessionmaker
from fetchers.fetch_github import fetch_and_store_workflows, fetch_popular_repositories
from analytics.metrics import compute_summary, get_energy_trends, get_optimization_opportunities
from models import engine, GitHubWorkflowRun, CloudRegionData, EnergyOptimization
from datetime import datetime

load_dotenv()

api = Blueprint("api", __name__, url_prefix="/api")
Session = sessionmaker(bind=engine)

@api.route("/fetch/github", methods=["POST"])
def api_fetch_github():
    """Fetch GitHub workflow data with optional parameters."""
    try:
        data = request.get_json() or {}
        repo_list = data.get("repositories")  # Optional: specific repos
        days_back = data.get("days_back", 30)  # Optional: how far back to fetch
        
        result = fetch_and_store_workflows(repo_list=repo_list, days_back=days_back)
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    return jsonify(result), 200

@api.route("/refresh", methods=["POST"])
def api_refresh():
    """Refresh data for any specified repository in real-time."""
    try:
        data = request.get_json() or {}
        
        # Get repository from request, default to greenops-demo
        repository = data.get("repository", "rjkhatri1/greenops-demo")
        days_back = data.get("days_back", 1)
        max_runs = data.get("max_runs", 10)
        
        # Validate repository format (owner/repo)
        if "/" not in repository:
            return jsonify({"error": "Repository must be in format 'owner/repo'"}), 400
        
        # Fetch latest data with more recent lookback for real-time updates
        result = fetch_and_store_workflows(
            repo_list=[repository],
            days_back=days_back,  # Look back specified days for fresh commits
            max_runs_per_repo=max_runs,  # Fetch up to specified recent runs
            fast_mode=True
        )
        
        if result is None:
            return jsonify({"error": "Failed to fetch data"}), 500
            
        return jsonify({
            "success": True,
            "message": f"Refreshed data for {repository}",
            "repository": repository,
            "new_records": result.get('total_new_records', 0),
            "timestamp": datetime.utcnow().isoformat()
        })
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@api.route("/fetch/popular-repos", methods=["GET"])
def api_fetch_popular_repos():
    """Get a list of popular repositories for data collection."""
    try:
        language = request.args.get("language", "python")
        count = int(request.args.get("count", 10))
        
        repos = fetch_popular_repositories(language=language, count=count)
        return jsonify({"repositories": repos})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@api.route("/workflows", methods=["GET"])
def api_list_workflows():
    """List workflows with pagination and filtering."""
    try:
        page = int(request.args.get("page", 1))
        per_page = min(int(request.args.get("per_page", 25)), 100)  # Max 100 per page
        repository = request.args.get("repository")
        status = request.args.get("status")
        conclusion = request.args.get("conclusion")
    except ValueError:
        return jsonify({"error": "Invalid pagination parameters"}), 400

    offset = (page - 1) * per_page
    session = Session()
    
    try:
        query = session.query(GitHubWorkflowRun).order_by(GitHubWorkflowRun.created_at.desc())
        
        # Apply filters
        if repository:
            query = query.filter(GitHubWorkflowRun.repository == repository)
        if status:
            query = query.filter(GitHubWorkflowRun.status == status)
        if conclusion:
            query = query.filter(GitHubWorkflowRun.conclusion == conclusion)
        
        total = query.count()
        rows = query.offset(offset).limit(per_page).all()
        
        items = []
        for r in rows:
            item = {
                "id": r.id,
                "run_id": r.run_id,
                "repository": r.repository,
                "created_at": r.created_at.isoformat() if r.created_at else None,
                "status": r.status,
                "conclusion": r.conclusion,
                "duration_minutes": r.duration_minutes,
                "estimated_energy_kwh": r.estimated_energy_kwh,
                "estimated_co2_kg": r.estimated_co2_kg,
                "job_count": r.job_count
            }
            items.append(item)
        
        return jsonify({
            "page": page,
            "per_page": per_page,
            "total": total,
            "total_pages": (total + per_page - 1) // per_page,
            "items": items
        })
    finally:
        session.close()

@api.route("/workflows/<int:workflow_id>", methods=["GET"])
def api_get_workflow(workflow_id):
    """Get detailed workflow information."""
    session = Session()
    try:
        r = session.query(GitHubWorkflowRun).filter_by(id=workflow_id).first()
        if not r:
            return jsonify({"error": "Workflow not found"}), 404
        
        return jsonify({
            "id": r.id,
            "run_id": r.run_id,
            "repository": r.repository,
            "created_at": r.created_at.isoformat() if r.created_at else None,
            "status": r.status,
            "conclusion": r.conclusion,
            "duration_minutes": r.duration_minutes,
            "estimated_energy_kwh": r.estimated_energy_kwh,
            "estimated_co2_kg": r.estimated_co2_kg,
            "job_count": r.job_count,
            "details": r.details
        })
    finally:
        session.close()

@api.route("/summary", methods=["GET"])
def api_summary():
    """Get comprehensive summary statistics."""
    try:
        repository = request.args.get("repository")  # Filter by specific repository
        summary = compute_summary(repository=repository)
        return jsonify(summary)
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@api.route("/energy/trends", methods=["GET"])
def api_energy_trends():
    """Get energy consumption trends over time."""
    try:
        days = int(request.args.get("days", 30))
        repository = request.args.get("repository")  # Filter by specific repository
        trends = get_energy_trends(days=days, repository=repository)
        return jsonify(trends)
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@api.route("/energy/optimization", methods=["GET"])
def api_optimization_opportunities():
    """Get energy optimization opportunities."""
    try:
        repository = request.args.get("repository")  # Filter by specific repository
        opportunities = get_optimization_opportunities(repository=repository)
        return jsonify(opportunities)
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@api.route("/repositories", methods=["GET"])
def api_list_repositories():
    """Get list of repositories with workflow data."""
    session = Session()
    try:
        repos = session.query(GitHubWorkflowRun.repository).distinct().all()
        repo_list = [repo[0] for repo in repos if repo[0]]
        return jsonify({"repositories": repo_list})
    finally:
        session.close()

@api.route("/repositories", methods=["POST"])
def api_add_repository():
    """Add a new repository for monitoring."""
    try:
        data = request.get_json() or {}
        repository = data.get("repository")
        days_back = data.get("days_back", 7)
        max_runs = data.get("max_runs", 20)
        
        if not repository:
            return jsonify({"error": "Repository is required"}), 400
            
        # Validate repository format
        if "/" not in repository:
            return jsonify({"error": "Repository must be in format 'owner/repo'"}), 400
        
        # Fetch data for the new repository
        result = fetch_and_store_workflows(
            repo_list=[repository],
            days_back=days_back,
            max_runs_per_repo=max_runs,
            fast_mode=True
        )
        
        if result is None:
            return jsonify({"error": "Failed to fetch repository data"}), 500
        
        return jsonify({
            "success": True,
            "message": f"Successfully added repository {repository}",
            "repository": repository,
            "new_records": result.get('total_new_records', 0),
            "timestamp": datetime.utcnow().isoformat()
        })
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@api.route("/health", methods=["GET"])
def api_health():
    """API health check."""
    session = Session()
    try:
        # Test database connection
        count = session.query(GitHubWorkflowRun).count()
        return jsonify({
            "status": "healthy",
            "database": "connected",
            "total_workflow_runs": count,
            "timestamp": datetime.utcnow().isoformat()
        })
    except Exception as e:
        return jsonify({
            "status": "unhealthy",
            "database": "disconnected",
            "error": str(e),
            "timestamp": datetime.utcnow().isoformat()
        }), 503
    finally:
        session.close()

@api.route("/analytics/compare-modes", methods=["GET"])
def api_compare_modes():
    """Compare baseline vs optimized pipeline runs to verify energy savings."""
    try:
        from analytics.metrics import get_baseline_vs_optimized_comparison
        repository = request.args.get("repository")
        comparison = get_baseline_vs_optimized_comparison(repository=repository)
        return jsonify(comparison)
    except Exception as e:
        return jsonify({"error": str(e)}), 500
