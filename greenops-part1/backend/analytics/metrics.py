# backend/analytics/metrics.py
from sqlalchemy.orm import sessionmaker
from sqlalchemy import func, and_
from models import engine, GitHubWorkflowRun, CloudRegionData, EnergyOptimization
from datetime import datetime, timedelta

Session = sessionmaker(bind=engine)

def compute_summary(repository=None):
    """Compute comprehensive workflow summary statistics including energy metrics."""
    session = Session()
    try:
        # Base query with optional repository filter
        base_query = session.query(GitHubWorkflowRun)
        if repository:
            base_query = base_query.filter(GitHubWorkflowRun.repository == repository)
        
        # Basic workflow statistics
        total = base_query.count()
        success = base_query.filter_by(conclusion="success").count()
        failed = base_query.filter_by(conclusion="failure").count()
        running = base_query.filter_by(status="in_progress").count()
        
        # Success rate
        success_rate = round((success / total) * 100, 2) if total > 0 else 0
        
        # Recent activity (last 7 days)
        seven_days_ago = datetime.utcnow() - timedelta(days=7)
        recent_query = base_query.filter(GitHubWorkflowRun.created_at >= seven_days_ago)
        recent = recent_query.count()
        
        # Energy metrics
        energy_stats = session.query(
            func.sum(GitHubWorkflowRun.estimated_energy_kwh).label('total_energy'),
            func.sum(GitHubWorkflowRun.estimated_co2_kg).label('total_co2'),
            func.avg(GitHubWorkflowRun.duration_minutes).label('avg_duration'),
            func.sum(GitHubWorkflowRun.duration_minutes).label('total_duration')
        ).filter(GitHubWorkflowRun.estimated_energy_kwh.isnot(None))
        
        if repository:
            energy_stats = energy_stats.filter(GitHubWorkflowRun.repository == repository)
        
        energy_stats = energy_stats.first()
        
        # Recent energy metrics (last 7 days)
        recent_energy = session.query(
            func.sum(GitHubWorkflowRun.estimated_energy_kwh).label('recent_energy'),
            func.sum(GitHubWorkflowRun.estimated_co2_kg).label('recent_co2')
        ).filter(
            and_(
                GitHubWorkflowRun.created_at >= seven_days_ago,
                GitHubWorkflowRun.estimated_energy_kwh.isnot(None)
            )
        )
        
        if repository:
            recent_energy = recent_energy.filter(GitHubWorkflowRun.repository == repository)
            
        recent_energy = recent_energy.first()
        
        # Repository breakdown (only if not filtering by specific repository)
        repo_stats = []
        if not repository:
            repo_stats_query = session.query(
                GitHubWorkflowRun.repository,
                func.count(GitHubWorkflowRun.id).label('run_count'),
                func.sum(GitHubWorkflowRun.estimated_energy_kwh).label('total_energy'),
                func.avg(GitHubWorkflowRun.duration_minutes).label('avg_duration')
            ).filter(GitHubWorkflowRun.repository.isnot(None)).group_by(
                GitHubWorkflowRun.repository
            ).all()
            repo_stats = repo_stats_query
        else:
            # If filtering by repository, show only that repository
            repo_stats_query = session.query(
                GitHubWorkflowRun.repository,
                func.count(GitHubWorkflowRun.id).label('run_count'),
                func.sum(GitHubWorkflowRun.estimated_energy_kwh).label('total_energy'),
                func.avg(GitHubWorkflowRun.duration_minutes).label('avg_duration')
            ).filter(GitHubWorkflowRun.repository == repository).group_by(
                GitHubWorkflowRun.repository
            ).all()
            repo_stats = repo_stats_query
        
        return {
            "workflow_summary": {
                "total_runs": total,
                "success_runs": success,
                "failed_runs": failed,
                "running_runs": running,
                "success_rate": success_rate,
                "recent_7_days": recent
            },
            "energy_summary": {
                "total_energy_kwh": round(energy_stats.total_energy or 0, 6),
                "total_co2_kg": round(energy_stats.total_co2 or 0, 6),
                "avg_duration_minutes": round(energy_stats.avg_duration or 0, 2),
                "total_duration_hours": round((energy_stats.total_duration or 0) / 60, 2),
                "recent_energy_kwh": round(recent_energy.recent_energy or 0, 6),
                "recent_co2_kg": round(recent_energy.recent_co2 or 0, 6)
            },
            "repository_breakdown": [
                {
                    "repository": repo.repository,
                    "run_count": repo.run_count,
                    "total_energy_kwh": round(repo.total_energy or 0, 6),
                    "avg_duration_minutes": round(repo.avg_duration or 0, 2)
                }
                for repo in repo_stats
            ]
        }
    finally:
        session.close()

def get_energy_trends(days=30, repository=None):
    """Get energy consumption trends over time."""
    session = Session()
    try:
        since_date = datetime.utcnow() - timedelta(days=days)
        
        # Daily energy consumption with optional repository filter
        daily_stats_query = session.query(
            func.date(GitHubWorkflowRun.created_at).label('date'),
            func.count(GitHubWorkflowRun.id).label('runs'),
            func.sum(GitHubWorkflowRun.estimated_energy_kwh).label('energy'),
            func.sum(GitHubWorkflowRun.estimated_co2_kg).label('co2'),
            func.sum(GitHubWorkflowRun.duration_minutes).label('duration')
        ).filter(
            and_(
                GitHubWorkflowRun.created_at >= since_date,
                GitHubWorkflowRun.estimated_energy_kwh.isnot(None)
            )
        )
        
        # Add repository filter if specified
        if repository:
            daily_stats_query = daily_stats_query.filter(GitHubWorkflowRun.repository == repository)
        
        daily_stats = daily_stats_query.group_by(func.date(GitHubWorkflowRun.created_at)).all()
        
        return {
            "daily_trends": [
                {
                    "date": str(stat.date) if stat.date else None,
                    "runs": stat.runs,
                    "energy_kwh": round(stat.energy or 0, 6),
                    "co2_kg": round(stat.co2 or 0, 6),
                    "duration_hours": round((stat.duration or 0) / 60, 2)
                }
                for stat in daily_stats
            ]
        }
    finally:
        session.close()

def get_optimization_opportunities(repository=None):
    """Identify potential energy optimization opportunities."""
    session = Session()
    try:
        # Base queries with optional repository filter
        high_energy_query = session.query(GitHubWorkflowRun).filter(
            GitHubWorkflowRun.estimated_energy_kwh > 0.1  # Above 0.1 kWh threshold
        )
        
        long_running_query = session.query(GitHubWorkflowRun).filter(
            GitHubWorkflowRun.duration_minutes > 60  # Above 1 hour
        )
        
        optimizable_query = session.query(
            func.sum(GitHubWorkflowRun.estimated_energy_kwh)
        ).filter(GitHubWorkflowRun.estimated_energy_kwh > 0.05)
        
        # Add repository filter if specified
        if repository:
            high_energy_query = high_energy_query.filter(GitHubWorkflowRun.repository == repository)
            long_running_query = long_running_query.filter(GitHubWorkflowRun.repository == repository)
            optimizable_query = optimizable_query.filter(GitHubWorkflowRun.repository == repository)
        
        # Execute queries
        high_energy_runs = high_energy_query.order_by(GitHubWorkflowRun.estimated_energy_kwh.desc()).limit(10).all()
        long_running = long_running_query.order_by(GitHubWorkflowRun.duration_minutes.desc()).limit(10).all()
        total_optimizable_energy = optimizable_query.scalar() or 0
        
        return {
            "high_energy_workflows": [
                {
                    "run_id": run.run_id,
                    "repository": run.repository,
                    "energy_kwh": run.estimated_energy_kwh,
                    "co2_kg": run.estimated_co2_kg,
                    "duration_minutes": run.duration_minutes,
                    "created_at": run.created_at.isoformat() if run.created_at else None
                }
                for run in high_energy_runs
            ],
            "long_running_workflows": [
                {
                    "run_id": run.run_id,
                    "repository": run.repository,
                    "duration_minutes": run.duration_minutes,
                    "energy_kwh": run.estimated_energy_kwh,
                    "created_at": run.created_at.isoformat() if run.created_at else None
                }
                for run in long_running
            ],
            "optimization_potential": {
                "total_optimizable_energy_kwh": round(total_optimizable_energy, 6),
                "estimated_savings_20_percent": round(total_optimizable_energy * 0.2, 6),
                "estimated_co2_reduction_kg": round(total_optimizable_energy * 0.2 * 0.45, 6)
            }
        }
    finally:
        session.close()

def get_baseline_vs_optimized_comparison(repository=None):
    """Compare baseline vs optimized pipeline runs to verify energy savings."""
    session = Session()
    try:
        query = session.query(
            GitHubWorkflowRun.optimization_mode,
            func.count(GitHubWorkflowRun.id).label('runs'),
            func.avg(GitHubWorkflowRun.duration_minutes).label('avg_duration'),
            func.avg(GitHubWorkflowRun.estimated_energy_kwh).label('avg_energy'),
            func.avg(GitHubWorkflowRun.estimated_co2_kg).label('avg_co2')
        ).filter(GitHubWorkflowRun.estimated_energy_kwh.isnot(None))

        if repository:
            query = query.filter(GitHubWorkflowRun.repository == repository)
            
        results = query.group_by(GitHubWorkflowRun.optimization_mode).all()
        
        baseline_stats = {"runs": 0, "avg_duration": 0, "avg_energy": 0, "avg_co2": 0}
        optimized_stats = {"runs": 0, "avg_duration": 0, "avg_energy": 0, "avg_co2": 0}
        
        for row in results:
            mode = row.optimization_mode or "baseline"
            stats = {
                "runs": row.runs,
                "avg_duration": round(row.avg_duration or 0, 2),
                "avg_energy": round(row.avg_energy or 0, 6),
                "avg_co2": round(row.avg_co2 or 0, 6)
            }
            if mode == "optimized":
                optimized_stats = stats
            else:
                baseline_stats = stats
                
        # Calculate reductions
        energy_reduction_pct = 0
        co2_reduction_pct = 0
        duration_change_pct = 0
        
        if baseline_stats["avg_energy"] > 0 and optimized_stats["runs"] > 0:
            energy_reduction_pct = round(((baseline_stats["avg_energy"] - optimized_stats["avg_energy"]) / baseline_stats["avg_energy"]) * 100, 2)
            co2_reduction_pct = round(((baseline_stats["avg_co2"] - optimized_stats["avg_co2"]) / baseline_stats["avg_co2"]) * 100, 2)
            
        if baseline_stats["avg_duration"] > 0 and optimized_stats["runs"] > 0:
            duration_change_pct = round(((optimized_stats["avg_duration"] - baseline_stats["avg_duration"]) / baseline_stats["avg_duration"]) * 100, 2)
            
        return {
            "baseline": baseline_stats,
            "optimized": optimized_stats,
            "comparison": {
                "energy_reduction_pct": energy_reduction_pct,
                "co2_reduction_pct": co2_reduction_pct,
                "duration_change_pct": duration_change_pct,
                "is_target_met": energy_reduction_pct >= 10.0
            }
        }
    finally:
        session.close()

def calculate_energy_savings_percentage():
    """Wrapper function to just get the percentage directly"""
    comp = get_baseline_vs_optimized_comparison()
    return comp["comparison"]["energy_reduction_pct"]
