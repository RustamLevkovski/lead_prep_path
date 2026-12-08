## Contents

1. [Architecture & System Design Glossary](#architecture--system-design-glossary)
2. [What is Software Architecture?](#what-is-software-architecture)
3. [Architectural Styles (Layered, Client-Server, SOA, Microservices, Event-Driven)](#architectural-styles-layered-client-server-soa-microservices-event-driven)
4. [NFRs & Quality Attributes (Definitions, Measurement & Implementation)](#nfrs--quality-attributes-definitions-measurement--implementation)
5. [Stateless Back-End Implementation](#stateless-back-end-implementation)
6. [Serverless Architecture (FaaS & BaaS)](#serverless-architecture-faas--baas)
7. [Microservices Scaling Dimensions (12 Dimensions)](#microservices-scaling-dimensions-12-dimensions)
8. [Technology Choice Framework](#technology-choice-framework)
9. [Process of Handling Technical Debt](#process-of-handling-technical-debt)

---

### Architecture & System Design Glossary

- **Component**: A modular building block (class, module, service, or subsystem) encapsulating a cohesive business or technical responsibility.
- **Connector**: The communication mechanism between components (method calls, REST/gRPC, message queues, event streams).
- **NFR (Non-Functional Requirement) / Quality Attribute**: A constraint defining *how well* a system operates (performance, scalability, availability, security, maintainability) rather than *what* feature it provides.
- **MTBF (Mean Time Between Failures)**: Average operational time between system failures—measures reliability.
- **MTTR (Mean Time To Repair)**: Average time required to recover and restore service after a failure—measures operational resilience.
- **Idempotence**: A property where executing the same operation multiple times with identical inputs produces the exact same system state as executing it once.
- **Stateless Backend**: A server design that stores zero client session state in local process memory between requests.
- **FaaS (Function-as-a-Service)**: Event-driven serverless compute (AWS Lambda, Azure Functions, GCP Cloud Functions) billed per millisecond of execution.
- **Cold Start**: Extra latency incurred when a serverless platform initializes a new runtime container for an idle function.
- **Service Mesh**: A dedicated infrastructure layer (e.g., Istio, Linkerd) managing service-to-service traffic, mTLS security, retries, and observability.
- **Technical Debt**: The implied future cost of rework caused by choosing a quick, suboptimal technical solution today instead of a cleaner design.

---

### What is Software Architecture?

**What is it?**
**Software Architecture** is the high-level structural blueprint of a system: its **Components** (building blocks), **Connectors** (how they interact), **Configuration** (overall topology), **Architectural Styles**, **Quality Attributes (NFRs)**, and alignment with **Stakeholders and Concerns**. Think of it like a skyscraper's structural engineering plan—load-bearing columns, elevators, and fire escapes—which is expensive to change once concrete is poured, unlike interior paint colors.

**Why do we use it?**
As a Team Lead, architecture gives you five levers: shared **Guidance & Communication** across business and engineering, early **Decision Making** on high-cost trade-offs, proactive **Risk Management**, long-term **Cost Efficiency**, and controlled **System Evolution** as business requirements grow.

**How it looks in practice**
```text
Stakeholder Concerns (Business, Users, Ops, Security)
          │
          ▼
[ Functional Requirements ] + [ Quality Attributes / NFRs ]
          │
          ▼
Architecture Blueprint = Components + Connectors + Configuration + Trade-off ADRs
```

**Interview answer**
"Software architecture defines the system's high-level components, connectors, and design principles that satisfy both functional requirements and non-functional quality attributes. From a Lead perspective, architecture is primarily a communication and risk-management tool—it aligns stakeholders, locks in hard-to-reverse decisions early, and ensures the system can evolve cost-effectively."

---

### Architectural Styles (Layered, Client-Server, SOA, Microservices, Event-Driven)

**What is it?**
Architectural styles are proven macro-level structural templates for organizing components and communication:
- **Layered Architecture**: Horizontal separation into Presentation, Business Logic, and Data Access layers.
- **Client-Server**: Clear split between clients requesting services and servers fulfilling them over a network.
- **SOA (Service-Oriented Architecture)**: Coarse-grained enterprise services integrated over a shared bus (ESB) and formal contracts.
- **Microservices**: Small, independently deployable services aligned with bounded business domains, each owning its own data store.
- **Event-Driven Architecture (EDA)**: Producers emit domain events to a broker (Kafka/RabbitMQ/SQS); decoupled consumers react asynchronously.

**Why do we use it?**
No style is universally best—each trades simplicity for scalability, autonomy, or decoupling. Choosing Microservices too early for a small team creates distributed-systems overhead (network latency, eventual consistency, tracing) without delivering business value.

#### Comparison: Architectural Styles

| Style | Coupling | Scaling Granularity | Operational Complexity | Best Fit |
| :--- | :--- | :--- | :--- | :--- |
| **Layered Monolith** | Medium–High | Whole app | Low | Small/medium teams, fast MVP, clear domain |
| **Client-Server** | Medium | Client & Server separately | Low–Medium | Standard web/mobile apps |
| **SOA** | Medium (shared ESB) | Service-level | High | Legacy enterprise system integration |
| **Microservices** | Low | Per service independently | Very High | Large multi-team orgs needing independent deploys |
| **Event-Driven** | Very Low | Per consumer independently | High (eventual consistency) | High-throughput async pipelines, notifications, IoT |

**Interview answer**
"Architectural styles balance simplicity against scalability and team autonomy. I start with a modular Layered Monolith when teams are small to avoid premature distributed complexity, and move toward Microservices or Event-Driven Architecture when independent deployability, distinct scaling profiles, or asynchronous decoupling clearly justify the operational overhead."

---

### NFRs & Quality Attributes (Definitions, Measurement & Implementation)

**What is it?**
**Functional Requirements** define *what* the system does (e.g., submit an order). **Non-Functional Requirements (NFRs)** and **Quality Attributes** define *how well* it performs under real-world conditions. At Lead level, every NFR must be **measurable**, **testable**, and tied to specific architectural tactics.

**Why do we use it?**
Vague goals like *"the app must be fast and reliable"* cannot be verified or engineered. Quantifying NFRs (e.g., `p95 < 200ms`, `99.99% uptime`, `WCAG 2.1 AA`) drives objective technology choices, capacity planning, and CI/CD quality gates.

#### Reference Matrix: The 10 Core Quality Attributes

| Quality Attribute | What It Measures (Target Example) | Measurement Tools | Engineering Techniques |
| :--- | :--- | :--- | :--- |
| **1. Performance** | Response time, throughput (`1,000 TPS`), latency | JMeter, Gatling, LoadRunner, Chrome DevTools, New Relic | Efficient algorithms, multi-layer caching, async I/O, load balancing |
| **2. Scalability** | Behavior as load grows (`10,000 concurrent users`) | BlazeMeter, JMeter (Load & Stress testing) | Horizontal/vertical scaling, stateless services, Kubernetes/Auto Scaling |
| **3. Security** | Confidentiality, integrity, auth (`AES-256`, `TLS 1.3`) | OWASP ZAP, Burp Suite, SonarQube, Checkmarx, Acunetix | Encryption in transit/at rest, OAuth2/JWT, RBAC, input validation |
| **4. Availability** | Operational uptime (`99.99%` / four nines) | UptimeRobot, Nagios, Chaos Monkey (failover testing) | Multi-AZ redundancy, failover clusters, tested backup & restore |
| **5. Maintainability** | Speed & safety of code changes | SonarQube (Cyclomatic Complexity), PR reviews | Modular design, SOLID/clean code, automated tests, living docs |
| **6. Usability** | Ease of use & accessibility (`<= 2 clicks`, `WCAG AA`) | UserTesting, surveys, heuristic audits, Pa11y/Axe | User-centered design, Figma prototypes, consistent UI, a11y |
| **7. Reliability** | Correct operation over time (`MTBF`, `MTTR`, error rate) | Sentry, ELK Stack, Prometheus + Grafana | Automated testing, circuit breakers, retries, fault tolerance |
| **8. Compliance** | Legal/regulatory adherence (`GDPR`, `HIPAA`, `ADA`) | Nessus, Vanta, Drata, formal audits | Data minimization, audit logs, access controls, privacy by design |
| **9. Interoperability** | Integration with external systems | Postman, Newman, Pact contract tests, BrowserStack | Standard protocols (REST/OpenAPI/gRPC), API Gateways, adapters |
| **10. Portability** | Moving across OS/cloud environments | Sauce Labs, cross-platform CI | Docker containers, Kubernetes, abstracted cloud interfaces |

**Interview answer**
"NFRs and Quality Attributes define the operational characteristics of a system—such as performance, scalability, availability, security, and maintainability. As a Lead, I never accept vague NFRs; I translate them into measurable SLAs—like `p95` latency, `99.99%` availability, `MTBF`, and `MTTR`—verify them continuously with tools like JMeter, SonarQube, and Prometheus, and build explicit architectural tactics to meet them."

---

### Stateless Back-End Implementation

**What is it?**
A **Stateless Back-End** treats every client HTTP request as an independent transaction containing all context required to process it (e.g., a signed `JWT` in the `Authorization` header). The server stores zero session state in local RAM; any persistent state lives in an external database or shared cache (Redis).

**Why do we use it?**
If sessions live in server memory, load balancers need sticky sessions and crashing one server logs out users. Stateless servers allow any instance to handle any request, enabling effortless horizontal auto-scaling, zero-downtime restarts, and clean fault tolerance—especially when paired with **idempotent** API endpoints so network retries never create duplicate records.

**How it looks in practice**
```text
Client (JWT in Authorization header)
   │
   ▼
[ Load Balancer ] ──► Server Instance A (No local session RAM) ──┐
                  ──► Server Instance B (No local session RAM) ──┼──► [ Shared DB / Redis ]
                  ──► Server Instance C (Safe to kill/restart) ──┘
```

**Interview answer**
"In a stateless backend, servers hold zero session state in local memory; each request carries its own authentication context (such as a verified JWT) and persistent state is externalized to databases or Redis. Pairing stateless services with idempotent endpoints lets us scale horizontally behind any load balancer and restart or replace instances without disrupting users."

---

### Serverless Architecture (FaaS & BaaS)

**What is it?**
**Serverless** is a cloud execution model where the provider dynamically provisions, scales, and patches compute infrastructure. Developers deploy small, stateless, event-driven functions (**FaaS**: AWS Lambda, Azure Functions, Google Cloud Functions) triggered by HTTP (API Gateway), file uploads, DB changes, or queues, often combined with managed **BaaS** services (Auth0, Firebase).

**Why do we use it?**
Serverless eliminates server management, scales automatically from zero to thousands of concurrent executions, and bills strictly **pay-per-use** (milliseconds of compute)—ideal for spiky traffic, async file/data processing, webhooks, and scheduled jobs. However, Leads must weigh four trade-offs: **Cold Start Latency**, external **State Management**, distributed **Debugging/Observability** complexity, and **Vendor Lock-In**.

**Interview answer**
"Serverless (FaaS) abstracts infrastructure management into stateless, event-driven functions that auto-scale and bill strictly for execution time. It excels for spiky workloads, webhooks, and async pipelines, but as a Lead I evaluate trade-offs like cold start latency, execution timeouts, distributed debugging complexity, and cloud vendor lock-in before choosing it over containerized services."

---

### Microservices Scaling Dimensions (12 Dimensions)

**What is it?**
Scaling a microservices platform goes far beyond adding more containers. It spans **12 coordinated dimensions**:
1. **Horizontal Scaling (Scale Out)**: Add instances behind load balancers (Kubernetes, Auto Scaling).
2. **Vertical Scaling (Scale Up)**: Upgrade CPU/RAM on single nodes (e.g., primary DB).
3. **Functional Decomposition**: Split monoliths along business domains (DDD, Event Storming).
4. **Database Scaling**: Read **Replication** + horizontal **Sharding** (RDS, MongoDB, Cassandra).
5. **Caching**: In-memory read-through/cache-aside layers (Redis, Memcached).
6. **Load Balancing**: Traffic distribution & health checks (Nginx, HAProxy, AWS ELB).
7. **Service Mesh**: Traffic routing, mTLS, telemetry (Istio, Linkerd).
8. **Auto-Scaling**: Metric-driven scaling (Kubernetes HPA on CPU/memory/queue depth).
9. **Resilience & Fault Tolerance**: Circuit breakers, retries, fallbacks (Resilience4j).
10. **Service Discovery**: Dynamic instance registration (Consul, Eureka, Kubernetes DNS).
11. **Asynchronous Processing**: Decouple spikes via queues/brokers (Kafka, RabbitMQ, SQS).
12. **Security**: Distributed OAuth2, JWT, TLS/mTLS.

**Why do we use it?**
Scaling only stateless app pods while ignoring database contention, synchronous cascading failures, or missing caches simply shifts the bottleneck downstream and crashes the database faster.

**Interview answer**
"Scaling microservices requires balancing compute, data, and communication dimensions—not just adding pods. Alongside horizontal auto-scaling and functional decomposition, we relieve database pressure with caching, read replicas, and sharding, decouple bursts with Kafka or SQS, and protect stability with circuit breakers, service discovery, and a service mesh where needed."

---

### Technology Choice Framework

**What is it?**
A structured **12-factor decision framework** for selecting a project's technology stack objectively rather than by hype:
1. **Target Platforms** (web, mobile, desktop)
2. **Technical & Compliance Limitations** (hardware, network, regulations)
3. **Team Expertise & Size**
4. **Client Ecosystem & Integration**
5. **Team Past Experience**
6. **Project Functional & Non-Functional Requirements**
7. **Need for a Framework** (complexity vs. overhead)
8. **Scalability Potential**
9. **Long-Term Trends & LTS Support**
10. **Security Track Record**
11. **Expediency / Time-to-Market**
12. **Community & Ecosystem Maturity**

**Why do we use it?**
Documenting technology choices against explicit criteria (e.g., via an ADR or weighted scoring matrix) builds client trust, prevents "Resume-Driven Development," and protects delivery timelines.

**Interview answer**
"When choosing a technology stack, I evaluate business and technical constraints systematically rather than following hype: target platforms, NFRs like security and compliance, client ecosystem compatibility, team expertise, time-to-market, and long-term community/LTS support. For example, in financial services, security, regulatory compliance, type safety, and client-ecosystem alignment outweigh bleeding-edge experimentation."

---

### Process of Handling Technical Debt

**What is it?**
A continuous **5-stage engineering governance loop** for managing accumulated shortcuts, outdated dependencies, and architectural decay without halting feature delivery:
1. **Identify & Document**: Catch debt via PR reviews and static analysis (SonarQube, ESLint) and log items in a **Technical Debt Register** with location, impact, and effort.
2. **Prioritize**: Score each item on an **Impact × Risk × Effort** matrix (security and high-churn hotspots first).
3. **Plan**: Reserve **10–20% of sprint capacity** continuously, include cleanup in the **Definition of Done**, or schedule targeted debt sprints for structural upgrades.
4. **Execute Safely**: Write automated regression/characterization tests first, refactor incrementally, and update documentation.
5. **Monitor & Report**: Track Cyclomatic Complexity, code smells, and Technical Debt Ratio on transparent stakeholder dashboards.

**Why do we use it?**
Unmanaged technical debt compounds like financial interest—slowing velocity, increasing escaped defects, and hurting morale. Making debt visible in business terms (delivery speed, outage risk) wins Product Owner buy-in.

**Interview answer**
"I manage technical debt as a transparent, continuous 5-step process: identify and log items in a Technical Debt Register via code reviews and SonarQube, prioritize by business impact and risk versus effort, allocate 10–20% of sprint capacity to pay it down, refactor safely behind automated tests, and report trend metrics to stakeholders in terms of delivery velocity and risk reduction."
