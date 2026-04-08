"""
Time Optimizer - Carbon-Aware Scheduling
=========================================
Schedules CI/CD builds during optimal time periods when grid carbon
intensity is lowest (off-peak hours, high renewable generation).

Part of GreenOps Energy-Aware DevOps Platform
"""

from datetime import datetime, timedelta
from typing import Dict, List, Optional, Tuple
import json

# Off-peak hours by region (UTC) - when grid is typically cleaner
# Based on typical renewable energy patterns and grid demand
OFF_PEAK_HOURS = {
    # US regions - solar midday, wind varies
    "us-east": {
        "best_hours": [10, 11, 12, 13, 14, 15],  # Solar peak
        "good_hours": [2, 3, 4, 5, 22, 23],      # Low demand
        "avoid_hours": [17, 18, 19, 20],          # Peak demand
        "timezone_offset": -5  # EST
    },
    "us-west": {
        "best_hours": [11, 12, 13, 14, 15, 16],  # Solar peak (later)
        "good_hours": [2, 3, 4, 5, 23, 0],
        "avoid_hours": [17, 18, 19, 20, 21],
        "timezone_offset": -8  # PST
    },
    
    # European regions - good wind, variable solar
    "eu-west": {
        "best_hours": [11, 12, 13, 14, 15],      # Midday
        "good_hours": [2, 3, 4, 5, 6, 22, 23],   # Low demand + wind
        "avoid_hours": [17, 18, 19, 20],
        "timezone_offset": 0  # GMT
    },
    "eu-central": {
        "best_hours": [11, 12, 13, 14, 15],
        "good_hours": [2, 3, 4, 5, 23, 0],
        "avoid_hours": [18, 19, 20, 21],
        "timezone_offset": 1  # CET
    },
    "eu-north": {
        "best_hours": list(range(24)),  # Always clean (hydro)
        "good_hours": list(range(24)),
        "avoid_hours": [],
        "timezone_offset": 1
    },
    
    # Asia-Pacific
    "ap-northeast": {
        "best_hours": [10, 11, 12, 13, 14],
        "good_hours": [2, 3, 4, 5, 23, 0],
        "avoid_hours": [18, 19, 20, 21],
        "timezone_offset": 9  # JST
    },
    "ap-southeast": {
        "best_hours": [10, 11, 12, 13, 14, 15],
        "good_hours": [2, 3, 4, 5, 6],
        "avoid_hours": [18, 19, 20, 21],
        "timezone_offset": 8  # SGT
    },
    
    # South America
    "sa-east": {
        "best_hours": list(range(24)),  # Hydro - always clean
        "good_hours": list(range(24)),
        "avoid_hours": [],
        "timezone_offset": -3  # BRT
    }
}

# Map cloud regions to time zones
REGION_TO_TIMEZONE = {
    # AWS
    "us-east-1": "us-east", "us-east-2": "us-east",
    "us-west-1": "us-west", "us-west-2": "us-west",
    "eu-west-1": "eu-west", "eu-west-2": "eu-west", "eu-west-3": "eu-central",
    "eu-central-1": "eu-central", "eu-north-1": "eu-north",
    "ap-northeast-1": "ap-northeast", "ap-southeast-1": "ap-southeast",
    "ap-southeast-2": "ap-southeast", "ap-south-1": "ap-southeast",
    "sa-east-1": "sa-east", "ca-central-1": "us-east",
    
    # Azure
    "eastus": "us-east", "eastus2": "us-east", "westus": "us-west", "westus2": "us-west",
    "northeurope": "eu-west", "westeurope": "eu-central", "uksouth": "eu-west",
    "francecentral": "eu-central", "swedencentral": "eu-north",
    "germanywestcentral": "eu-central", "japaneast": "ap-northeast",
    "southeastasia": "ap-southeast", "australiaeast": "ap-southeast",
    "centralindia": "ap-southeast", "brazilsouth": "sa-east",
    "canadacentral": "us-east",
    
    # GCP
    "us-east1": "us-east", "us-east4": "us-east", "us-west1": "us-west",
    "us-west4": "us-west", "us-central1": "us-east",
    "europe-west1": "eu-central", "europe-west2": "eu-west",
    "europe-west3": "eu-central", "europe-west4": "eu-central",
    "europe-north1": "eu-north", "asia-east1": "ap-northeast",
    "asia-northeast1": "ap-northeast", "asia-southeast1": "ap-southeast",
    "australia-southeast1": "ap-southeast", "southamerica-east1": "sa-east",
}

# Carbon intensity variation by time of day (multiplier)
# 1.0 = average, <1.0 = cleaner, >1.0 = dirtier
TIME_CARBON_MULTIPLIER = {
    "best": 0.7,      # 30% cleaner during best hours
    "good": 0.85,     # 15% cleaner during good hours
    "normal": 1.0,    # Average
    "avoid": 1.25     # 25% dirtier during peak hours
}


class TimeOptimizer:
    """
    Optimizes build scheduling based on time-of-day carbon intensity patterns.
    
    Features:
    - Identifies optimal time windows for builds
    - Estimates carbon savings from delayed execution
    - Supports build batching for efficiency
    - Provides scheduling recommendations
    """
    
    def __init__(self, max_delay_hours: int = 6):
        """
        Initialize the Time Optimizer.
        
        Args:
            max_delay_hours: Maximum hours a build can be delayed
        """
        self.max_delay_hours = max_delay_hours
    
    def get_timezone_info(self, region: str) -> Dict:
        """Get timezone information for a region."""
        tz_key = REGION_TO_TIMEZONE.get(region, "us-east")
        tz_info = OFF_PEAK_HOURS.get(tz_key, OFF_PEAK_HOURS["us-east"])
        return {
            "timezone_key": tz_key,
            "offset_hours": tz_info["timezone_offset"],
            "best_hours": tz_info["best_hours"],
            "good_hours": tz_info["good_hours"],
            "avoid_hours": tz_info["avoid_hours"]
        }
    
    def get_current_time_quality(self, region: str, utc_hour: int = None) -> Dict:
        """
        Assess the current time quality for running builds.
        
        Args:
            region: Cloud region
            utc_hour: Hour in UTC (0-23), defaults to current
            
        Returns:
            Dict with time quality assessment
        """
        if utc_hour is None:
            utc_hour = datetime.utcnow().hour
        
        tz_info = self.get_timezone_info(region)
        local_hour = (utc_hour + tz_info["offset_hours"]) % 24
        
        # Determine time quality
        if local_hour in tz_info["best_hours"]:
            quality = "best"
            recommendation = "Run now - optimal carbon intensity"
            carbon_multiplier = TIME_CARBON_MULTIPLIER["best"]
        elif local_hour in tz_info["good_hours"]:
            quality = "good"
            recommendation = "Good time to run - below average carbon"
            carbon_multiplier = TIME_CARBON_MULTIPLIER["good"]
        elif local_hour in tz_info["avoid_hours"]:
            quality = "avoid"
            recommendation = "Consider delaying - peak carbon hours"
            carbon_multiplier = TIME_CARBON_MULTIPLIER["avoid"]
        else:
            quality = "normal"
            recommendation = "Average carbon intensity"
            carbon_multiplier = TIME_CARBON_MULTIPLIER["normal"]
        
        return {
            "region": region,
            "utc_hour": utc_hour,
            "local_hour": local_hour,
            "time_quality": quality,
            "carbon_multiplier": carbon_multiplier,
            "recommendation": recommendation,
            "is_optimal": quality in ["best", "good"]
        }
    
    def get_next_optimal_window(self, 
                                 region: str,
                                 from_time: datetime = None,
                                 min_window_hours: int = 1) -> Dict:
        """
        Find the next optimal time window for running builds.
        
        Args:
            region: Cloud region
            from_time: Start searching from this time (default: now)
            min_window_hours: Minimum window duration needed
            
        Returns:
            Dict with next optimal window details
        """
        if from_time is None:
            from_time = datetime.utcnow()
        
        tz_info = self.get_timezone_info(region)
        
        # Search up to max_delay_hours ahead
        best_window = None
        
        for hours_ahead in range(self.max_delay_hours + 1):
            check_time = from_time + timedelta(hours=hours_ahead)
            check_hour_utc = check_time.hour
            local_hour = (check_hour_utc + tz_info["offset_hours"]) % 24
            
            if local_hour in tz_info["best_hours"]:
                # Check if window is long enough
                window_length = 0
                for h in range(min_window_hours):
                    next_local = (local_hour + h) % 24
                    if next_local in tz_info["best_hours"] or next_local in tz_info["good_hours"]:
                        window_length += 1
                    else:
                        break
                
                if window_length >= min_window_hours:
                    best_window = {
                        "start_time": check_time.isoformat(),
                        "delay_hours": hours_ahead,
                        "window_length_hours": window_length,
                        "quality": "best",
                        "carbon_multiplier": TIME_CARBON_MULTIPLIER["best"]
                    }
                    break
        
        # If no "best" window found, look for "good"
        if best_window is None:
            for hours_ahead in range(self.max_delay_hours + 1):
                check_time = from_time + timedelta(hours=hours_ahead)
                check_hour_utc = check_time.hour
                local_hour = (check_hour_utc + tz_info["offset_hours"]) % 24
                
                if local_hour in tz_info["good_hours"]:
                    best_window = {
                        "start_time": check_time.isoformat(),
                        "delay_hours": hours_ahead,
                        "window_length_hours": 1,
                        "quality": "good",
                        "carbon_multiplier": TIME_CARBON_MULTIPLIER["good"]
                    }
                    break
        
        if best_window is None:
            # No optimal window within max delay
            return {
                "region": region,
                "found_window": False,
                "recommendation": "No optimal window within delay limit. Run now or wait longer.",
                "current_quality": self.get_current_time_quality(region)
            }
        
        return {
            "region": region,
            "found_window": True,
            **best_window,
            "current_quality": self.get_current_time_quality(region)
        }
    
    def estimate_delay_savings(self,
                               region: str,
                               energy_kwh: float,
                               base_carbon_gco2_kwh: float,
                               delay_hours: int = None) -> Dict:
        """
        Estimate carbon savings from delaying a build.
        
        Args:
            region: Cloud region
            energy_kwh: Estimated energy consumption
            base_carbon_gco2_kwh: Base carbon intensity for the region
            delay_hours: Hours to delay (None = find optimal)
            
        Returns:
            Dict with savings estimates
        """
        current_quality = self.get_current_time_quality(region)
        
        if delay_hours is not None:
            # Calculate savings for specific delay
            future_time = datetime.utcnow() + timedelta(hours=delay_hours)
            future_quality = self.get_current_time_quality(region, future_time.hour)
        else:
            # Find optimal delay
            optimal = self.get_next_optimal_window(region)
            if not optimal.get("found_window", False):
                return {
                    "region": region,
                    "can_save": False,
                    "reason": "No optimal window available"
                }
            delay_hours = optimal["delay_hours"]
            future_quality = {
                "carbon_multiplier": optimal["carbon_multiplier"]
            }
        
        # Calculate CO2 emissions
        current_co2 = energy_kwh * base_carbon_gco2_kwh * current_quality["carbon_multiplier"] / 1000
        future_co2 = energy_kwh * base_carbon_gco2_kwh * future_quality["carbon_multiplier"] / 1000
        
        savings_kg = current_co2 - future_co2
        savings_percent = (savings_kg / current_co2 * 100) if current_co2 > 0 else 0
        
        return {
            "region": region,
            "can_save": savings_kg > 0,
            "delay_hours": delay_hours,
            "current_carbon_multiplier": current_quality["carbon_multiplier"],
            "future_carbon_multiplier": future_quality.get("carbon_multiplier", 1.0),
            "energy_kwh": energy_kwh,
            "current_co2_kg": round(current_co2, 6),
            "future_co2_kg": round(future_co2, 6),
            "co2_savings_kg": round(savings_kg, 6),
            "co2_savings_percent": round(savings_percent, 1),
            "recommendation": f"Delay by {delay_hours}h to save {savings_percent:.1f}% CO2" if savings_kg > 0 else "Run now"
        }
    
    def get_schedule_recommendation(self,
                                    region: str,
                                    build_priority: str = "normal",
                                    estimated_duration_minutes: int = 30) -> Dict:
        """
        Get a comprehensive scheduling recommendation.
        
        Args:
            region: Cloud region
            build_priority: "urgent", "normal", or "low"
            estimated_duration_minutes: Expected build duration
            
        Returns:
            Dict with scheduling recommendation
        """
        current_quality = self.get_current_time_quality(region)
        optimal_window = self.get_next_optimal_window(
            region, 
            min_window_hours=max(1, estimated_duration_minutes // 60 + 1)
        )
        
        # Decision logic based on priority
        if build_priority == "urgent":
            return {
                "action": "run_now",
                "reason": "Urgent build - immediate execution required",
                "current_quality": current_quality,
                "carbon_impact": "Will use current grid carbon intensity"
            }
        
        if current_quality["is_optimal"]:
            return {
                "action": "run_now",
                "reason": f"Current time is {current_quality['time_quality']} for carbon efficiency",
                "current_quality": current_quality,
                "carbon_multiplier": current_quality["carbon_multiplier"]
            }
        
        if build_priority == "low" and optimal_window.get("found_window"):
            return {
                "action": "delay",
                "delay_hours": optimal_window["delay_hours"],
                "scheduled_time": optimal_window["start_time"],
                "reason": f"Low priority - delay {optimal_window['delay_hours']}h for {int((1-optimal_window['carbon_multiplier'])*100)}% carbon savings",
                "current_quality": current_quality,
                "future_quality": optimal_window["quality"],
                "estimated_savings_percent": round((1 - optimal_window["carbon_multiplier"]) * 100, 1)
            }
        
        # Normal priority - balance carbon and timeliness
        if optimal_window.get("found_window") and optimal_window["delay_hours"] <= 2:
            return {
                "action": "delay",
                "delay_hours": optimal_window["delay_hours"],
                "scheduled_time": optimal_window["start_time"],
                "reason": f"Short delay of {optimal_window['delay_hours']}h recommended for carbon savings",
                "current_quality": current_quality,
                "future_quality": optimal_window["quality"]
            }
        
        return {
            "action": "run_now",
            "reason": "No significant benefit from delay within acceptable timeframe",
            "current_quality": current_quality,
            "alternative": optimal_window if optimal_window.get("found_window") else None
        }
    
    def batch_builds(self, 
                     builds: List[Dict],
                     region: str) -> Dict:
        """
        Optimize scheduling for multiple builds by batching.
        
        Args:
            builds: List of builds with 'id', 'priority', 'estimated_minutes'
            region: Cloud region
            
        Returns:
            Dict with batched schedule
        """
        urgent = []
        normal = []
        low = []
        
        for build in builds:
            priority = build.get("priority", "normal")
            if priority == "urgent":
                urgent.append(build)
            elif priority == "low":
                low.append(build)
            else:
                normal.append(build)
        
        schedule = {
            "immediate": [],
            "batched": [],
            "delayed": []
        }
        
        # Urgent builds run immediately
        for build in urgent:
            schedule["immediate"].append({
                "build_id": build.get("id"),
                "action": "run_now",
                "reason": "Urgent priority"
            })
        
        # Check current time quality
        current_quality = self.get_current_time_quality(region)
        
        if current_quality["is_optimal"]:
            # Run normal builds now if time is good
            for build in normal:
                schedule["immediate"].append({
                    "build_id": build.get("id"),
                    "action": "run_now",
                    "reason": f"Current time is optimal ({current_quality['time_quality']})"
                })
        else:
            # Batch normal builds for next optimal window
            optimal = self.get_next_optimal_window(region)
            if optimal.get("found_window") and optimal["delay_hours"] <= 3:
                for build in normal:
                    schedule["batched"].append({
                        "build_id": build.get("id"),
                        "action": "batch",
                        "scheduled_time": optimal["start_time"],
                        "delay_hours": optimal["delay_hours"]
                    })
            else:
                for build in normal:
                    schedule["immediate"].append({
                        "build_id": build.get("id"),
                        "action": "run_now",
                        "reason": "No optimal window within acceptable delay"
                    })
        
        # Low priority builds wait for best window
        optimal = self.get_next_optimal_window(region)
        for build in low:
            if optimal.get("found_window"):
                schedule["delayed"].append({
                    "build_id": build.get("id"),
                    "action": "delay",
                    "scheduled_time": optimal["start_time"],
                    "delay_hours": optimal["delay_hours"]
                })
            else:
                schedule["batched"].append({
                    "build_id": build.get("id"),
                    "action": "run_when_optimal",
                    "reason": "Waiting for optimal window"
                })
        
        return {
            "region": region,
            "current_time_quality": current_quality,
            "schedule": schedule,
            "summary": {
                "immediate_count": len(schedule["immediate"]),
                "batched_count": len(schedule["batched"]),
                "delayed_count": len(schedule["delayed"])
            }
        }
