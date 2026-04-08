"""
Optimization Scheduler - Core CI/CD Optimization Engine
========================================================
Main orchestrator that combines region, time, and resource optimizations
to provide comprehensive CI/CD pipeline optimization recommendations.

Part of GreenOps Energy-Aware DevOps Platform
"""

from datetime import datetime, timedelta
from typing import Dict, List, Optional
import json

from .region_optimizer import RegionOptimizer
from .time_optimizer import TimeOptimizer
from .resource_optimizer import ResourceOptimizer


class OptimizationScheduler:
    """
    Main optimization engine that coordinates all optimization strategies.
    
    Combines:
    - Region optimization (carbon-aware region selection)
    - Time optimization (off-peak scheduling)
    - Resource optimization (right-sizing)
    
    To provide comprehensive recommendations for reducing CI/CD energy
    consumption while maintaining pipeline performance.
    """
    
    def __init__(self,
                 carbon_weight: float = 0.5,
                 latency_weight: float = 0.3,
                 cost_weight: float = 0.2,
                 max_delay_hours: int = 6):
        """
        Initialize the Optimization Scheduler.
        
        Args:
            carbon_weight: Weight for carbon optimization (0-1)
            latency_weight: Weight for latency (0-1)
            cost_weight: Weight for cost optimization (0-1)
            max_delay_hours: Maximum build delay for time optimization
        """
        self.region_optimizer = RegionOptimizer(
            carbon_weight=carbon_weight,
            latency_weight=latency_weight,
            cost_weight=cost_weight
        )
        self.time_optimizer = TimeOptimizer(max_delay_hours=max_delay_hours)
        self.resource_optimizer = ResourceOptimizer()
        
        self.weights = {
            "carbon": carbon_weight,
            "latency": latency_weight,
            "cost": cost_weight
        }
    
    def get_optimization_recommendation(self,
                                        repository: str,
                                        provider: str = "github",
                                        current_region: str = "us-east-1",
                                        build_priority: str = "normal",
                                        estimated_duration_minutes: float = 15,
                                        runner_type: str = "ubuntu-latest",
                                        build_type: str = "build") -> Dict:
        """
        Get comprehensive optimization recommendation for a build.
        
        Args:
            repository: Repository name
            provider: Cloud provider (aws, azure, gcp, github)
            current_region: Current region
            build_priority: Build priority (urgent, normal, low)
            estimated_duration_minutes: Estimated build duration
            runner_type: Current runner type
            build_type: Type of build (lint, test, build, deploy)
            
        Returns:
            Dict with comprehensive optimization recommendations
        """
        # 1. Region Optimization
        region_rec = self.region_optimizer.get_best_region(
            provider=provider,
            exclude_regions=[],
            max_latency=200 if build_priority != "low" else None
        )
        
        # 2. Time Optimization
        time_rec = self.time_optimizer.get_schedule_recommendation(
            region=current_region,
            build_priority=build_priority,
            estimated_duration_minutes=estimated_duration_minutes
        )
        
        # 3. Resource Optimization
        resource_rec = self.resource_optimizer.recommend_runner(
            avg_duration_minutes=estimated_duration_minutes,
            build_type=build_type,
            current_runner=runner_type
        )
        
        # Calculate total potential savings
        total_savings = self._calculate_total_savings(
            current_region=current_region,
            recommended_region=region_rec.get("recommended_region", current_region),
            provider=provider,
            duration_minutes=estimated_duration_minutes,
            time_recommendation=time_rec,
            resource_recommendation=resource_rec
        )
        
        # Generate action items
        action_items = self._generate_action_items(
            region_rec=region_rec,
            time_rec=time_rec,
            resource_rec=resource_rec,
            current_region=current_region
        )
        
        return {
            "repository": repository,
            "timestamp": datetime.utcnow().isoformat(),
            "current_configuration": {
                "provider": provider,
                "region": current_region,
                "runner": runner_type,
                "build_type": build_type,
                "priority": build_priority
            },
            "recommendations": {
                "region": region_rec,
                "time": time_rec,
                "resource": resource_rec
            },
            "total_potential_savings": total_savings,
            "action_items": action_items,
            "optimization_score": self._calculate_optimization_score(
                region_rec, time_rec, resource_rec
            )
        }
    
    def _calculate_total_savings(self,
                                  current_region: str,
                                  recommended_region: str,
                                  provider: str,
                                  duration_minutes: float,
                                  time_recommendation: Dict,
                                  resource_recommendation: Dict) -> Dict:
        """Calculate total potential savings from all optimizations."""
        
        # Estimate base energy consumption
        base_energy_kwh = (duration_minutes / 60) * 0.1  # 100W average
        base_carbon_gco2 = self.region_optimizer.get_carbon_intensity(provider, current_region)
        base_co2_kg = base_energy_kwh * base_carbon_gco2 / 1000
        
        # Region savings
        new_carbon_gco2 = self.region_optimizer.get_carbon_intensity(provider, recommended_region)
        region_co2_savings = base_energy_kwh * (base_carbon_gco2 - new_carbon_gco2) / 1000
        region_savings_percent = ((base_carbon_gco2 - new_carbon_gco2) / base_carbon_gco2 * 100) if base_carbon_gco2 > 0 else 0
        
        # Time savings
        time_multiplier = time_recommendation.get("carbon_multiplier", 1.0)
        if time_recommendation.get("action") == "delay":
            future_multiplier = time_recommendation.get("future_quality", {})
            if isinstance(future_multiplier, dict):
                time_multiplier = 0.7  # Assume best case
            time_co2_savings = base_co2_kg * (1 - time_multiplier)
        else:
            time_co2_savings = 0
        
        # Resource savings
        resource_savings = resource_recommendation.get("energy_optimization", {})
        resource_energy_savings = resource_savings.get("potential_savings_kwh", 0)
        resource_co2_savings = resource_energy_savings * base_carbon_gco2 / 1000
        
        total_co2_savings = region_co2_savings + time_co2_savings + resource_co2_savings
        total_savings_percent = (total_co2_savings / base_co2_kg * 100) if base_co2_kg > 0 else 0
        
        return {
            "base_energy_kwh": round(base_energy_kwh, 6),
            "base_co2_kg": round(base_co2_kg, 6),
            "region_optimization": {
                "co2_savings_kg": round(region_co2_savings, 6),
                "savings_percent": round(region_savings_percent, 1)
            },
            "time_optimization": {
                "co2_savings_kg": round(time_co2_savings, 6),
                "savings_percent": round((time_co2_savings / base_co2_kg * 100) if base_co2_kg > 0 else 0, 1)
            },
            "resource_optimization": {
                "energy_savings_kwh": round(resource_energy_savings, 6),
                "co2_savings_kg": round(resource_co2_savings, 6)
            },
            "total": {
                "co2_savings_kg": round(total_co2_savings, 6),
                "savings_percent": round(total_savings_percent, 1),
                "meets_10_percent_target": total_savings_percent >= 10
            }
        }
    
    def _generate_action_items(self,
                               region_rec: Dict,
                               time_rec: Dict,
                               resource_rec: Dict,
                               current_region: str) -> List[Dict]:
        """Generate prioritized action items."""
        actions = []
        
        # Region action
        recommended_region = region_rec.get("recommended_region")
        if recommended_region and recommended_region != current_region:
            carbon_reduction = region_rec.get("carbon_reduction_vs_default", 0)
            if carbon_reduction > 10:
                actions.append({
                    "priority": "high",
                    "category": "region",
                    "action": f"Switch to {recommended_region} region",
                    "impact": f"{carbon_reduction:.0f}% carbon reduction",
                    "effort": "low",
                    "details": f"Change runner region from {current_region} to {recommended_region}"
                })
        
        # Time action
        if time_rec.get("action") == "delay":
            delay_hours = time_rec.get("delay_hours", 0)
            if delay_hours > 0:
                actions.append({
                    "priority": "medium",
                    "category": "scheduling",
                    "action": f"Schedule build for {time_rec.get('scheduled_time', 'later')}",
                    "impact": f"~{int((1-0.7)*100)}% carbon reduction during off-peak",
                    "effort": "low",
                    "details": f"Delay non-urgent builds by {delay_hours} hours"
                })
        
        # Resource actions
        for rec in resource_rec.get("recommendations", []):
            actions.append({
                "priority": "medium" if "downgrade" in rec.get("suggestion", "").lower() else "low",
                "category": "resources",
                "action": rec.get("suggestion", ""),
                "impact": rec.get("expected_savings", rec.get("expected_improvement", "")),
                "effort": "medium",
                "details": rec.get("reason", "")
            })
        
        # Sort by priority
        priority_order = {"high": 0, "medium": 1, "low": 2}
        actions.sort(key=lambda x: priority_order.get(x.get("priority", "low"), 2))
        
        return actions
    
    def _calculate_optimization_score(self,
                                      region_rec: Dict,
                                      time_rec: Dict,
                                      resource_rec: Dict) -> Dict:
        """Calculate overall optimization score."""
        scores = []
        
        # Region score (0-100)
        if region_rec.get("is_green_region"):
            region_score = 100
        else:
            carbon = region_rec.get("carbon_intensity_gco2_kwh", 400)
            region_score = max(0, 100 - (carbon / 7))  # 700 = 0, 0 = 100
        scores.append(("region", region_score))
        
        # Time score
        if time_rec.get("current_quality", {}).get("is_optimal"):
            time_score = 100
        elif time_rec.get("action") == "delay":
            time_score = 80
        else:
            time_score = 50
        scores.append(("time", time_score))
        
        # Resource score
        if resource_rec.get("analysis", {}).get("is_optimal"):
            resource_score = 100
        elif resource_rec.get("recommendations"):
            resource_score = 60
        else:
            resource_score = 80
        scores.append(("resource", resource_score))
        
        # Weighted average
        weights = [0.4, 0.3, 0.3]  # Region, Time, Resource
        overall = sum(s[1] * w for s, w in zip(scores, weights))
        
        return {
            "overall": round(overall, 1),
            "grade": self._get_grade(overall),
            "breakdown": {name: round(score, 1) for name, score in scores}
        }
    
    def _get_grade(self, score: float) -> str:
        """Convert score to letter grade."""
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
    
    def compare_baseline_vs_optimized(self,
                                      repository: str,
                                      baseline_runs: List[Dict],
                                      optimized_runs: List[Dict]) -> Dict:
        """
        Compare baseline vs optimized pipeline runs.
        
        Args:
            repository: Repository name
            baseline_runs: List of baseline run metrics
            optimized_runs: List of optimized run metrics
            
        Returns:
            Dict with comparison analysis
        """
        if not baseline_runs or not optimized_runs:
            return {"error": "Need both baseline and optimized runs for comparison"}
        
        # Calculate baseline metrics
        baseline_energy = sum(r.get("energy_kwh", 0) for r in baseline_runs)
        baseline_co2 = sum(r.get("co2_kg", 0) for r in baseline_runs)
        baseline_duration = sum(r.get("duration_minutes", 0) for r in baseline_runs)
        baseline_success = sum(1 for r in baseline_runs if r.get("success", True))
        
        # Calculate optimized metrics
        optimized_energy = sum(r.get("energy_kwh", 0) for r in optimized_runs)
        optimized_co2 = sum(r.get("co2_kg", 0) for r in optimized_runs)
        optimized_duration = sum(r.get("duration_minutes", 0) for r in optimized_runs)
        optimized_success = sum(1 for r in optimized_runs if r.get("success", True))
        
        # Calculate differences
        energy_savings = baseline_energy - optimized_energy
        energy_savings_percent = (energy_savings / baseline_energy * 100) if baseline_energy > 0 else 0
        
        co2_savings = baseline_co2 - optimized_co2
        co2_savings_percent = (co2_savings / baseline_co2 * 100) if baseline_co2 > 0 else 0
        
        duration_change = optimized_duration - baseline_duration
        duration_change_percent = (duration_change / baseline_duration * 100) if baseline_duration > 0 else 0
        
        baseline_success_rate = (baseline_success / len(baseline_runs) * 100) if baseline_runs else 0
        optimized_success_rate = (optimized_success / len(optimized_runs) * 100) if optimized_runs else 0
        success_rate_change = optimized_success_rate - baseline_success_rate
        
        # Determine if optimization target is met
        meets_target = energy_savings_percent >= 10
        stability_ok = success_rate_change >= -5  # Not more than 5% worse
        
        return {
            "repository": repository,
            "comparison_timestamp": datetime.utcnow().isoformat(),
            "baseline": {
                "run_count": len(baseline_runs),
                "total_energy_kwh": round(baseline_energy, 6),
                "total_co2_kg": round(baseline_co2, 6),
                "total_duration_minutes": round(baseline_duration, 2),
                "success_rate_percent": round(baseline_success_rate, 1)
            },
            "optimized": {
                "run_count": len(optimized_runs),
                "total_energy_kwh": round(optimized_energy, 6),
                "total_co2_kg": round(optimized_co2, 6),
                "total_duration_minutes": round(optimized_duration, 2),
                "success_rate_percent": round(optimized_success_rate, 1)
            },
            "improvements": {
                "energy_savings_kwh": round(energy_savings, 6),
                "energy_savings_percent": round(energy_savings_percent, 1),
                "co2_savings_kg": round(co2_savings, 6),
                "co2_savings_percent": round(co2_savings_percent, 1),
                "duration_change_minutes": round(duration_change, 2),
                "duration_change_percent": round(duration_change_percent, 1),
                "success_rate_change_percent": round(success_rate_change, 1)
            },
            "targets": {
                "energy_reduction_target": "≥10%",
                "meets_energy_target": meets_target,
                "stability_target": "≤5% failure rate increase",
                "meets_stability_target": stability_ok,
                "overall_success": meets_target and stability_ok
            },
            "summary": (
                f"{'✅' if meets_target else '❌'} Energy reduction: {energy_savings_percent:.1f}% "
                f"(target: ≥10%) | "
                f"{'✅' if stability_ok else '❌'} Stability: {success_rate_change:+.1f}% "
                f"(target: ≤5% worse)"
            )
        }
    
    def get_greenest_configuration(self, provider: str = "aws") -> Dict:
        """
        Get the greenest (most eco-friendly) configuration available.
        
        Args:
            provider: Cloud provider
            
        Returns:
            Dict with greenest configuration
        """
        # Get greenest region
        greenest_regions = self.region_optimizer.get_greenest_regions(provider, top_n=3)
        
        if not greenest_regions:
            return {"error": f"No regions found for provider {provider}"}
        
        best_region = greenest_regions[0]
        
        # Get best time
        time_rec = self.time_optimizer.get_next_optimal_window(
            region=best_region["region"]
        )
        
        return {
            "provider": provider,
            "greenest_region": best_region,
            "alternative_regions": greenest_regions[1:],
            "optimal_scheduling": time_rec,
            "recommended_runner": "ubuntu-latest",  # Most efficient standard runner
            "configuration": {
                "region": best_region["region"],
                "carbon_intensity_gco2_kwh": best_region["carbon_intensity_gco2_kwh"],
                "is_green_region": best_region["is_green_region"],
                "runner": "ubuntu-latest",
                "scheduling": "off-peak hours when possible"
            },
            "estimated_carbon_reduction_vs_default": (
                f"{((379 - best_region['carbon_intensity_gco2_kwh']) / 379 * 100):.0f}%"
                if best_region['carbon_intensity_gco2_kwh'] < 379 else "0%"
            )
        }
    
    def generate_optimization_report(self, repository: str, days: int = 30) -> Dict:
        """
        Generate a comprehensive optimization report for a repository.
        
        Args:
            repository: Repository name
            days: Number of days to analyze
            
        Returns:
            Dict with comprehensive report
        """
        # Get efficiency analysis
        efficiency = self.resource_optimizer.analyze_repository_efficiency(
            repository=repository,
            days=days
        )
        
        # Get optimization opportunities
        opportunities = self.resource_optimizer.get_optimization_opportunities(
            repository=repository
        )
        
        # Get recommended configuration
        recommendation = self.get_optimization_recommendation(
            repository=repository,
            provider="github",
            current_region="us-east-1",
            estimated_duration_minutes=efficiency.get("statistics", {}).get("avg_duration_minutes", 15)
        )
        
        return {
            "repository": repository,
            "report_date": datetime.utcnow().isoformat(),
            "period_days": days,
            "efficiency_analysis": efficiency,
            "optimization_opportunities": opportunities,
            "recommended_configuration": recommendation,
            "executive_summary": {
                "efficiency_grade": efficiency.get("efficiency", {}).get("grade", "N/A"),
                "total_runs": efficiency.get("runs_analyzed", 0),
                "total_energy_kwh": efficiency.get("statistics", {}).get("total_energy_kwh", 0),
                "opportunities_count": len(opportunities.get("opportunities", [])),
                "potential_savings_percent": recommendation.get("total_potential_savings", {}).get("total", {}).get("savings_percent", 0),
                "meets_10_percent_target": recommendation.get("total_potential_savings", {}).get("total", {}).get("meets_10_percent_target", False)
            }
        }
