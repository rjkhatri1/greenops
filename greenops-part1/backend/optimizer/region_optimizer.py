"""
Region Optimizer - Carbon-Aware Region Selection
================================================
Selects optimal cloud regions based on carbon intensity to minimize
the carbon footprint of CI/CD pipeline executions.

Part of GreenOps Energy-Aware DevOps Platform
"""

from datetime import datetime
from typing import Dict, List, Optional, Tuple
import os

# Carbon intensity data for cloud regions (gCO2/kWh)
# Sources: 
# - https://www.electricitymap.org/
# - Cloud provider sustainability reports
# - IEA World Energy Outlook

REGION_CARBON_INTENSITY = {
    # AWS Regions (gCO2/kWh) - 2024 data
    "aws": {
        "us-east-1": 379,        # N. Virginia - Mixed grid
        "us-east-2": 425,        # Ohio - Coal heavy
        "us-west-1": 210,        # N. California - Cleaner
        "us-west-2": 89,         # Oregon - Hydro (very clean!)
        "eu-west-1": 316,        # Ireland - Wind + Gas
        "eu-west-2": 225,        # London - Improving
        "eu-west-3": 56,         # Paris - Nuclear (clean!)
        "eu-central-1": 338,     # Frankfurt - Mixed
        "eu-north-1": 8,         # Stockholm - Hydro (cleanest!)
        "ap-northeast-1": 465,   # Tokyo - Mixed
        "ap-southeast-1": 408,   # Singapore - Gas
        "ap-southeast-2": 660,   # Sydney - Coal
        "ap-south-1": 708,       # Mumbai - Coal heavy (highest!)
        "sa-east-1": 74,         # São Paulo - Hydro (clean)
        "ca-central-1": 120,     # Canada - Hydro
    },
    
    # Azure Regions (gCO2/kWh)
    "azure": {
        "eastus": 379,           # Virginia
        "eastus2": 425,          # Virginia 2
        "westus": 210,           # California
        "westus2": 89,           # Washington - Hydro
        "westeurope": 276,       # Netherlands
        "northeurope": 316,      # Ireland
        "uksouth": 225,          # UK South
        "francecentral": 56,     # France - Nuclear
        "swedencentral": 8,      # Sweden - Hydro (cleanest!)
        "germanywestcentral": 338,  # Germany
        "australiaeast": 660,    # Australia - Coal
        "japaneast": 465,        # Japan
        "southeastasia": 408,    # Singapore
        "centralindia": 708,     # India - Coal
        "brazilsouth": 74,       # Brazil - Hydro
        "canadacentral": 120,    # Canada - Hydro
    },
    
    # GCP Regions (gCO2/kWh)
    "gcp": {
        "us-east1": 379,         # South Carolina
        "us-east4": 379,         # Virginia
        "us-west1": 89,          # Oregon - Hydro (clean!)
        "us-west4": 210,         # Nevada
        "us-central1": 394,      # Iowa
        "europe-west1": 185,     # Belgium
        "europe-west2": 225,     # London
        "europe-west3": 338,     # Frankfurt
        "europe-west4": 276,     # Netherlands
        "europe-north1": 8,      # Finland - Hydro (cleanest!)
        "asia-east1": 509,       # Taiwan
        "asia-northeast1": 465,  # Tokyo
        "asia-southeast1": 408,  # Singapore
        "australia-southeast1": 660,  # Sydney
        "southamerica-east1": 74,     # São Paulo - Hydro
    },
    
    # GitHub Actions Runners (estimated based on Azure infrastructure)
    "github": {
        "ubuntu-latest": 350,    # Default - Azure US regions average
        "windows-latest": 350,   # Default - Azure US regions average
        "macos-latest": 300,     # Mac - typically California
        "self-hosted": 400,      # Unknown - conservative estimate
    }
}

# Region latency estimates (ms) from US East baseline
REGION_LATENCY = {
    "aws": {
        "us-east-1": 10, "us-east-2": 15, "us-west-1": 70, "us-west-2": 80,
        "eu-west-1": 85, "eu-west-2": 90, "eu-west-3": 95, "eu-central-1": 100,
        "eu-north-1": 110, "ap-northeast-1": 170, "ap-southeast-1": 200,
        "ap-southeast-2": 220, "ap-south-1": 180, "sa-east-1": 130, "ca-central-1": 25,
    },
    "azure": {
        "eastus": 10, "eastus2": 15, "westus": 70, "westus2": 80,
        "westeurope": 90, "northeurope": 85, "uksouth": 90, "francecentral": 95,
        "swedencentral": 110, "germanywestcentral": 100, "australiaeast": 220,
        "japaneast": 170, "southeastasia": 200, "centralindia": 180,
        "brazilsouth": 130, "canadacentral": 25,
    },
    "gcp": {
        "us-east1": 10, "us-east4": 10, "us-west1": 70, "us-west4": 60,
        "us-central1": 40, "europe-west1": 90, "europe-west2": 90,
        "europe-west3": 100, "europe-west4": 90, "europe-north1": 110,
        "asia-east1": 180, "asia-northeast1": 170, "asia-southeast1": 200,
        "australia-southeast1": 220, "southamerica-east1": 130,
    }
}

# Pricing multipliers relative to us-east-1 baseline (1.0)
REGION_COST_MULTIPLIER = {
    "aws": {
        "us-east-1": 1.0, "us-east-2": 1.0, "us-west-1": 1.1, "us-west-2": 1.05,
        "eu-west-1": 1.15, "eu-west-2": 1.2, "eu-west-3": 1.18, "eu-central-1": 1.15,
        "eu-north-1": 1.12, "ap-northeast-1": 1.25, "ap-southeast-1": 1.2,
        "ap-southeast-2": 1.3, "ap-south-1": 1.1, "sa-east-1": 1.4, "ca-central-1": 1.05,
    }
}


class RegionOptimizer:
    """
    Optimizes cloud region selection based on carbon intensity, latency, and cost.
    
    The optimizer uses a weighted scoring system to balance:
    - Carbon intensity (environmental impact)
    - Latency (performance)
    - Cost (operational expense)
    """
    
    def __init__(self, 
                 carbon_weight: float = 0.5,
                 latency_weight: float = 0.3,
                 cost_weight: float = 0.2):
        """
        Initialize the Region Optimizer.
        
        Args:
            carbon_weight: Weight for carbon intensity (0-1)
            latency_weight: Weight for latency (0-1)
            cost_weight: Weight for cost (0-1)
        """
        self.carbon_weight = carbon_weight
        self.latency_weight = latency_weight
        self.cost_weight = cost_weight
        
        # Normalize weights
        total = carbon_weight + latency_weight + cost_weight
        if total > 0:
            self.carbon_weight /= total
            self.latency_weight /= total
            self.cost_weight /= total
    
    def get_carbon_intensity(self, provider: str, region: str) -> float:
        """Get carbon intensity for a specific region."""
        provider = provider.lower()
        if provider in REGION_CARBON_INTENSITY:
            return REGION_CARBON_INTENSITY[provider].get(region, 400)  # Default 400 if unknown
        return 400  # Conservative default
    
    def get_all_regions(self, provider: str) -> List[str]:
        """Get all available regions for a cloud provider."""
        provider = provider.lower()
        if provider in REGION_CARBON_INTENSITY:
            return list(REGION_CARBON_INTENSITY[provider].keys())
        return []
    
    def calculate_region_score(self, 
                               provider: str, 
                               region: str,
                               baseline_region: str = "us-east-1") -> Dict:
        """
        Calculate optimization score for a region.
        
        Lower score = better choice
        
        Returns:
            Dict with score breakdown
        """
        provider = provider.lower()
        
        # Get metrics
        carbon = self.get_carbon_intensity(provider, region)
        baseline_carbon = self.get_carbon_intensity(provider, baseline_region)
        
        latency = REGION_LATENCY.get(provider, {}).get(region, 100)
        baseline_latency = REGION_LATENCY.get(provider, {}).get(baseline_region, 10)
        
        cost_mult = REGION_COST_MULTIPLIER.get(provider, {}).get(region, 1.0)
        
        # Normalize scores (0-1 range, lower is better)
        max_carbon = max(REGION_CARBON_INTENSITY.get(provider, {}).values()) or 708
        min_carbon = min(REGION_CARBON_INTENSITY.get(provider, {}).values()) or 8
        carbon_score = (carbon - min_carbon) / (max_carbon - min_carbon) if max_carbon > min_carbon else 0.5
        
        max_latency = 250
        latency_score = min(latency / max_latency, 1.0)
        
        cost_score = (cost_mult - 1.0) / 0.5  # Normalize around 1.0 baseline
        cost_score = max(0, min(cost_score, 1.0))
        
        # Weighted total score
        total_score = (
            self.carbon_weight * carbon_score +
            self.latency_weight * latency_score +
            self.cost_weight * cost_score
        )
        
        # Calculate potential savings
        carbon_reduction = ((baseline_carbon - carbon) / baseline_carbon * 100) if baseline_carbon > 0 else 0
        
        return {
            "region": region,
            "provider": provider,
            "carbon_intensity_gco2_kwh": carbon,
            "latency_ms": latency,
            "cost_multiplier": cost_mult,
            "carbon_score": round(carbon_score, 3),
            "latency_score": round(latency_score, 3),
            "cost_score": round(cost_score, 3),
            "total_score": round(total_score, 3),
            "carbon_reduction_percent": round(carbon_reduction, 1),
            "is_green_region": carbon < 100  # Very clean regions
        }
    
    def get_best_region(self, 
                        provider: str,
                        exclude_regions: List[str] = None,
                        max_latency: int = None,
                        max_cost_multiplier: float = None) -> Dict:
        """
        Get the best region based on optimization criteria.
        
        Args:
            provider: Cloud provider (aws, azure, gcp)
            exclude_regions: Regions to exclude
            max_latency: Maximum acceptable latency (ms)
            max_cost_multiplier: Maximum cost multiplier
            
        Returns:
            Dict with best region recommendation
        """
        provider = provider.lower()
        exclude_regions = exclude_regions or []
        
        regions = self.get_all_regions(provider)
        if not regions:
            return {"error": f"Unknown provider: {provider}"}
        
        candidates = []
        for region in regions:
            if region in exclude_regions:
                continue
                
            score_data = self.calculate_region_score(provider, region)
            
            # Apply constraints
            if max_latency and score_data["latency_ms"] > max_latency:
                continue
            if max_cost_multiplier and score_data["cost_multiplier"] > max_cost_multiplier:
                continue
                
            candidates.append(score_data)
        
        if not candidates:
            return {"error": "No regions match the specified constraints"}
        
        # Sort by total score (lower is better)
        candidates.sort(key=lambda x: x["total_score"])
        
        best = candidates[0]
        return {
            "recommended_region": best["region"],
            "provider": provider,
            "carbon_intensity_gco2_kwh": best["carbon_intensity_gco2_kwh"],
            "estimated_latency_ms": best["latency_ms"],
            "cost_multiplier": best["cost_multiplier"],
            "carbon_reduction_vs_default": best["carbon_reduction_percent"],
            "is_green_region": best["is_green_region"],
            "optimization_score": best["total_score"],
            "all_candidates": candidates[:5],  # Top 5 alternatives
            "weights_used": {
                "carbon": self.carbon_weight,
                "latency": self.latency_weight,
                "cost": self.cost_weight
            }
        }
    
    def get_greenest_regions(self, provider: str = None, top_n: int = 5) -> List[Dict]:
        """
        Get the greenest (lowest carbon) regions across providers.
        
        Args:
            provider: Specific provider or None for all
            top_n: Number of top regions to return
            
        Returns:
            List of greenest regions with details
        """
        all_regions = []
        
        providers = [provider] if provider else ["aws", "azure", "gcp"]
        
        for p in providers:
            p = p.lower()
            if p not in REGION_CARBON_INTENSITY:
                continue
                
            for region, carbon in REGION_CARBON_INTENSITY[p].items():
                all_regions.append({
                    "provider": p,
                    "region": region,
                    "carbon_intensity_gco2_kwh": carbon,
                    "is_green_region": carbon < 100
                })
        
        # Sort by carbon intensity
        all_regions.sort(key=lambda x: x["carbon_intensity_gco2_kwh"])
        
        return all_regions[:top_n]
    
    def estimate_carbon_savings(self,
                                current_region: str,
                                recommended_region: str,
                                provider: str,
                                energy_kwh: float) -> Dict:
        """
        Estimate carbon savings from switching regions.
        
        Args:
            current_region: Current region
            recommended_region: Recommended region
            provider: Cloud provider
            energy_kwh: Energy consumption in kWh
            
        Returns:
            Dict with savings estimates
        """
        current_carbon = self.get_carbon_intensity(provider, current_region)
        new_carbon = self.get_carbon_intensity(provider, recommended_region)
        
        current_co2_kg = energy_kwh * current_carbon / 1000  # Convert g to kg
        new_co2_kg = energy_kwh * new_carbon / 1000
        
        savings_kg = current_co2_kg - new_co2_kg
        savings_percent = (savings_kg / current_co2_kg * 100) if current_co2_kg > 0 else 0
        
        return {
            "current_region": current_region,
            "recommended_region": recommended_region,
            "energy_kwh": energy_kwh,
            "current_carbon_intensity": current_carbon,
            "new_carbon_intensity": new_carbon,
            "current_co2_kg": round(current_co2_kg, 6),
            "new_co2_kg": round(new_co2_kg, 6),
            "co2_savings_kg": round(savings_kg, 6),
            "co2_savings_percent": round(savings_percent, 1),
            "equivalent_trees_yearly": round(savings_kg / 21, 2)  # ~21kg CO2 per tree/year
        }
    
    def get_region_comparison(self, provider: str, regions: List[str] = None) -> List[Dict]:
        """
        Compare multiple regions for decision making.
        
        Args:
            provider: Cloud provider
            regions: Specific regions to compare (or all if None)
            
        Returns:
            List of region comparisons sorted by optimization score
        """
        provider = provider.lower()
        
        if regions is None:
            regions = self.get_all_regions(provider)
        
        comparisons = []
        for region in regions:
            score_data = self.calculate_region_score(provider, region)
            comparisons.append(score_data)
        
        # Sort by total score
        comparisons.sort(key=lambda x: x["total_score"])
        
        return comparisons
