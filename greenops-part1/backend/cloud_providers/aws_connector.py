import os
from datetime import datetime
from typing import Any, Dict, Optional

import boto3
from botocore.exceptions import BotoCoreError, ClientError


class AWSConnector:
    """Minimal AWS integration for Cost Explorer + CloudWatch.

    Designed for demo and FYP verification: provides cost breakdown and
    lightweight metrics retrieval. Returns structured errors when AWS
    credentials are missing.
    """

    def __init__(self, region_name: Optional[str] = None):
        self.region_name = region_name or os.getenv("AWS_REGION", "us-east-1")

    def _session(self):
        # boto3 will source credentials from env/instance profile/etc.
        return boto3.session.Session(region_name=self.region_name)

    def get_cost_and_usage(
        self,
        start: str,
        end: str,
        granularity: str = "DAILY",
        group_by: str = "SERVICE",
        metrics = ("UnblendedCost",),
    ) -> Dict[str, Any]:
        """Wrapper around AWS Cost Explorer get_cost_and_usage.

        Args:
            start/end: YYYY-MM-DD
        """
        try:
            ce = self._session().client("ce")
            resp = ce.get_cost_and_usage(
                TimePeriod={"Start": start, "End": end},
                Granularity=granularity,
                Metrics=list(metrics),
                GroupBy=[{"Type": "DIMENSION", "Key": group_by}],
            )
            return {
                "provider": "aws",
                "service": "cost_explorer",
                "region": self.region_name,
                "start": start,
                "end": end,
                "granularity": granularity,
                "group_by": group_by,
                "data": resp,
                "fetched_at": datetime.utcnow().isoformat(),
            }
        except (ClientError, BotoCoreError) as e:
            return {
                "provider": "aws",
                "service": "cost_explorer",
                "region": self.region_name,
                "start": start,
                "end": end,
                "error": str(e),
                "fetched_at": datetime.utcnow().isoformat(),
            }

    def get_cloudwatch_metric_statistics(
        self,
        namespace: str,
        metric_name: str,
        start_time,
        end_time,
        period: int = 300,
        stat: str = "Average",
        dimensions: Optional[list] = None,
        unit: Optional[str] = None,
    ) -> Dict[str, Any]:
        """Wrapper around CloudWatch get_metric_statistics."""
        try:
            cw = self._session().client("cloudwatch")
            kwargs: Dict[str, Any] = {
                "Namespace": namespace,
                "MetricName": metric_name,
                "StartTime": start_time,
                "EndTime": end_time,
                "Period": period,
                "Statistics": [stat],
            }
            if dimensions:
                kwargs["Dimensions"] = dimensions
            if unit:
                kwargs["Unit"] = unit

            resp = cw.get_metric_statistics(**kwargs)
            return {
                "provider": "aws",
                "service": "cloudwatch",
                "region": self.region_name,
                "namespace": namespace,
                "metric_name": metric_name,
                "period": period,
                "stat": stat,
                "data": resp,
                "fetched_at": datetime.utcnow().isoformat(),
            }
        except (ClientError, BotoCoreError) as e:
            return {
                "provider": "aws",
                "service": "cloudwatch",
                "region": self.region_name,
                "namespace": namespace,
                "metric_name": metric_name,
                "error": str(e),
                "fetched_at": datetime.utcnow().isoformat(),
            }
