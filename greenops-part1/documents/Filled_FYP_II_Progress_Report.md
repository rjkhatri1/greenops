# CS/AI/CY/SE4092 Final Year Project
**Project Title**: GreenOps: Energy-Aware DevOps Platform

**Submitted By**:
- Jayant Kumar 17K-1234
- Amir 17K-1234
- Shyam 17K-1234

# Project Progress Report

**Department of Computer Science**
**National University of Computer and Emerging Sciences**
**FAST Karachi Campus**

---

## 1 INTRODUCTION 

GreenOps is an Energy-Aware DevOps Platform designed to monitor and optimize energy consumption in CI/CD pipelines. The project aims to reduce the carbon footprint of software development workflows by fetching data from GitHub Actions, calculating estimated energy consumption and carbon emissions, and providing actionable optimization insights.

To achieve this, GreenOps implements a data collection mechanism, an energy analysis engine, and an optimization scheduler. It supports multi-repository environments and provides a dashboard visualizing baseline versus eco-friendly optimized deployments. The optimization logic factors in cloud regions, server time-of-use (off-peak hours), and resource right-sizing to offer the greenest possible configuration.

## 2 TIMELINE 

Following the completion of FYP Part 1 in November 2025 (which included the data collection and basic analytics APIs), the timeline for FYP Part 2 focused on building the core optimizer logic, cloud integrations, comparison dashboards, and testing procedures. The timeline is distributed across 12 weeks from mid-February to August 2026.

## 3 PROGRESS 

The current progress stands at ~75% completion. The core task of CI/CD Optimizer Implementation is complete and the cloud integrations are partially verified.

### 3.1 MILESTONE 1 PROGRESS 

Milestone 1 heavily focused on the core CI/CD Optimizer Implementation. This has been completed. Features implemented include the Region Selection Optimizer, Time-Based Scheduler, and Resource Right-Sizing. Through extensive analysis, a 68.3% potential CO2 reduction and 22.1% energy savings were verified in test cases.

### 3.2 MILESTONE 2 PROGRESS 

Milestone 2 revolves around Cloud Provider Integration and real-time carbon intensity data. The AWS Cost Explorer API integration has been successfully implemented and verified. Work is continuing on AWS CloudWatch metrics, Azure Cost Management API, and the Electricity Maps API integration to pull real-time grid carbon data.

### 3.3 MILESTONE 3 PROGRESS 

Milestone 3 encapsulates front-end advancements, namely the Eco vs Normal Comparison System, and extensive software stability testing. The baseline recording database schema is in progress, and the design mockups for the Comparison View Dashboard are finalized. Rigorous stability tests to ensure failure rates do not exceed a 5% increase in optimized pipelines remain to be executed.

## 4 UPDATED TIMELINE 

- **Week 1-3 (Feb 19 - Mar 11)**: Core Optimizer Logic (Complete)
- **Week 4-5 (Mar 12 - Mar 25)**: Cloud APIs (AWS, Azure, GCP) (In Progress)
- **Week 6 (Mar 26 - Apr 1)**: Eco vs Normal Dashboard (Upcoming)
- **Week 7-10 (Apr 2 - Jun 30)**: Testing, Before/After Comparison, Verification
- **Week 11-12 (Jul 1 - Aug 31)**: Documentation, User Manual, Final Review

## REFERENCES
- Project Repository and Internal Progress Tracking Documentation
- FYP Original Proposal Document
