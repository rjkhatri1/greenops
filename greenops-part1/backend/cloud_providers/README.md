# Cloud Provider Integrations

This package contains high-priority FYP integrations:

- **AWS**: Cost Explorer + CloudWatch
- **Azure**: Cost Management Query API
- **GCP**: Stub (to be implemented later)
- **Electricity Maps**: Carbon intensity (zone-based)

## Environment variables

```bash
# AWS
AWS_ACCESS_KEY_ID=...
AWS_SECRET_ACCESS_KEY=...
AWS_REGION=us-east-1

# Azure
AZURE_SUBSCRIPTION_ID=...
AZURE_CLIENT_ID=...
AZURE_CLIENT_SECRET=...
AZURE_TENANT_ID=...

# Electricity Maps
ELECTRICITY_MAPS_API_KEY=...
```

## API endpoints

Once registered in `backend/app.py`:

- `GET /api/cloud/status`
- `GET /api/cloud/aws/cost?start=YYYY-MM-DD&end=YYYY-MM-DD&group_by=SERVICE`
- `GET /api/cloud/aws/cloudwatch?namespace=AWS/EC2&metric_name=CPUUtilization&minutes_back=60`
- `POST /api/cloud/azure/cost/query`
- `GET /api/cloud/gcp/status`
- `GET /api/cloud/carbon-intensity/latest?zone=FR`
