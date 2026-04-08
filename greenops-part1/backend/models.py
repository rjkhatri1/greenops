import os
from sqlalchemy import create_engine, Column, Integer, String, DateTime, JSON, Float, Boolean
from sqlalchemy.orm import sessionmaker, declarative_base
from dotenv import load_dotenv

# Get the directory where this file is located
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
load_dotenv(os.path.join(BASE_DIR, '.env'))

# Use absolute path for SQLite database
DEFAULT_DB = f"sqlite:///{os.path.join(BASE_DIR, 'greenops.db')}"
DATABASE_URL = os.getenv("DATABASE_URL", DEFAULT_DB)

# If DATABASE_URL is a relative SQLite path, make it absolute
if DATABASE_URL.startswith("sqlite:///") and not DATABASE_URL.startswith("sqlite:////"):
    db_file = DATABASE_URL.replace("sqlite:///", "")
    if not os.path.isabs(db_file):
        DATABASE_URL = f"sqlite:///{os.path.join(BASE_DIR, db_file)}"
engine = create_engine(DATABASE_URL, echo=False, future=True)
SessionLocal = sessionmaker(bind=engine)
Base = declarative_base()

class GitHubWorkflowRun(Base):
    __tablename__ = "github_workflow_runs"
    id = Column(Integer, primary_key=True, index=True)
    run_id = Column(String, unique=True, index=True)
    created_at = Column(DateTime)
    status = Column(String, index=True)
    conclusion = Column(String, index=True)
    details = Column(JSON)
    
    # New energy-related fields for faster querying
    repository = Column(String, index=True)
    duration_minutes = Column(Float)
    estimated_energy_kwh = Column(Float)
    estimated_co2_kg = Column(Float)
    job_count = Column(Integer)
    
    # Eco comparison flags
    optimization_mode = Column(String, default="baseline", index=True)
    optimization_settings = Column(JSON, nullable=True)

class CloudRegionData(Base):
    """Store cloud region carbon intensity and pricing data."""
    __tablename__ = "cloud_region_data"
    id = Column(Integer, primary_key=True, index=True)
    provider = Column(String, index=True)  # aws, gcp, azure
    region = Column(String, index=True)
    carbon_intensity_g_per_kwh = Column(Float)  # grams CO2 per kWh
    pricing_per_hour = Column(Float)
    last_updated = Column(DateTime)
    data_source = Column(String)  # API endpoint or source

class EnergyOptimization(Base):
    """Store optimization recommendations and results."""
    __tablename__ = "energy_optimizations"
    id = Column(Integer, primary_key=True, index=True)
    workflow_run_id = Column(String, index=True)
    optimization_type = Column(String)  # 'region_switch', 'scheduling', 'resource_sizing'
    original_metrics = Column(JSON)
    optimized_metrics = Column(JSON)
    energy_savings_kwh = Column(Float)
    cost_savings_usd = Column(Float)
    co2_savings_kg = Column(Float)
    implemented = Column(Boolean, default=False)
    created_at = Column(DateTime)


def init_db():
    Base.metadata.create_all(bind=engine)
