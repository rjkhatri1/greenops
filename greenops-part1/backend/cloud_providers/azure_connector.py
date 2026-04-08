import os
from datetime import datetime
from typing import Any, Dict, Optional

import requests


class AzureConnector:
    """Minimal Azure Cost Management integration.

    This uses OAuth client-credentials to fetch an access token and then
    calls Cost Management Query.

    Env vars:
      AZURE_TENANT_ID, AZURE_CLIENT_ID, AZURE_CLIENT_SECRET, AZURE_SUBSCRIPTION_ID

    Note: For the FYP, returning structured data (or error) is sufficient
    for a live demo.
    """

    def __init__(
        self,
        tenant_id: Optional[str] = None,
        client_id: Optional[str] = None,
        client_secret: Optional[str] = None,
        subscription_id: Optional[str] = None,
    ):
        self.tenant_id = tenant_id or os.getenv("AZURE_TENANT_ID")
        self.client_id = client_id or os.getenv("AZURE_CLIENT_ID")
        self.client_secret = client_secret or os.getenv("AZURE_CLIENT_SECRET")
        self.subscription_id = subscription_id or os.getenv("AZURE_SUBSCRIPTION_ID")

    def _configured(self) -> bool:
        return bool(self.tenant_id and self.client_id and self.client_secret and self.subscription_id)

    def _get_token(self) -> Dict[str, Any]:
        url = f"https://login.microsoftonline.com/{self.tenant_id}/oauth2/v2.0/token"
        data = {
            "client_id": self.client_id,
            "client_secret": self.client_secret,
            "grant_type": "client_credentials",
            "scope": "https://management.azure.com/.default",
        }
        r = requests.post(url, data=data, timeout=20)
        return {"status_code": r.status_code, "json": r.json()}

    def query_cost_management(self, query: Dict[str, Any]) -> Dict[str, Any]:
        if not self._configured():
            return {
                "provider": "azure",
                "service": "cost_management",
                "error": "Azure credentials not configured. Set AZURE_TENANT_ID, AZURE_CLIENT_ID, AZURE_CLIENT_SECRET, AZURE_SUBSCRIPTION_ID.",
                "fetched_at": datetime.utcnow().isoformat(),
            }

        token_resp = self._get_token()
        if token_resp.get("status_code") != 200:
            return {
                "provider": "azure",
                "service": "cost_management",
                "error": "Failed to obtain Azure access token",
                "token_response": token_resp,
                "fetched_at": datetime.utcnow().isoformat(),
            }

        access_token = token_resp["json"].get("access_token")
        url = (
            f"https://management.azure.com/subscriptions/{self.subscription_id}"
            "/providers/Microsoft.CostManagement/query?api-version=2023-03-01"
        )
        headers = {"Authorization": f"Bearer {access_token}", "Content-Type": "application/json"}

        r = requests.post(url, json=query, headers=headers, timeout=30)
        return {
            "provider": "azure",
            "service": "cost_management",
            "subscription_id": self.subscription_id,
            "status_code": r.status_code,
            "data": r.json() if r.content else None,
            "fetched_at": datetime.utcnow().isoformat(),
        }
