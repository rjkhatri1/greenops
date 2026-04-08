import os
from datetime import datetime
from typing import Any, Dict, Optional

import requests


class ElectricityMapsClient:
    """Client for Electricity Maps carbon intensity API.

    Docs: https://api.electricitymap.org/

    Env var:
      ELECTRICITY_MAPS_API_KEY

    Note: Electricity Maps uses "zones" (not cloud regions). Mapping from cloud
    region -> zone is implementation-specific; this client intentionally keeps
    the API generic.
    """

    BASE_URL = "https://api.electricitymap.org/v3"

    def __init__(self, api_key: Optional[str] = None):
        self.api_key = api_key or os.getenv("ELECTRICITY_MAPS_API_KEY")

    def _headers(self) -> Dict[str, str]:
        return {"auth-token": self.api_key} if self.api_key else {}

    # --- Cloud-region -> Electricity Maps zone mapping ---
    # Minimal mapping for demo purposes. Extend as needed.
    # Reference: Electricity Maps zones depend on country / grid region.
    CLOUD_REGION_TO_ZONE: Dict[str, Dict[str, str]] = {
        "aws": {
            "us-east-1": "US-MACA", # Mid-Atlantic
            "us-east-2": "US-RFC-CE", # Ohio
            "us-west-1": "US-CAL-CISO", # N. California
            "us-west-2": "US-NW-BPAT", # Oregon
            "eu-west-1": "IE", # Ireland
            "eu-west-2": "GB", # London
            "eu-central-1": "DE", # Frankfurt
            "eu-north-1": "SE", # Stockholm
            "ap-south-1": "IN-WE", # Mumbai
            "ap-southeast-1": "SG", # Singapore
            "ap-southeast-2": "AU-NSW", # Sydney
            "ap-northeast-1": "JP-TK", # Tokyo
        },
        "azure": {
            "eastus": "US-MACA",
            "eastus2": "US-MACA",
            "westus": "US-CAL-CISO",
            "centralus": "US-CENT-SWPP",
            "westeurope": "NL",
            "northeurope": "IE",
            "centralindia": "IN-WE",
            "uksouth": "GB",
            "japanwest": "JP-WE",
        },
        "gcp": {
            "us-central1": "US-CENT-SWPP",
            "us-east1": "US-SE-SOCO",
            "us-west1": "US-NW-PACW",
            "europe-north1": "FI",
            "europe-west1": "BE",
            "europe-west2": "GB",
            "europe-west3": "DE",
            "asia-south1": "IN-WE",
            "australia-southeast1": "AU-NSW",
        },
    }

    def resolve_zone(self, provider: str, region: str) -> Optional[str]:
        provider = (provider or "").lower().strip()
        region = (region or "").strip()
        return self.CLOUD_REGION_TO_ZONE.get(provider, {}).get(region)

    def carbon_intensity_latest(self, zone: str) -> Dict[str, Any]:
        if not self.api_key:
            return {
                "provider": "electricitymaps",
                "service": "carbon_intensity_latest",
                "zone": zone,
                "error": "ELECTRICITY_MAPS_API_KEY not configured",
                "fetched_at": datetime.utcnow().isoformat(),
            }

        url = f"{self.BASE_URL}/carbon-intensity/latest"
        r = requests.get(url, params={"zone": zone}, headers=self._headers(), timeout=20)
        return {
            "provider": "electricitymaps",
            "service": "carbon_intensity_latest",
            "zone": zone,
            "status_code": r.status_code,
            "data": r.json() if r.content else None,
            "fetched_at": datetime.utcnow().isoformat(),
        }

    def carbon_intensity_by_cloud_region(self, provider: str, region: str) -> Dict[str, Any]:
        """Convenience helper: map cloud region to Electricity Maps zone and fetch intensity."""
        zone = self.resolve_zone(provider=provider, region=region)
        if not zone:
            return {
                "provider": "electricitymaps",
                "service": "carbon_intensity_by_cloud_region",
                "cloud_provider": provider,
                "cloud_region": region,
                "error": "No mapping for cloud provider/region. Extend CLOUD_REGION_TO_ZONE.",
                "fetched_at": datetime.utcnow().isoformat(),
            }

        resp = self.carbon_intensity_latest(zone=zone)
        return {
            "provider": "electricitymaps",
            "service": "carbon_intensity_by_cloud_region",
            "cloud_provider": provider,
            "cloud_region": region,
            "zone": zone,
            "result": resp,
            "fetched_at": datetime.utcnow().isoformat(),
        }
