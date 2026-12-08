# EPAM Lead Software Engineer (L4) — Assessment Preparation Path

This folder adapts the **plain, clear, high-signal structure** of `E-materials` and merges it with **all 15 Lead Grow study documents** into one unified, Lead-level (L4) preparation library.

---

## Patterns Identified in `E-materials` & How They Were Adapted for EPAM Team Lead

| `E-materials` Pattern | Why It Works | EPAM Team Lead (L4) Adaptation |
| :--- | :--- | :--- |
| **`## Contents` + `Glossary`** | Instant scanning and shared vocabulary before diving deep. | Kept intact—expanded with Lead-level terms (NFRs, Little's Law, PERT, RACI, HITL, CDC, etc.). |
| **`**What is it?**` + Analogy** | Builds true mental models instead of rote memorization. | Kept crisp and plain, focusing on architectural mechanics and system boundaries. |
| **`**Why do we use it?**`** | Connects tech to real engineering value. | Elevated to **Lead perspective**: trade-offs, blast radius, cost, scalability, and team/business impact. |
| **`**How it looks in practice**` / Tables / Schemas** | Concrete visual anchors (code, ASCII flows, decision matrices). | Focused on architecture diagrams, decision tables, and production guardrails rather than trivial syntax. |
| **`**Interview answer**`** | Ready-to-speak 2–4 sentence verbal summary. | Calibrated to **EPAM L4 Assessment Committee** expectations: structured, trade-off-aware, ownership-driven. |

---

## Study Path Index (`lead-prep-path`)

| # | Guide | Core Coverage |
| :---: | :--- | :--- |
| **01** | [01-Architecture-and-System-Design.md](./01-Architecture-and-System-Design.md) | Software Architecture, Architectural Styles, NFRs & 10 Quality Attributes (Measure & Achieve), Stateless Backends, Serverless, 12 Microservices Scaling Dimensions, Technology Choice, Technical Debt |
| **02** | [02-Design-Patterns-Principles-and-Paradigms.md](./02-Design-Patterns-Principles-and-Paradigms.md) | SOLID (real-world examples), KISS/DRY, Low Coupling/High Cohesion, GRASP (all 9), GoF Patterns (all 23), MVC/MV\*/Flux/Redux, 14 Anti-Patterns, Programming Paradigms (FP, OOP/IoC/DI, Reactive, Actor Model) |
| **03** | [03-Frontend-Architecture-and-Frameworks.md](./03-Frontend-Architecture-and-Frameworks.md) | Angular vs. React vs. Vue, Angular Lead Deep Dive (Standalone, Signals, OnPush/Zoneless, DI, RxJS, NgRx, Ivy, `ngUpgrade`), React Internals (Fiber, Reconciliation, Lifecycle, Patterns, State), SPA vs. MPA, SSR vs. CSR, Micro-Frontends, Monorepos, PWA, CSS Methodologies, TypeScript, Web Accessibility (WCAG) |
| **04** | [04-Web-Performance-Optimization.md](./04-Web-Performance-Optimization.md) | Critical Rendering Path, Reflow vs. Repaint, Core Web Vitals (`LCP`, `CLS`, `INP`) & Lighthouse (`Lab` vs. `Field`), RAIL Model, Network & Bundle Optimization (Minification vs. Obfuscation), Profiling, Memory Leaks, Long Computations, Web Workers vs. Service Workers, SVG vs. Canvas |
| **05** | [05-Backend-Networking-and-APIs.md](./05-Backend-Networking-and-APIs.md) | Node.js Runtime (`V8`, `libuv`, Event Loop, Streams, Clustering/IPC, Node vs. Django/Flask), NestJS Request Lifecycle & DI, OSI Model, IP/ARP, TCP vs. UDP, UNIX vs. TCP Sockets, HTTP/1.1 vs. HTTP/2 vs. HTTP/3, REST & Richardson Maturity Model, GraphQL, RPC/gRPC/Protobuf, SOAP, Webhooks, Polling vs. SSE vs. WebSockets, OpenAPI, Consumer-Driven Contracts |
| **06** | [06-Security-Frontend-and-Backend.md](./06-Security-Frontend-and-Backend.md) | Trust Boundary, SOP & CORS, OWASP Top 10 (A01–A10 Backend & Frontend), Auth Types (Cookies, JWT, OAuth 2.0, SSO), Token Storage, XSS & Angular Sanitization, CSRF & `SameSite`, MITM & SSL/TLS, Clickjacking, Open Redirects, Browser Security Headers (`CSP`, `HSTS`, `X-Frame-Options`, `Set-Cookie`, `HPKP`), Mozilla Observatory |
| **07** | [07-Cloud-DevOps-CICD-and-VCS.md](./07-Cloud-DevOps-CICD-and-VCS.md) | Traditional vs. Cloud vs. Cloud-Native, IaaS/PaaS/SaaS/FaaS, Cloud Providers (AWS/Azure/GCP), Core Cloud Services (IAM, VPC, Security Groups vs. NACLs, EC2, ECS/Fargate, Lambda, S3, CloudFront, RDS/DynamoDB, Redis, SQS/SNS, Secrets, IaC), Cloud Observability, CI/CD Pipelines, Release Strategies (Blue/Green, Canary, Rolling), Branching Strategies, Git Merge vs. Rebase |
| **08** | [08-Quality-Gates-Testing-and-Refactoring.md](./08-Quality-Gates-Testing-and-Refactoring.md) | Establishing Code Quality Gates, TDD vs. BDD, Testing Pyramid vs. Testing Cone vs. Testing Trophy, All Test Types (Unit, Integration, Component, Contract, System, UAT), What to Unit Test, F.I.R.S.T. Principles, Code Smells, Linters & Pre-Commit Hooks, Legacy Code Refactoring |
| **09** | [09-Leadership-SDLC-Estimations-and-Stakeholders.md](./09-Leadership-SDLC-Estimations-and-Stakeholders.md) | SDLC Phases & Methodology Choice, Project Kick-off, Waterfall vs. Scrum vs. Kanban (KPIs, Throughput, Little's Law, CFD, SLE), DoR vs. DoD, SOW/WBS/RACI, Estimations (Unknowns, Large Scope, Story Points, Planning Poker, PERT, Failed Estimates, Mid-Sprint Stories), Delegation, Growing Juniors, Onboarding, Motivation, Time Management, Conflicts, Negative Feedback & Low Performers, Unhappy Customers, Risk Management, Pre-Sales |
| **10** | [10-AI-Augmented-Engineering-Lead.md](./10-AI-Augmented-Engineering-Lead.md) | AI-Augmented Development at Lead Scale, LLMs (Tokens/Context/Temperature), Prompt & Context Engineering, Rules vs. Skills, Coding Harnesses, Spec-Driven & TDD with AI, Reviewing AI Code, Structured Output, RAG, Tool Use & MCP, Agent Architectures, Dark Factory, Human-in-the-Loop (HITL), OWASP LLM Top 10, Evals & Cost/Latency Governance |
