"""
Optimizer API Routes
====================
REST API endpoints for the CI/CD optimization engine.

Part of GreenOps Energy-Aware DevOps Platform
"""

from flask import Blueprint, jsonify, request
from datetime import datetime

from optimizer.scheduler import OptimizationScheduler
from optimizer.region_optimizer import RegionOptimizer
from optimizer.time_optimizer import TimeOptimizer
from optimizer.resource_optimizer import ResourceOptimizer

optimizer_api = Blueprint("optimizer_api", __name__, url_prefix="/api/optimizer")

# Initialize optimizers
scheduler = OptimizationScheduler()
region_optimizer = RegionOptimizer()
time_optimizer = TimeOptimizer()
resource_optimizer = ResourceOptimizer()


@optimizer_api.route("/recommend", methods=["POST"])
def get_recommendation():
    """
    Get comprehensive optimization recommendation for a build.
    
    Request Body:
        {
            "repository": "owner/repo",
            "provider": "aws|azure|gcp|github",
            "current_region": "us-east-1",
            "build_priority": "urgent|normal|low",
            "estimated_duration_minutes": 15,
            "runner_type": "ubuntu-latest",
            "build_type": "lint|test|build|deploy"
        }
    
    Returns:
        Comprehensive optimization recommendations
    """
    try:
        data = request.get_json() or {}
        
        recommendation = scheduler.get_optimization_recommendation(
            repository=data.get("repository", "unknown/repo"),
            provider=data.get("provider", "github"),
            current_region=data.get("current_region", "us-east-1"),
            build_priority=data.get("build_priority", "normal"),
            estimated_duration_minutes=float(data.get("estimated_duration_minutes", 15)),
            runner_type=data.get("runner_type", "ubuntu-latest"),
            build_type=data.get("build_type", "build")
        )
        
        return jsonify(recommendation)
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@optimizer_api.route("/region/best", methods=["GET"])
def get_best_region():
    """
    Get the best region for a cloud provider.
    
    Query Parameters:
        - provider: aws|azure|gcp (default: aws)
        - max_latency: Maximum acceptable latency in ms
        - max_cost: Maximum cost multiplier
    
    Returns:
        Best region recommendation
    """
    try:
        provider = request.args.get("provider", "aws")
        max_latency = request.args.get("max_latency", type=int)
        max_cost = request.args.get("max_cost", type=float)
        
        result = region_optimizer.get_best_region(
            provider=provider,
            max_latency=max_latency,
            max_cost_multiplier=max_cost
        )
        
        return jsonify(result)
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@optimizer_api.route("/region/greenest", methods=["GET"])
def get_greenest_regions():
    """
    Get the greenest (lowest carbon) regions.
    
    Query Parameters:
        - provider: aws|azure|gcp|all (default: all)
        - top_n: Number of regions to return (default: 5)
    
    Returns:
        List of greenest regions
    """
    try:
        provider = request.args.get("provider")
        if provider == "all":
            provider = None
        top_n = request.args.get("top_n", 5, type=int)
        
        result = region_optimizer.get_greenest_regions(
            provider=provider,
            top_n=top_n
        )
        
        return jsonify({
            "greenest_regions": result,
            "recommendation": f"Use {result[0]['region']} ({result[0]['provider']}) for lowest carbon footprint" if result else "No regions found"
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@optimizer_api.route("/region/compare", methods=["GET"])
def compare_regions():
    """
    Compare regions for a provider.
    
    Query Parameters:
        - provider: aws|azure|gcp (required)
        - regions: Comma-separated list of regions (optional, all if not provided)
    
    Returns:
        Comparison of regions sorted by optimization score
    """
    try:
        provider = request.args.get("provider", "aws")
        regions_param = request.args.get("regions")
        regions = regions_param.split(",") if regions_param else None
        
        result = region_optimizer.get_region_comparison(
            provider=provider,
            regions=regions
        )
        
        return jsonify({
            "provider": provider,
            "comparison": result,
            "best_region": result[0] if result else None
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@optimizer_api.route("/region/savings", methods=["POST"])
def calculate_region_savings():
    """
    Calculate carbon savings from switching regions.
    
    Request Body:
        {
            "current_region": "us-east-1",
            "recommended_region": "eu-north-1",
            "provider": "aws",
            "energy_kwh": 0.5
        }
    
    Returns:
        Carbon savings estimate
    """
    try:
        data = request.get_json() or {}
        
        result = region_optimizer.estimate_carbon_savings(
            current_region=data.get("current_region", "us-east-1"),
            recommended_region=data.get("recommended_region", "eu-north-1"),
            provider=data.get("provider", "aws"),
            energy_kwh=float(data.get("energy_kwh", 0.1))
        )
        
        return jsonify(result)
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@optimizer_api.route("/time/current", methods=["GET"])
def get_current_time_quality():
    """
    Get current time quality for running builds.
    
    Query Parameters:
        - region: Cloud region (default: us-east-1)
    
    Returns:
        Current time quality assessment
    """
    try:
        region = request.args.get("region", "us-east-1")
        
        result = time_optimizer.get_current_time_quality(region=region)
        
        return jsonify(result)
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@optimizer_api.route("/time/optimal-window", methods=["GET"])
def get_optimal_window():
    """
    Find the next optimal time window for builds.
    
    Query Parameters:
        - region: Cloud region (default: us-east-1)
        - min_window_hours: Minimum window duration (default: 1)
    
    Returns:
        Next optimal time window
    """
    try:
        region = request.args.get("region", "us-east-1")
        min_window = request.args.get("min_window_hours", 1, type=int)
        
        result = time_optimizer.get_next_optimal_window(
            region=region,
            min_window_hours=min_window
        )
        
        return jsonify(result)
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@optimizer_api.route("/time/schedule", methods=["POST"])
def get_schedule_recommendation():
    """
    Get scheduling recommendation for a build.
    
    Request Body:
        {
            "region": "us-east-1",
            "build_priority": "normal",
            "estimated_duration_minutes": 30
        }
    
    Returns:
        Scheduling recommendation
    """
    try:
        data = request.get_json() or {}
        
        result = time_optimizer.get_schedule_recommendation(
            region=data.get("region", "us-east-1"),
            build_priority=data.get("build_priority", "normal"),
            estimated_duration_minutes=int(data.get("estimated_duration_minutes", 30))
        )
        
        return jsonify(result)
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@optimizer_api.route("/time/delay-savings", methods=["POST"])
def estimate_delay_savings():
    """
    Estimate carbon savings from delaying a build.
    
    Request Body:
        {
            "region": "us-east-1",
            "energy_kwh": 0.1,
            "base_carbon_gco2_kwh": 379,
            "delay_hours": 2 (optional)
        }
    
    Returns:
        Delay savings estimate
    """
    try:
        data = request.get_json() or {}
        
        result = time_optimizer.estimate_delay_savings(
            region=data.get("region", "us-east-1"),
            energy_kwh=float(data.get("energy_kwh", 0.1)),
            base_carbon_gco2_kwh=float(data.get("base_carbon_gco2_kwh", 379)),
            delay_hours=data.get("delay_hours")
        )
        
        return jsonify(result)
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@optimizer_api.route("/resource/analyze", methods=["GET"])
def analyze_repository():
    """
    Analyze build efficiency for a repository.
    
    Query Parameters:
        - repository: Repository name (required)
        - days: Number of days to analyze (default: 30)
    
    Returns:
        Efficiency analysis
    """
    try:
        repository = request.args.get("repository")
        if not repository:
            return jsonify({"error": "repository parameter required"}), 400
        
        days = request.args.get("days", 30, type=int)
        
        result = resource_optimizer.analyze_repository_efficiency(
            repository=repository,
            days=days
        )
        
        return jsonify(result)
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@optimizer_api.route("/resource/recommend-runner", methods=["POST"])
def recommend_runner():
    """
    Get runner recommendation for a build.
    
    Request Body:
        {
            "avg_duration_minutes": 15,
            "build_type": "build",
            "current_runner": "ubuntu-latest"
        }
    
    Returns:
        Runner recommendation
    """
    try:
        data = request.get_json() or {}
        
        result = resource_optimizer.recommend_runner(
            avg_duration_minutes=float(data.get("avg_duration_minutes", 15)),
            build_type=data.get("build_type", "build"),
            current_runner=data.get("current_runner", "ubuntu-latest")
        )
        
        return jsonify(result)
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@optimizer_api.route("/resource/opportunities", methods=["GET"])
def get_optimization_opportunities():
    """
    Get optimization opportunities.
    
    Query Parameters:
        - repository: Specific repository (optional, all if not provided)
    
    Returns:
        List of optimization opportunities
    """
    try:
        repository = request.args.get("repository")
        
        result = resource_optimizer.get_optimization_opportunities(
            repository=repository
        )
        
        return jsonify(result)
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@optimizer_api.route("/compare", methods=["POST"])
def compare_baseline_optimized():
    """
    Compare baseline vs optimized runs.
    
    Request Body:
        {
            "repository": "owner/repo",
            "baseline_runs": [
                {"energy_kwh": 0.1, "co2_kg": 0.05, "duration_minutes": 10, "success": true}
            ],
            "optimized_runs": [
                {"energy_kwh": 0.08, "co2_kg": 0.04, "duration_minutes": 11, "success": true}
            ]
        }
    
    Returns:
        Comparison analysis
    """
    try:
        data = request.get_json() or {}
        
        result = scheduler.compare_baseline_vs_optimized(
            repository=data.get("repository", "unknown/repo"),
            baseline_runs=data.get("baseline_runs", []),
            optimized_runs=data.get("optimized_runs", [])
        )
        
        return jsonify(result)
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@optimizer_api.route("/greenest-config", methods=["GET"])
def get_greenest_config():
    """
    Get the greenest (most eco-friendly) configuration.
    
    Query Parameters:
        - provider: aws|azure|gcp (default: aws)
    
    Returns:
        Greenest configuration
    """
    try:
        provider = request.args.get("provider", "aws")
        
        result = scheduler.get_greenest_configuration(provider=provider)
        
        return jsonify(result)
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@optimizer_api.route("/report", methods=["GET"])
def generate_report():
    """
    Generate comprehensive optimization report.
    
    Query Parameters:
        - repository: Repository name (required)
        - days: Number of days to analyze (default: 30)
    
    Returns:
        Comprehensive optimization report
    """
    try:
        repository = request.args.get("repository")
        if not repository:
            return jsonify({"error": "repository parameter required"}), 400
        
        days = request.args.get("days", 30, type=int)
        
        result = scheduler.generate_optimization_report(
            repository=repository,
            days=days
        )
        
        return jsonify(result)
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@optimizer_api.route("/carbon-intensity", methods=["GET"])
def get_carbon_intensity():
    """
    Get carbon intensity data for regions.
    
    Query Parameters:
        - provider: aws|azure|gcp (default: aws)
        - region: Specific region (optional)
    
    Returns:
        Carbon intensity data
    """
    try:
        provider = request.args.get("provider", "aws")
        region = request.args.get("region")
        
        if region:
            intensity = region_optimizer.get_carbon_intensity(provider, region)
            return jsonify({
                "provider": provider,
                "region": region,
                "carbon_intensity_gco2_kwh": intensity,
                "is_green_region": intensity < 100
            })
        else:
            # Return all regions for provider
            regions = region_optimizer.get_all_regions(provider)
            data = []
            for r in regions:
                intensity = region_optimizer.get_carbon_intensity(provider, r)
                data.append({
                    "region": r,
                    "carbon_intensity_gco2_kwh": intensity,
                    "is_green_region": intensity < 100
                })
            data.sort(key=lambda x: x["carbon_intensity_gco2_kwh"])
            return jsonify({
                "provider": provider,
                "regions": data
            })
    except Exception as e:
        return jsonify({"error": str(e)}), 500
