"""Cloud provider integrations for GreenOps.

This package provides connectors for AWS/Azure/GCP cost + metrics APIs
and a carbon intensity provider (Electricity Maps).

All connectors are written to degrade gracefully when credentials are not
configured, returning structured errors instead of crashing the API.
"""

from .aws_connector import AWSConnector
from .azure_connector import AzureConnector
from .gcp_connector import GCPConnector
from .carbon_intensity import ElectricityMapsClient

__all__ = ["AWSConnector", "AzureConnector", "GCPConnector", "ElectricityMapsClient"]
