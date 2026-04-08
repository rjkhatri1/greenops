"""Cloud provider integration routes.

High priority FYP task: expose cloud cost + metrics + carbon-intensity endpoints.

All endpoints degrade gracefully when credentials are missing.
"""

from datetime import datetime, timedelta

from flask import Blueprint, jsonify, request

from cloud_providers import AWSConnector, AzureConnector, GCPConnector, ElectricityMapsClient

cloud_api = Blueprint("cloud_api", __name__, url_prefix="/api/cloud")


@cloud_api.route("/status", methods=["GET"])
def status():
    return jsonify({
        "status": "ok",
        "now": datetime.utcnow().isoformat(),
        "providers": ["aws", "azure", "gcp", "electricitymaps"],
    })


@cloud_api.route("/aws/cost", methods=["GET"])
def aws_cost():
    """Fetch AWS cost (Cost Explorer).

    Query params:
      start=YYYY-MM-DD (default: today-7)
      end=YYYY-MM-DD (default: today)
      granularity=DAILY|MONTHLY (default: DAILY)
      group_by=SERVICE|LINKED_ACCOUNT|REGION (default: SERVICE)
    """
    today = datetime.utcnow().date()
    start = request.args.get("start") or str(today - timedelta(days=7))
    end = request.args.get("end") or str(today)
    granularity = request.args.get("granularity", "DAILY")
    group_by = request.args.get("group_by", "SERVICE")

    conn = AWSConnector(region_name=request.args.get("aws_region"))
    return jsonify(conn.get_cost_and_usage(start=start, end=end, granularity=granularity, group_by=group_by))


@cloud_api.route("/aws/cloudwatch", methods=["GET"])
def aws_cloudwatch():
    """Fetch basic AWS CloudWatch metric statistics.

    Query params:
      namespace (required) e.g. AWS/EC2
      metric_name (required) e.g. CPUUtilization
      period seconds (default 300)
      stat (default Average)
      minutes_back (default 60)

    Dimensions can be passed as repeated params:
      dimension_name=InstanceId&dimension_value=i-123...
    """
    namespace = request.args.get("namespace")
    metric_name = request.args.get("metric_name")
    if not namespace or not metric_name:
        return jsonify({"error": "namespace and metric_name are required"}), 400

    period = int(request.args.get("period", 300))
    stat = request.args.get("stat", "Average")
    minutes_back = int(request.args.get("minutes_back", 60))

    end_time = datetime.utcnow()
    start_time = end_time - timedelta(minutes=minutes_back)

    dim_name = request.args.getlist("dimension_name")
    dim_value = request.args.getlist("dimension_value")
    dimensions = None
    if dim_name and dim_value and len(dim_name) == len(dim_value):
        dimensions = [{"Name": n, "Value": v} for n, v in zip(dim_name, dim_value)]

    conn = AWSConnector(region_name=request.args.get("aws_region"))
    return jsonify(
        conn.get_cloudwatch_metric_statistics(
            namespace=namespace,
            metric_name=metric_name,
            start_time=start_time,
            end_time=end_time,
            period=period,
            stat=stat,
            dimensions=dimensions,
        )
    )


@cloud_api.route("/azure/cost/query", methods=["POST"])
def azure_cost_query():
    """Run an Azure Cost Management query.

    Body: raw query JSON as defined by Azure Cost Management.
    """
    query = request.get_json() or {}
    conn = AzureConnector()
    return jsonify(conn.query_cost_management(query))


@cloud_api.route("/gcp/status", methods=["GET"])
def gcp_status():
    conn = GCPConnector()
    return jsonify({
        "provider": "gcp",
        "status": "stub",
        "billing": conn.get_billing_summary(),
        "monitoring": conn.get_monitoring_metrics(),
    })


@cloud_api.route("/carbon-intensity/latest", methods=["GET"])
def carbon_latest():
    """Fetch carbon intensity given an Electricity Maps zone code."""
    zone = request.args.get("zone")
    if not zone:
        return jsonify({"error": "zone is required (e.g. FR, DE, IN-WE)"}), 400

    client = ElectricityMapsClient()
    return jsonify(client.carbon_intensity_latest(zone=zone))


@cloud_api.route("/carbon-intensity/by-cloud-region", methods=["GET"])
def carbon_by_cloud_region():
    """Fetch carbon intensity by cloud provider + cloud region.

    Query params:
      provider=aws|azure|gcp
      region=...

    Uses a small built-in region→zone mapping in `ElectricityMapsClient`.
    """
    provider = request.args.get("provider")
    region = request.args.get("region")
    if not provider or not region:
        return jsonify({"error": "provider and region are required"}), 400

    client = ElectricityMapsClient()
    return jsonify(client.carbon_intensity_by_cloud_region(provider=provider, region=region))
