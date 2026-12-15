## Contents

1. [Cloud, DevOps, CI/CD & VCS Glossary](#cloud-devops-cicd--vcs-glossary)
2. [Traditional vs. Cloud vs. Cloud-Native & Service Models (IaaS, PaaS, FaaS, SaaS)](#traditional-vs-cloud-vs-cloud-native--service-models-iaas-paas-faas-saas)
3. [Top Cloud Providers & Core Services Map (AWS, Azure, GCP)](#top-cloud-providers--core-services-map-aws-azure-gcp)
4. [Cloud Networking (VPC, Subnets, NAT, Security Groups vs. NACLs, CDN & Direct Connect)](#cloud-networking-vpc-subnets-nat-security-groups-vs-nacls-cdn--direct-connect)
5. [Core AWS / Cloud Building Blocks (IAM, Docker/ECS Fargate, Lambda, S3, RDS/DynamoDB, Redis, SQS/SNS, Secrets, IaC)](#core-aws--cloud-building-blocks-iam-dockerecs-fargate-lambda-s3-rdsdynamodb-redis-sqssns-secrets-iac)
6. [Cloud Observability (Monitoring, Logging, Tracing, Alerting) & System Quality](#cloud-observability-monitoring-logging-tracing-alerting--system-quality)
7. [CI/CD Pipeline Configuration & Strategies (CI vs. Continuous Delivery vs. Continuous Deployment)](#cicd-pipeline-configuration--strategies-ci-vs-continuous-delivery-vs-continuous-deployment)
8. [Release Strategies (Blue/Green, Rolling, Canary, A/B Testing)](#release-strategies-bluegreen-rolling-canary-ab-testing)
9. [Git Branching Strategies (Trunk-Based, Feature Branch, GitHub Flow, Release/One Flow, Git Flow)](#git-branching-strategies-trunk-based-feature-branch-github-flow-releaseone-flow-git-flow)
10. [Git Integration Mechanics (Merge vs. Rebase vs. Interactive Rebase vs. Squash)](#git-integration-mechanics-merge-vs-rebase-vs-interactive-rebase-vs-squash)

---

### Cloud, DevOps, CI/CD & VCS Glossary

- **Shared Responsibility Model**: Cloud provider secures the *cloud* (data centers, hardware, hypervisors); customer secures *in* the cloud (code, IAM, encryption, network rules).
- **Region & Availability Zone (AZ)**: Region = geographic area (`eu-central-1`); AZ = physically isolated data center inside a Region with independent power/fiber.
- **VPC (Virtual Private Cloud)**: Isolated software-defined network partitioned into Public Subnets (Load Balancers) and Private Subnets (apps, databases).
- **IaC (Infrastructure as Code)**: Version-controlled declarative infrastructure (Terraform, AWS CDK, CloudFormation) replacing manual console clicks.
- **Presigned URL**: Short-lived backend-signed URL letting browsers upload/download directly to private S3/GCS buckets without overloading API servers.
- **DLQ (Dead-Letter Queue)**: Fallback queue capturing messages that repeatedly fail processing so they can be inspected without data loss.
- **Continuous Delivery vs. Continuous Deployment**: Delivery keeps `main` always deployable with a **manual** production approval gate; Deployment automates production release **without** manual clicks.

---

### Traditional vs. Cloud vs. Cloud-Native & Service Models (IaaS, PaaS, FaaS, SaaS)

**What is it?**
- **Traditional On-Prem**: Physical servers, high upfront CapEx, slow hardware scaling, manual patching, total physical control.
- **Cloud Development**: Virtualized cloud infrastructure, pay-as-you-go OpEx, elastic scaling, built-in redundancy (trade-offs: vendor lock-in, cost governance, shared responsibility).
- **Cloud-Native Development**: Architected specifically for cloud elasticity—containers (Docker), orchestration (Kubernetes/ECS), microservices, serverless, IaC, and automated self-healing CI/CD.

#### Comparison: Cloud Service Models

| Model | You Manage | Provider Manages | Examples | Trade-off |
| :--- | :--- | :--- | :--- | :--- |
| **IaaS** | OS, patching, runtime, app, data | Hardware, virtualization, network | AWS EC2, Azure VMs, GCP Compute Engine | Max control, highest ops burden |
| **PaaS** | App code & data | OS, runtime, scaling, patching | Elastic Beanstalk, App Engine, Azure App Service | Fast delivery, less OS control |
| **FaaS** | Event-driven functions | Everything including scaling to 0 | AWS Lambda, Azure/Cloud Functions | Pay-per-ms, cold starts & 15m limit |
| **SaaS** | User access & data | Entire stack end-to-end | Salesforce, Google Workspace, M365 | Zero maintenance, least customization |

**Why do we use it?**
Choosing the right abstraction layer avoids wasting senior engineering time patching Linux kernels when PaaS, ECS Fargate, or Serverless meets the NFRs faster and cheaper.

**Interview answer**
"Traditional on-prem demands heavy CapEx and manual scaling, cloud-hosted shifts to elastic OpEx, and Cloud-Native fully leverages containers, orchestration, microservices, and IaC for self-healing resilience. Across IaaS, PaaS, FaaS, and SaaS, I choose the highest managed abstraction that satisfies our security, latency, and customization requirements to minimize operational overhead."

---

### Top Cloud Providers & Core Services Map (AWS, Azure, GCP)

**What is it?**
Understanding equivalent core services across hyperscalers—vital for EPAM Leads working across multi-cloud clients:

| Capability | AWS | Microsoft Azure | Google Cloud (GCP) |
| :--- | :--- | :--- | :--- |
| **Compute (VM / Serverless)** | EC2 / Lambda / ECS Fargate | Virtual Machines / Functions / AKS | Compute Engine / Cloud Functions / GKE |
| **Storage (Object / Block)** | S3 / EBS | Blob Storage / Disk Storage | Cloud Storage / Persistent Disk |
| **Databases (SQL / NoSQL)** | RDS / DynamoDB | Azure SQL / Cosmos DB | Cloud SQL / Spanner / Firestore |
| **Networking & Edge** | VPC, ELB, Route 53, CloudFront, Direct Connect | VNet, Azure LB, Azure DNS, Azure CDN, ExpressRoute | VPC, Cloud LB, Cloud DNS, Cloud CDN, Interconnect |
| **Security & Secrets** | IAM, KMS, Secrets Manager | Entra ID (Azure AD), Key Vault | Cloud IAM, Cloud KMS, Secret Manager |
| **Observability & IaC** | CloudWatch, X-Ray, CloudFormation | Azure Monitor, App Insights, ARM | Cloud Monitoring/Logging/Trace, Terraform |

*(Other enterprise clouds: **IBM Cloud** for Red Hat OpenShift hybrid, **Oracle Cloud** for Autonomous DB/ERP, **Alibaba Cloud** for APAC/China compliance.)*

**Why do we use it?**
Clients dictate their cloud ecosystem; mapping concepts across AWS, Azure, and GCP lets a Lead design portable architectures cleanly.

**Interview answer**
"AWS leads in service breadth, Azure excels in Microsoft enterprise/hybrid integration, and GCP shines in Kubernetes, analytics (BigQuery), and distributed databases (Spanner). Because core primitives—VPCs, IAM, managed SQL/NoSQL, object storage, CDNs, and observability—map 1-to-1 across providers, I design clean, IaC-driven architectures tailored to the client's ecosystem."

---

### Cloud Networking (VPC, Subnets, NAT, Security Groups vs. NACLs, CDN & Direct Connect)

**What is it?**
A **VPC** isolates your cloud network into **Public Subnets** (Internet Gateway + Load Balancers) and **Private Subnets** (app containers & databases—outbound internet only via **NAT Gateway**). Connect on-prem networks via encrypted **Site-to-Site VPN** or private dedicated fiber (**AWS Direct Connect / Azure ExpressRoute / GCP Interconnect**). Serve global static assets via **CDN** (CloudFront/Cloud CDN) + managed **DNS** (Route 53).

#### Critical Interview Distinction: Security Groups vs. Network ACLs (NACLs)

| Feature | Security Group | Network ACL (NACL) |
| :--- | :--- | :--- |
| **Scope** | Instance / ENI / RDS level | **Subnet** boundary level |
| **Statefulness** | **Stateful** (allowed inbound automatically allows outbound return) | **Stateless** (must explicitly allow both inbound & outbound ephemeral ports) |
| **Rule Types** | Allow rules only | Numbered **Allow & Deny** rules evaluated in order |

**Why do we use it?**
Defense-in-depth networking keeps databases completely unreachable from the public internet—allowing DB port `5432` *only* from the backend container's Security Group.

**Interview answer**
"In secure cloud networking, only entry points like Load Balancers sit in public subnets, while application containers and databases stay isolated in private subnets behind a NAT Gateway. We layer stateful Security Groups at the resource level—allowing database traffic strictly from the backend's Security Group—with stateless Subnet NACLs, private Direct Connect/VPN links to on-prem, and global edge CDNs."

---

### Core AWS / Cloud Building Blocks (IAM, Docker/ECS Fargate, Lambda, S3, RDS/DynamoDB, Redis, SQS/SNS, Secrets, IaC)

**What is it?**
The production full-stack cloud blueprint (aligned with AWS Well-Architected best practices):
- **IAM**: Users (with MFA, never Root), JSON Policies, and **IAM Roles** for services (short-lived credentials—zero hardcoded keys) enforcing **Least Privilege**.
- **Containers (Docker multi-stage builds) + ECS Fargate / Kubernetes**: Reproducible builds without OS patching overhead.
- **S3 + CloudFront**: Private encrypted object storage + global edge CDN with Origin Access Control + **Presigned URLs** for direct browser uploads.
- **RDS (Multi-AZ PostgreSQL) vs. DynamoDB + ElastiCache (Redis)**: ACID relational data in RDS; massive key-value scale in DynamoDB; sub-millisecond Cache-Aside reads (with TTL) in Redis.
- **SQS (Point-to-Point Queue + DLQ) & SNS (Pub/Sub Fan-out)**: Decouple slow async work (emails, PDFs, AI jobs) so HTTP APIs return instantly.
- **Secrets Manager / Parameter Store + IaC (Terraform / AWS CDK)**: Encrypted rotatable credentials + version-controlled, peer-reviewed environments (Dev, Staging, Prod using identical artifacts and runtime env vars) + **Billing Budgets & Alarms**.

**Why do we use it?**
Combining these managed primitives delivers high availability across 2+ AZs, strong security, fast response times, and predictable cloud FinOps cost control.

**Interview answer**
"A resilient production cloud stack deploys multi-stage Docker containers on ECS Fargate or Kubernetes across multiple AZs in private subnets, serves static SPAs from private S3 behind CloudFront, uses Multi-AZ RDS plus Redis Cache-Aside for data, and offloads slow jobs to SQS with Dead-Letter Queues. Everything is governed by least-privilege IAM Roles, Secrets Manager, Terraform/CDK IaC, and CloudWatch/billing alarms."

---

### Cloud Observability (Monitoring, Logging, Tracing, Alerting) & System Quality

**What is it?**
The 4 pillars maintaining **Cloud System Quality** (Performance, Reliability, Security, Elastic Scalability, Cost Efficiency, Interoperability, Manageability):
1. **Monitoring (Metrics)**: Time-series telemetry (CPU, memory, 5xx rate, p95 latency) via CloudWatch, Azure Monitor, Prometheus/Grafana.
2. **Logging**: Centralized structured JSON logs with `correlationId` and retention policies (CloudWatch Logs, ELK Stack, Splunk).
3. **Distributed Tracing**: End-to-end **Traces** and **Spans** across microservices (AWS X-Ray, Cloud Trace, OpenTelemetry/Jaeger) to pinpoint downstream latency bottlenecks.
4. **Alerting**: Threshold/anomaly rules routed to PagerDuty or Opsgenie before users report outages.

**Why do we use it?**
In distributed cloud systems, you cannot SSH into one box to debug—structured logs + distributed trace IDs slash **MTTR** from hours to minutes.

**Interview answer**
"Cloud observability rests on four pillars: metrics monitoring for health trends, centralized structured JSON logging with correlation IDs, distributed tracing (Traces and Spans via OpenTelemetry/X-Ray) to pinpoint cross-service bottlenecks, and actionable alerting into PagerDuty. Together they keep MTTR low and ensure cloud quality SLAs hold under load."

---

### CI/CD Pipeline Configuration & Strategies (CI vs. Continuous Delivery vs. Continuous Deployment)

**What is it?**
Automated build, test, security, and release pipelines (GitHub Actions, GitLab CI, Jenkins, Azure Pipelines, AWS CodePipeline):
- **Continuous Integration (CI)**: Frequent commits to shared mainline triggering automated checkout, cached dependency install (`npm ci`), lint, typecheck, SAST/SCA security scans (SonarQube, Snyk), unit tests, and immutable artifact build.
- **Continuous Delivery (CD)**: Automates staging deploy + integration/E2E tests so `main` is always production-ready, behind a **manual approval gate** for prod.
- **Continuous Deployment (CD)**: Removes the manual gate—every green commit ships straight to production automatically, guarded by **Feature Flags**, telemetry, and instant rollbacks.

**Why do we use it?**
Eliminates "big bang" integration conflicts and human deployment mistakes while accelerating feedback loops.

**Interview answer**
"CI integrates code frequently with automated builds, static analysis, security scans, and unit tests for immediate feedback. Continuous Delivery extends that to automated staging verification with a manual business approval gate before production, whereas Continuous Deployment ships every green build straight to production automatically using feature flags, observability, and automated rollbacks."

---

### Release Strategies (Blue/Green, Rolling, Canary, A/B Testing)

**What is it?**
Zero-downtime deployment patterns minimizing production blast radius:

| Strategy | How It Works | Downtime | Rollback Speed | Extra Infra Cost |
| :--- | :--- | :---: | :---: | :---: |
| **Blue/Green** | Two identical prod envs; test Green, flip router 100% from Blue → Green | Zero | **Instant** (flip back) | High (2x infra briefly) |
| **Rolling** | Replace instances/pods incrementally in batches in place | Zero | Medium (batch revert) | Low (1x infra) |
| **Canary** | Route 1–5% live traffic to v2; validate error/latency metrics before ramping to 100% | Zero | Fast (shift % to 0) | Low–Medium |
| **A/B Testing** | Route user cohorts by rules/headers to measure business conversion | Zero | Fast | Low–Medium |

*(Lead Note: Whenever v1 and v2 coexist during Rolling/Canary or instant Blue/Green rollback, database migrations must follow **Expand-and-Contract** so schemas remain backward-compatible.)*

**Why do we use it?**
Matches deployment risk tolerance to budget—Canary minimizes user blast radius on risky changes; Blue/Green guarantees 1-second rollback for mission-critical apps.

**Interview answer**
"For zero-downtime releases, Rolling updates replace instances incrementally at low cost, Blue/Green maintains two identical environments for instant traffic switch and 1-second rollback, and Canary validates v2 on 1–5% of live traffic with automated telemetry before full rollout. In all cases, we keep database migrations backward-compatible via Expand-and-Contract so rollbacks never break live data."

---

### Git Branching Strategies (Trunk-Based, Feature Branch, GitHub Flow, Release/One Flow, Git Flow)

**What is it?**
Matching VCS workflow to **development process, team size, architecture, environments, and release cadence**:
- **Trunk-Based Development**: Direct commits or `<1 day` micro-branches off `main` + Feature Flags. Best for senior teams practicing Continuous Deployment.
- **Feature Branch Workflow / GitHub Flow**: `main` is always deployable; short-lived `feature/*` branches merge via Pull Request + CI checks + peer review, then deploy. Best for SaaS/web teams.
- **Release Flow (One Flow)**: Single permanent `main` branch + short-lived `release/*` branches only when stabilizing a release, and `hotfix/*` off `main`.
- **Git Flow**: Two permanent branches (`main` + `develop`) plus `feature/*`, `release/*`, and `hotfix/*` (merged back to both `main` and `develop`). Best for large teams maintaining multiple versioned enterprise releases; heavy overhead for continuous delivery.

**Why do we use it?**
Short-lived branches, protected `main` rules, and frequent small merges prevent painful merge conflicts and stalled releases.

**Interview answer**
"I align branching strategy with release cadence and team size: GitHub Flow or Trunk-Based Development with Feature Flags for continuous-delivery SaaS apps, Release/One Flow when we need short stabilization windows without dual-branch overhead, and Git Flow only when we must support multiple versioned enterprise releases simultaneously. Regardless of model, we enforce protected branches, PR reviews, and CI gates."

---

### Git Integration Mechanics (Merge vs. Rebase vs. Interactive Rebase vs. Squash)

**What is it?**
- **`git merge`**: Three-way merge creating a 2-parent merge commit—preserves exact chronological branch history and never alters commit SHAs (safe on shared branches, non-linear log).
- **`git rebase`**: Replays feature commits one-by-one onto the latest `main` tip—creates clean linear history with **new commit SHAs** (**Golden Rule**: never rebase public/shared branches!).
- **Interactive Rebase (`git rebase -i HEAD~n`)**: Reorder, `reword`, `edit`, `drop`, or `squash` local commits before opening a PR.
- **Squash Rebase / Squash Merge**: Collapses all noisy WIP commits of a feature branch into **one clean atomic commit** on `main` (trivial `git revert`).

**Why do we use it?**
Standardizing on `Squash Merge` (or linear rebase before PR) keeps `main` readable, bisectable (`git bisect`), and instantly revertible when a feature causes a production incident.

**Interview answer**
"`git merge` preserves exact branching chronology via a merge commit without rewriting SHAs, while `git rebase` replays commits onto a new base for a linear history—with the strict rule never to rebase shared public branches. On most teams, I recommend Interactive Rebase locally to clean up commits and Squash Merge on Pull Requests so every feature lands on `main` as one atomic, easily revertible commit."


---

### Multi-Region High Availability, Disaster Recovery (RPO/RTO) & Active-Active vs. Active-Passive

**What is it?**
**High Availability (HA)** keeps a system running through component or single-AZ failures; **Disaster Recovery (DR)** restores service after a catastrophic regional outage. DR is governed by two business metrics:
- **RPO (Recovery Point Objective)**: Maximum acceptable data loss measured in time (e.g., `RPO = 5 min` → continuous replication or frequent WAL backups).
- **RTO (Recovery Time Objective)**: Maximum acceptable downtime before service is restored (e.g., `RTO < 15 min`).

#### DR Strategies Spectrum

| Strategy | RPO | RTO | Cost | How It Works |
| :--- | :--- | :--- | :--- | :--- |
| **Backup & Restore** | Hours | Hours | Lowest | Scheduled snapshots to cross-region S3; spin up infra on disaster |
| **Pilot Light** | Minutes | Tens of min | Low | Replicated DB stays live in DR region; app servers scale up on failover |
| **Warm Standby** | Seconds–Min | Minutes | Medium | Scaled-down copy of full stack always running in DR region |
| **Multi-Region Active-Active** | Near-zero | Near-zero | Highest | Both regions serve live traffic via GeoDNS/Route 53; complex DB conflict resolution |

**Why do we use it?**
Choosing Active-Active when the business only needs Warm Standby triples cloud bills and introduces multi-master data conflict bugs; conversely, relying on nightly backups when compliance demands `RPO < 5 min` fails audits. Leads match DR architecture directly to agreed RPO/RTO SLAs and run regular failover game days.

**Interview answer**
"I design Disaster Recovery around two explicit business targets: RPO (maximum tolerable data loss) and RTO (maximum tolerable downtime). Rather than defaulting to expensive Active-Active multi-region setups, I map the SLA to the right tier—Backup & Restore, Pilot Light, Warm Standby, or Active-Active—and validate backups and failover runbooks regularly through chaos/DR drills."

---

### Cloud Cost Optimization (FinOps) & Right-Sizing

**What is it?**
**FinOps** is the engineering discipline of making cloud spend visible, predictable, and aligned with business value. Core levers include **Cost Allocation Tagging** (by team/env/service), **Right-Sizing** over-provisioned EC2/RDS instances, **Auto-Scaling & Scale-to-Zero** for dev/staging environments, **Commitment Discounts** (Savings Plans / Reserved Instances for steady baseline + Spot Instances for stateless batch jobs), and **Storage Tiering** (S3 Lifecycle rules moving old logs to Glacier).

**Why do we use it?**
Unmonitored cloud environments routinely waste 30–40% of spend on idle dev environments, unattached EBS volumes, excessive NAT Gateway cross-AZ egress, and over-sized databases. At Lead level, architectural decisions always include unit economics (cost per 1,000 requests or per tenant).

**Interview answer**
"Cloud architecture includes cost governance. I apply FinOps practices: enforce mandatory resource tags and budget alerts, auto-stop non-production environments off-hours, right-size compute from real CloudWatch/Prometheus utilization, use Savings Plans for steady baseline load, apply S3 lifecycle policies, and watch hidden egress costs like NAT Gateways and cross-AZ traffic."

---

### Cloud Security Posture (Zero Trust, Least-Privilege IAM, KMS & WAF)

**What is it?**
Cloud security follows **Defense in Depth** and **Zero Trust** ("never trust, always verify—even inside the VPC"):
- **Least-Privilege IAM**: Short-lived IAM Roles (OIDC/IRSA) with minimal scoped actions—zero long-lived static access keys in code or CI.
- **Encryption with KMS**: Envelope encryption at rest (S3, RDS, EBS) using AWS KMS / Cloud KMS with automatic key rotation, plus TLS 1.3 in transit.
- **Edge Protection (WAF + Shield / Cloud Armor)**: Blocks SQLi, XSS, bot floods, and L7 DDoS before traffic ever reaches compute.
- **Secrets Management**: Store DB passwords and API keys in AWS Secrets Manager / Parameter Store / GCP Secret Manager—never in `.env` committed to Git.

**Why do we use it?**
Most cloud breaches stem from misconfigured S3 buckets, overly permissive `AdministratorAccess` IAM roles, or leaked static keys in repositories—not exotic zero-days.

**Interview answer**
"I secure cloud workloads with Zero Trust and Least Privilege: replace static IAM keys with short-lived OIDC/IAM roles, keep databases and app nodes in private subnets behind an ALB and WAF, encrypt data at rest with KMS and in transit with TLS 1.3, centralize secrets in Secrets Manager, and enforce automated IaC security scanning in CI."
