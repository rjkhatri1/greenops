"""
Resource Optimizer - Right-Sizing and Efficiency
=================================================
Analyzes historical build data to recommend optimal resource
configurations for CI/CD pipelines, reducing waste and energy.

Part of GreenOps Energy-Aware DevOps Platform
"""

from datetime import datetime, timedelta
from typing import Dict, List, Optional
from sqlalchemy.orm import sessionmaker
from sqlalchemy import func
import os
import sys

# Add parent directory to path for imports
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from models import engine, GitHubWorkflowRun

Session = sessionmaker(bind=engine)

# Runner specifications and energy profiles
RUNNER_SPECS = {
    # GitHub-hosted runners
    "ubuntu-latest": {
        "cpu_cores": 2,
        "memory_gb": 7,
        "power_watts": 100,  # Estimated
        "cost_per_minute": 0.008,
        "provider": "github"
    },
    "ubuntu-22.04": {
        "cpu_cores": 2,
        "memory_gb": 7,
        "power_watts": 100,
        "cost_per_minute": 0.008,
        "provider": "github"
    },
    "ubuntu-20.04": {
        "cpu_cores": 2,
        "memory_gb": 7,
        "power_watts": 100,
        "cost_per_minute": 0.008,
        "provider": "github"
    },
    "windows-latest": {
        "cpu_cores": 2,
        "memory_gb": 7,
        "power_watts": 120,  # Windows slightly higher
        "cost_per_minute": 0.016,
        "provider": "github"
    },
    "macos-latest": {
        "cpu_cores": 3,
        "memory_gb": 14,
        "power_watts": 150,  # Mac higher power
        "cost_per_minute": 0.08,
        "provider": "github"
    },
    "macos-12": {
        "cpu_cores": 3,
        "memory_gb": 14,
        "power_watts": 150,
        "cost_per_minute": 0.08,
        "provider": "github"
    },
    
    # Large runners
    "ubuntu-latest-4-cores": {
        "cpu_cores": 4,
        "memory_gb": 16,
        "power_watts": 200,
        "cost_per_minute": 0.016,
        "provider": "github"
    },
    "ubuntu-latest-8-cores": {
        "cpu_cores": 8,
        "memory_gb": 32,
        "power_watts": 350,
        "cost_per_minute": 0.032,
        "provider": "github"
    },
    "ubuntu-latest-16-cores": {
        "cpu_cores": 16,
        "memory_gb": 64,
        "power_watts": 600,
        "cost_per_minute": 0.064,
        "provider": "github"
    },
    
    # Self-hosted (estimates)
    "self-hosted": {
        "cpu_cores": 4,
        "memory_gb": 16,
        "power_watts": 200,
        "cost_per_minute": 0.01,
        "provider": "self"
    }
}

# Typical build characteristics
BUILD_CATEGORIES = {
    "lint": {"typical_duration_min": 2, "cpu_intensity": "low", "memory_intensity": "low"},
    "test": {"typical_duration_min": 10, "cpu_intensity": "medium", "memory_intensity": "medium"},
    "build": {"typical_duration_min": 15, "cpu_intensity": "high", "memory_intensity": "medium"},
    "deploy": {"typical_duration_min": 5, "cpu_intensity": "low", "memory_intensity": "low"},
    "integration": {"typical_duration_min": 30, "cpu_intensity": "high", "memory_intensity": "high"},
}


class ResourceOptimizer:
    """
    Analyzes and optimizes CI/CD resource usage.
    
    Features:
    - Analyze historical build performance
    - Recommend optimal runner configurations
    - Identify inefficient builds
    - Suggest parallelization strategies
    """
    
    def __init__(self):
        """Initialize the Resource Optimizer."""
        self.session = Session()
    
    def __del__(self):
        """Clean up database session."""
        if hasattr(self, 'session'):
            self.session.close()
    
    def get_runner_specs(self, runner_type: str) -> Dict:
        """Get specifications for a runner type."""
        return RUNNER_SPECS.get(runner_type, RUNNER_SPECS["ubuntu-latest"])
    
    def estimate_energy_for_runner(self, 
                                   runner_type: str,
                                   duration_minutes: float) -> Dict:
        """
        Estimate energy consumption for a specific runner and duration.
        
        Args:
            runner_type: Type of runner
            duration_minutes: Build duration in minutes
            
        Returns:
            Dict with energy estimates
        """
        specs = self.get_runner_specs(runner_type)
        
        # Energy = Power × Time
        duration_hours = duration_minutes / 60
        energy_kwh = (specs["power_watts"] / 1000) * duration_hours
        
        # Cost estimate
        cost = specs["cost_per_minute"] * duration_minutes
        
        return {
            "runner_type": runner_type,
            "duration_minutes": duration_minutes,
            "power_watts": specs["power_watts"],
            "energy_kwh": round(energy_kwh, 6),
            "estimated_cost_usd": round(cost, 4),
            "cpu_cores": specs["cpu_cores"],
            "memory_gb": specs["memory_gb"]
        }
    
    def analyze_repository_efficiency(self, repository: str, days: int = 30) -> Dict:
        """
        Analyze build efficiency for a repository.
        
        Args:
            repository: Repository name (owner/repo)
            days: Number of days to analyze
            
        Returns:
            Dict with efficiency analysis
        """
        since_date = datetime.utcnow() - timedelta(days=days)
        
        # Query historical data
        runs = self.session.query(GitHubWorkflowRun).filter(
            GitHubWorkflowRun.repository == repository,
            GitHubWorkflowRun.created_at >= since_date
        ).all()
        
        if not runs:
            return {
                "repository": repository,
                "error": "No data available for analysis",
                "runs_analyzed": 0
            }
        
        # Calculate statistics
        durations = [r.duration_minutes for r in runs if r.duration_minutes]
        energies = [r.estimated_energy_kwh for r in runs if r.estimated_energy_kwh]
        
        if not durations:
            return {
                "repository": repository,
                "error": "No duration data available",
                "runs_analyzed": len(runs)
            }
        
        avg_duration = sum(durations) / len(durations)
        max_duration = max(durations)
        min_duration = min(durations)
        total_energy = sum(energies) if energies else 0
        avg_energy = total_energy / len(energies) if energies else 0
        
        # Identify outliers (builds taking >2x average)
        outliers = [r for r in runs if r.duration_minutes and r.duration_minutes > avg_duration * 2]
        
        # Success rate
        total_runs = len(runs)
        successful = len([r for r in runs if r.conclusion == "success"])
        failed = len([r for r in runs if r.conclusion == "failure"])
        success_rate = (successful / total_runs * 100) if total_runs > 0 else 0
        
        # Efficiency score (0-100)
        # Based on: consistency (low variance), success rate, and energy efficiency
        variance = sum((d - avg_duration) ** 2 for d in durations) / len(durations)
        std_dev = variance ** 0.5
        consistency_score = max(0, 100 - (std_dev / avg_duration * 100)) if avg_duration > 0 else 50
        efficiency_score = (consistency_score * 0.3 + success_rate * 0.5 + (100 - len(outliers) / total_runs * 100) * 0.2)
        
        return {
            "repository": repository,
            "period_days": days,
            "runs_analyzed": total_runs,
            "statistics": {
                "avg_duration_minutes": round(avg_duration, 2),
                "max_duration_minutes": round(max_duration, 2),
                "min_duration_minutes": round(min_duration, 2),
                "std_deviation_minutes": round(std_dev, 2),
                "total_energy_kwh": round(total_energy, 6),
                "avg_energy_kwh": round(avg_energy, 6)
            },
            "success_metrics": {
                "total_runs": total_runs,
                "successful": successful,
                "failed": failed,
                "success_rate_percent": round(success_rate, 1)
            },
            "efficiency": {
                "score": round(efficiency_score, 1),
                "grade": self._get_grade(efficiency_score),
                "consistency_score": round(consistency_score, 1),
                "outlier_count": len(outliers)
            },
            "outlier_runs": [
                {
                    "run_id": r.run_id,
                    "duration_minutes": r.duration_minutes,
                    "created_at": r.created_at.isoformat() if r.created_at else None
                }
                for r in outliers[:5]  # Top 5 outliers
            ]
        }
    
    def _get_grade(self, score: float) -> str:
        """Convert efficiency score to letter grade."""
        if score >= 90:
            return "A"
        elif score >= 80:
            return "B"
        elif score >= 70:
            return "C"
        elif score >= 60:
            return "D"
        else:
            return "F"
    
    def recommend_runner(self,
                        avg_duration_minutes: float,
                        build_type: str = "build",
                        current_runner: str = "ubuntu-latest") -> Dict:
        """
        Recommend optimal runner configuration.
        
        Args:
            avg_duration_minutes: Average build duration
            build_type: Type of build (lint, test, build, deploy, integration)
            current_runner: Current runner being used
            
        Returns:
            Dict with runner recommendation
        """
        current_specs = self.get_runner_specs(current_runner)
        build_info = BUILD_CATEGORIES.get(build_type, BUILD_CATEGORIES["build"])
        
        # Analyze if current runner is over/under-provisioned
        typical_duration = build_info["typical_duration_min"]
        
        recommendations = []
        
        # Check if build is taking much longer than typical
        if avg_duration_minutes > typical_duration * 2:
            # Might benefit from more resources
            if current_runner == "ubuntu-latest":
                recommendations.append({
                    "suggestion": "Consider upgrading to larger runner",
                    "recommended_runner": "ubuntu-latest-4-cores",
                    "reason": f"Build takes {avg_duration_minutes:.1f}min vs typical {typical_duration}min",
                    "expected_improvement": "30-50% faster builds"
                })
        
        # Check if using oversized runner for simple tasks
        if build_type in ["lint", "deploy"] and current_runner in ["macos-latest", "ubuntu-latest-8-cores"]:
            recommendations.append({
                "suggestion": "Consider downgrading runner",
                "recommended_runner": "ubuntu-latest",
                "reason": f"'{build_type}' jobs don't need high-spec runners",
                "expected_savings": "60-90% cost reduction"
            })
        
        # macOS optimization
        if current_runner.startswith("macos") and build_type not in ["build"]:
            recommendations.append({
                "suggestion": "Switch from macOS to Linux if possible",
                "recommended_runner": "ubuntu-latest",
                "reason": "macOS runners are 10x more expensive",
                "expected_savings": "90% cost reduction",
                "caveat": "Only if not building iOS/macOS apps"
            })
        
        # Calculate energy comparison
        current_energy = self.estimate_energy_for_runner(current_runner, avg_duration_minutes)
        
        # Find most energy-efficient runner that can handle the workload
        optimal_runner = self._find_optimal_runner(build_type, avg_duration_minutes)
        optimal_energy = self.estimate_energy_for_runner(optimal_runner, avg_duration_minutes)
        
        energy_savings = current_energy["energy_kwh"] - optimal_energy["energy_kwh"]
        energy_savings_percent = (energy_savings / current_energy["energy_kwh"] * 100) if current_energy["energy_kwh"] > 0 else 0
        
        return {
            "current_runner": current_runner,
            "current_specs": current_specs,
            "build_type": build_type,
            "avg_duration_minutes": avg_duration_minutes,
            "analysis": {
                "typical_duration_for_type": typical_duration,
                "duration_ratio": round(avg_duration_minutes / typical_duration, 2) if typical_duration > 0 else 1,
                "is_optimal": len(recommendations) == 0
            },
            "recommendations": recommendations,
            "energy_optimization": {
                "optimal_runner": optimal_runner,
                "current_energy_kwh": current_energy["energy_kwh"],
                "optimal_energy_kwh": optimal_energy["energy_kwh"],
                "potential_savings_kwh": round(energy_savings, 6),
                "potential_savings_percent": round(energy_savings_percent, 1)
            }
        }
    
    def _find_optimal_runner(self, build_type: str, duration_minutes: float) -> str:
        """Find the most energy-efficient runner for a build type."""
        build_info = BUILD_CATEGORIES.get(build_type, BUILD_CATEGORIES["build"])
        
        if build_info["cpu_intensity"] == "low" and build_info["memory_intensity"] == "low":
            return "ubuntu-latest"
        elif build_info["cpu_intensity"] == "high":
            if duration_minutes > 30:
                return "ubuntu-latest-4-cores"
            return "ubuntu-latest"
        else:
            return "ubuntu-latest"
    
    def get_optimization_opportunities(self, repository: str = None) -> Dict:
        """
        Identify optimization opportunities across builds.
        
        Args:
            repository: Specific repository or None for all
            
        Returns:
            Dict with optimization opportunities
        """
        query = self.session.query(GitHubWorkflowRun)
        if repository:
            query = query.filter(GitHubWorkflowRun.repository == repository)
        
        # Get recent runs
        since_date = datetime.utcnow() - timedelta(days=30)
        runs = query.filter(GitHubWorkflowRun.created_at >= since_date).all()
        
        if not runs:
            return {
                "repository": repository,
                "opportunities": [],
                "total_potential_savings_kwh": 0
            }
        
        opportunities = []
        total_savings = 0
        
        # Group by repository
        repos = {}
        for run in runs:
            repo = run.repository
            if repo not in repos:
                repos[repo] = []
            repos[repo].append(run)
        
        for repo, repo_runs in repos.items():
            # Analyze each repository
            durations = [r.duration_minutes for r in repo_runs if r.duration_minutes]
            energies = [r.estimated_energy_kwh for r in repo_runs if r.estimated_energy_kwh]
            
            if not durations:
                continue
            
            avg_duration = sum(durations) / len(durations)
            total_energy = sum(energies) if energies else 0
            
            # Check for long-running builds
            if avg_duration > 20:
                savings = total_energy * 0.15  # Estimate 15% savings possible
                opportunities.append({
                    "repository": repo,
                    "type": "long_running_builds",
                    "description": f"Average build time is {avg_duration:.1f} minutes",
                    "recommendation": "Consider build caching, parallelization, or incremental builds",
                    "potential_savings_kwh": round(savings, 6),
                    "priority": "high" if avg_duration > 30 else "medium"
                })
                total_savings += savings
            
            # Check for failed builds
            failed = len([r for r in repo_runs if r.conclusion == "failure"])
            if failed > len(repo_runs) * 0.1:  # >10% failure rate
                wasted_energy = sum(r.estimated_energy_kwh or 0 for r in repo_runs if r.conclusion == "failure")
                opportunities.append({
                    "repository": repo,
                    "type": "high_failure_rate",
                    "description": f"{failed} failed builds ({failed/len(repo_runs)*100:.1f}% failure rate)",
                    "recommendation": "Investigate and fix failing tests to reduce wasted energy",
                    "wasted_energy_kwh": round(wasted_energy, 6),
                    "priority": "high"
                })
            
            # Check for inconsistent build times
            if len(durations) > 5:
                variance = sum((d - avg_duration) ** 2 for d in durations) / len(durations)
                std_dev = variance ** 0.5
                if std_dev > avg_duration * 0.5:  # High variance
                    opportunities.append({
                        "repository": repo,
                        "type": "inconsistent_builds",
                        "description": f"Build times vary significantly (std dev: {std_dev:.1f} min)",
                        "recommendation": "Investigate causes of inconsistency (flaky tests, variable workloads)",
                        "potential_savings_kwh": round(total_energy * 0.1, 6),
                        "priority": "medium"
                    })
        
        # Sort by priority
        priority_order = {"high": 0, "medium": 1, "low": 2}
        opportunities.sort(key=lambda x: priority_order.get(x.get("priority", "low"), 2))
        
        return {
            "repository": repository,
            "period_days": 30,
            "total_runs_analyzed": len(runs),
            "opportunities": opportunities,
            "total_potential_savings_kwh": round(total_savings, 6),
            "summary": {
                "high_priority": len([o for o in opportunities if o.get("priority") == "high"]),
                "medium_priority": len([o for o in opportunities if o.get("priority") == "medium"]),
                "low_priority": len([o for o in opportunities if o.get("priority") == "low"])
            }
        }
    
    def calculate_parallelization_benefit(self,
                                          sequential_jobs: List[Dict],
                                          runner_type: str = "ubuntu-latest") -> Dict:
        """
        Calculate potential benefit of parallelizing sequential jobs.
        
        Args:
            sequential_jobs: List of jobs with 'name' and 'duration_minutes'
            runner_type: Runner type to use
            
        Returns:
            Dict with parallelization analysis
        """
        if not sequential_jobs:
            return {"error": "No jobs provided"}
        
        total_sequential_time = sum(j.get("duration_minutes", 0) for j in sequential_jobs)
        max_parallel_time = max(j.get("duration_minutes", 0) for j in sequential_jobs)
        
        specs = self.get_runner_specs(runner_type)
        
        # Sequential execution
        sequential_energy = (specs["power_watts"] / 1000) * (total_sequential_time / 60)
        sequential_cost = specs["cost_per_minute"] * total_sequential_time
        
        # Parallel execution (more runners, but shorter time)
        num_parallel = len(sequential_jobs)
        parallel_energy = (specs["power_watts"] / 1000) * (max_parallel_time / 60) * num_parallel
        parallel_cost = specs["cost_per_minute"] * max_parallel_time * num_parallel
        
        time_savings = total_sequential_time - max_parallel_time
        time_savings_percent = (time_savings / total_sequential_time * 100) if total_sequential_time > 0 else 0
        
        # Energy might increase with parallelization, but time decreases
        energy_change = parallel_energy - sequential_energy
        cost_change = parallel_cost - sequential_cost
        
        return {
            "sequential_execution": {
                "total_time_minutes": round(total_sequential_time, 2),
                "energy_kwh": round(sequential_energy, 6),
                "cost_usd": round(sequential_cost, 4)
            },
            "parallel_execution": {
                "total_time_minutes": round(max_parallel_time, 2),
                "parallel_runners": num_parallel,
                "energy_kwh": round(parallel_energy, 6),
                "cost_usd": round(parallel_cost, 4)
            },
            "comparison": {
                "time_savings_minutes": round(time_savings, 2),
                "time_savings_percent": round(time_savings_percent, 1),
                "energy_change_kwh": round(energy_change, 6),
                "cost_change_usd": round(cost_change, 4),
                "energy_increased": energy_change > 0
            },
            "recommendation": (
                f"Parallelization saves {time_savings_percent:.0f}% time but "
                f"{'increases' if energy_change > 0 else 'decreases'} energy by "
                f"{abs(energy_change)*1000:.1f} Wh"
            )
        }
