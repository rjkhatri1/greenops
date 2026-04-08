from datetime import datetime
from typing import Any, Dict


class GCPConnector:
    """Placeholder for GCP integration.

    Full integration usually uses Google Cloud Billing Export (BigQuery) or
    Cloud Billing API + Monitoring API.

    For this FYP codebase, this connector returns a structured not-implemented
    response so the API surface exists and can be expanded later.
    """

    def get_billing_summary(self, *args, **kwargs) -> Dict[str, Any]:
        return {
            "provider": "gcp",
            "service": "billing",
            "error": "Not implemented: configure GCP Billing export or Cloud Billing API.",
            "fetched_at": datetime.utcnow().isoformat(),
        }

    def get_monitoring_metrics(self, *args, **kwargs) -> Dict[str, Any]:
        return {
            "provider": "gcp",
            "service": "monitoring",
            "error": "Not implemented: configure Google Cloud Monitoring API.",
            "fetched_at": datetime.utcnow().isoformat(),
        }
