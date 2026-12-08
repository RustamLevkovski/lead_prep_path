## Contents

1. [Leadership, Delivery & Governance Glossary](#leadership-delivery--governance-glossary)
2. [SDLC Phases, Methodology Choice & Starting a Project from Scratch](#sdlc-phases-methodology-choice--starting-a-project-from-scratch)
3. [Waterfall vs. Scrum vs. Kanban (Roles, Ceremonies & KPIs)](#waterfall-vs-scrum-vs-kanban-roles-ceremonies--kpis)
4. [User Story DoR vs. DoD, SOW, WBS & RACI Matrix](#user-story-dor-vs-dod-sow-wbs--raci-matrix)
5. [Software Estimations (Unknowns, Large Scope & Techniques including PERT)](#software-estimations-unknowns-large-scope--techniques-including-pert)
6. [Failed Estimations, Mid-Sprint Stories & Traditional Timeline Control](#failed-estimations-mid-sprint-stories--traditional-timeline-control)
7. [Task Delegation (What Can & Cannot Be Delegated) & Growing Juniors](#task-delegation-what-can--cannot-be-delegated--growing-juniors)
8. [Onboarding Process, Motivation & Time Management Techniques](#onboarding-process-motivation--time-management-techniques)
9. [Conflict Management (Win-Win, PM/DM), Negative Feedback & Low Performers](#conflict-management-win-win-pmdm-negative-feedback--low-performers)
10. [Customer Relations (Unhappy Clients, Demos, Feedback), Technical Risks & Pre-Sales](#customer-relations-unhappy-clients-demos-feedback-technical-risks--pre-sales)

---

### Leadership, Delivery & Governance Glossary

- **DoR (Definition of Ready)**: Entry checklist a user story must pass (clear AC, estimated, dependencies & designs ready, no blockers) before entering Sprint Planning.
- **DoD (Definition of Done)**: Exit quality checklist (code reviewed, tests passing, docs updated, staging deployed, PO accepted) before a story is truly done.
- **Lead Time vs. Cycle Time**: **Lead Time** = total time from request creation to production delivery; **Cycle Time** = active work time from *In Progress* to *Done*.
- **Throughput & Little's Law**: Number of completed items per time period ($\text{Cycle Time} = \text{WIP} / \text{Throughput}$). Lowering WIP speeds up Cycle Time.
- **CFD (Cumulative Flow Diagram)**: Stacked area chart showing tickets per workflow column over time—widening bands expose bottlenecks immediately.
- **SLE (Service Level Expectation)**: Probabilistic delivery forecast based on historical cycle time percentiles (e.g., *"85% of tickets finish in ≤ 6 days"*).
- **SOW vs. WBS**: **SOW (Scope of Work)** defines *"the What"* (deliverables, boundaries, timeline); **WBS (Work Breakdown Structure)** defines *"the How"* (hierarchical work packages following the 100% Rule).
- **RACI Matrix**: Responsibility mapping—**R**esponsible (doers), **A**ccountable (strictly **one** decision owner per row), **C**onsulted (two-way SME input), **I**nformed (one-way updates).
- **PERT (Three-Point Estimation)**: Expected Time $\text{TE} = \frac{O + 4M + P}{6}$ and Standard Deviation $\sigma = \frac{P - O}{6}$.
- **Spike**: A short, time-boxed research/prototype effort whose output is knowledge to reduce estimation uncertainty.

---

### SDLC Phases, Methodology Choice & Starting a Project from Scratch

**What is it?**
- **6 Core SDLC Phases**: Planning & Feasibility → Requirements Analysis (SRS) → System Design (HLD/LLD) → Implementation → Integration/System/Acceptance Testing → Deployment & Maintenance.
- **Choosing a Methodology**: Weigh **10 factors**—project size & requirement volatility, team cross-functional maturity, time-to-market vs. fixed budget, client ecosystem, scalability/handover docs, regulatory/risk criticality, distributed communication, tooling, industry trends, and QA needs.
- **Starting a Project from Scratch (Kick-off Checklist)**: Clarify scope & success criteria (SOW/Project Charter) → Identify stakeholders & communication plan → Assemble cross-functional team & RACI → Select methodology & WBS/timeline/risk plan → Choose tech stack & tooling → Provision Dev/Staging/Prod environments & CI/CD → Gather & refine initial backlog + Architecture/UX prototypes → Define DoR/DoD, quality gates, monitoring, and launch/post-mortem plan.

**Why do we use it?**
Strong kick-off governance aligns client expectations, prevents scope creep, and sets up CI/CD and quality standards before the first feature commit.

**Interview answer**
"When kicking off a project from scratch, I first align scope, NFRs, and out-of-scope boundaries with stakeholders, then choose the SDLC methodology based on requirement volatility, compliance rigor, and client ecosystem. Before feature coding starts, I establish the WBS, Risk Register, RACI, architecture blueprint, Dev/Staging/Prod CI/CD pipelines, and team DoR/DoD so delivery is predictable from Sprint 1."

---

### Waterfall vs. Scrum vs. Kanban (Roles, Ceremonies & KPIs)

**What is it?**
- **Waterfall**: Strictly sequential phase-gated model (Requirements → Design → Code → Test → Deploy → Maintenance). Pros: upfront budget predictability, exhaustive compliance docs. Cons: late testing, rigid against change, delayed customer visibility. Best for fixed, regulated scope.
- **Scrum**: Time-boxed empirical sprints (1–4 weeks) with **3 roles** (**Product Owner**, **Scrum Master**, **Cross-Functional Self-Organizing Dev Team**) and **4 ceremonies** (**Sprint Planning**, **Daily Scrum**, **Sprint Review**, **Sprint Retrospective**).
- **Kanban**: Continuous pull-based flow focused on visualizing work, enforcing strict **WIP limits**, and optimizing flow efficiency.

#### Comparison: Scrum vs. Kanban KPIs

| Dimension | Scrum KPIs | Kanban KPIs |
| :--- | :--- | :--- |
| **Cadence / Delivery** | Sprint Velocity (story points), Sprint Burndown/Burnup, Completion Rate | **Throughput** (items/week), **Cycle Time**, **Lead Time**, Average Time on Board |
| **Flow & Bottlenecks** | Sprint Retrospective impediment themes | **Cumulative Flow Diagram (CFD)**, **WIP Limits**, Max Parallel Tickets, **Aging WIP** |
| **Quality & Forecast** | Defect Density, Escaped Defects, Release Burndown | Defect Cycle Time, Blocker Resolution Time, Rework %, **Service Level Expectation (SLE)** |

**Why do we use it?**
Scrum excels when a product needs regular sprint goals and stakeholder demos; Kanban excels for support, maintenance, or continuous-flow streams where urgent priorities change daily.

**Interview answer**
"Waterfall fits fixed, heavily regulated scope where upfront specifications won't change, whereas Scrum fits evolving product development through cross-functional sprints measured by velocity, sprint goal achievement, and escaped defects. Kanban optimizes continuous flow using WIP limits, Cycle Time, Lead Time, Throughput, Cumulative Flow Diagrams, and Aging WIP—guided by Little's Law."

---

### User Story DoR vs. DoD, SOW, WBS & RACI Matrix

**What is it?**
Four lightweight governance contracts that eliminate ambiguity:
- **DoR (Entry Gate)** vs. **DoD (Exit Gate)**: DoR ensures a story has clear acceptance criteria, estimation, designs, and zero blockers before starting; DoD ensures code review, automated tests, docs, staging verification, and PO approval before closing.
- **SOW** (*"What"* is delivered, boundaries, timeline, assumptions) + **WBS** (*"How"* deliverables decompose hierarchically under the 100% Rule into assignable work packages).
- **RACI Matrix**: Maps every deliverable row to team roles—strict rule: **at least one `R` and strictly one `A` per row** (extensions: RASCI adds Supportive; DACI focuses on decisions).

**Why do we use it?**
Explicit DoR/DoD, SOW boundaries, and single-owner Accountability (`A`) stop scope creep, rework, and "I thought someone else owned that" gaps.

**Interview answer**
"DoR prevents the team from pulling vague, blocked stories into a sprint, while DoD guarantees every completed increment meets production quality standards. At the project level, I pair a clear SOW (defining deliverables and explicit out-of-scope boundaries) with a hierarchical WBS and a RACI matrix—ensuring every deliverable has exactly one Accountable owner."

---

### Software Estimations (Unknowns, Large Scope & Techniques including PERT)

**What is it?**
- **Estimating in Unknowns / Large Scope**: Decompose via WBS to separate knowns from unknowns → Run time-boxed **Spikes / Prototypes** → Use **Historical / Analogous** benchmarks & **Parametric** models → Poll cross-functional experts (**Delphi Method**) → Include **NFRs** and **Risk/Contingency & Management Reserves** → Give **confidence ranges** and refine via **Rolling Wave Planning**.
- **Core Estimation Techniques**:
  - **Story Points** (modified Fibonacci `1, 2, 3, 5, 8, 13`): Relative complexity + effort + uncertainty decoupled from individual developer hours.
  - **T-Shirt Sizing** (`S, M, L, XL`): Fast high-level roadmap/epic bucketing.
  - **Planning Poker**: Simultaneous card reveal to prevent psychological anchoring bias and surface hidden assumptions.
  - **Top-Down** (fast macro ballpark) vs. **Bottom-Up** (detailed WBS leaf summation—slower but more accurate).
  - **Three-Point PERT**: Reduces single-point optimism/pessimism bias using Optimistic ($O$), Most Likely ($M$), and Pessimistic ($P$):
    $$\text{TE} = \frac{O + 4M + P}{6}, \quad \sigma = \frac{P - O}{6}$$
    *(Example: $O=2, M=4, P=7 \Rightarrow \text{TE} = \frac{2 + 16 + 7}{6} = 4.17\text{ days}$.)*

**Why do we use it?**
Communicating estimates as ranges backed by PERT and spikes sets realistic executive expectations and builds trust when uncertainty is high.

**Interview answer**
"Under high uncertainty or large scope, I decompose work via a WBS, run time-boxed Spikes on technical unknowns, and combine Planning Poker or Three-Point PERT ($\frac{O + 4M + P}{6}$) with explicit NFR effort and contingency buffers. Instead of false single-date precision, I present confidence ranges and refine them iteratively via Rolling Wave Planning."

---

### Failed Estimations, Mid-Sprint Stories & Traditional Timeline Control

**What is it?**
- **When an Estimation Fails (7-Step Protocol)**: 1. **Acknowledge early & transparently** (never hide slippage) → 2. **Root-cause analysis** (scope creep, hidden debt, wrong assumptions) → 3. **Re-estimate remaining work** → 4. **Present Iron Triangle options** to stakeholders (**De-scope** via MoSCoW, **Reallocate/add specialist**, or **Extend timeline**) → 5. **Tighten monitoring/check-ins** → 6. **Retrospective & lessons learned** → 7. **Calibrate future historical baselines**.
- **Mid-Sprint Additional Story / Critical Prod Bug**: Assess urgency with PO → **Trade off / swap** an unstarted sprint story of equal size to protect Sprint Goal → Consult a **Cross-Functional Expert (CC Expert)** if specialized skill is needed (ensure knowledge transfer) → Avoid adding a brand-new developer mid-sprint (*Brooks's Law*: onboarding overhead slows the current sprint) → Use short-term compensated **overtime** only as a rare last resort to avoid burnout.
- **Ensuring Timelines in Traditional (Waterfall) Projects**: Frozen Scope Baseline, Gantt **Critical Path** tracking, Resource Leveling, Schedule Buffers, formal **Change Control Boards**, and **Earned Value Management (EVM)**.

**Why do we use it?**
Stakeholders rarely punish early, data-backed course corrections—they punish last-minute surprises.

**Interview answer**
"When an estimate slips, I raise the flag immediately with root-cause data and present concrete trade-off options—de-scoping lower-priority items via MoSCoW, bringing in a domain specialist, or adjusting the date—rather than hiding delays or burning the team out with chronic overtime. Similarly, for urgent mid-sprint additions or production bugs, I partner with the PO to swap equivalent unstarted scope so sustainable pace and the Sprint Goal stay intact."

---

### Task Delegation (What Can & Cannot Be Delegated) & Growing Juniors

**What is it?**
- **What CAN Be Delegated**: Routine admin/reporting, technical implementation & research matching teammates' skills, low-risk reversible decisions, modular sub-components of larger projects, routine technical customer updates, and peer mentoring.
- **What CANNOT Be Delegated**: Core architectural vision & high-stakes strategic decisions, **final accountability** & legal compliance, **performance management** (reviews, promotions, PIPs, terminations), severe interpersonal conflict resolution, confidential HR/crisis data, and executive/board stakeholder alignment.
- **Growing Less Senior Engineers Asking for Complex Tasks**:
  1. **Assess Readiness** objectively.
  2. **Incremental Complexity / Pilot Slicing**: Carve a well-bounded, lower-risk slice of the complex feature as a stretch pilot.
  3. **Clear Guardrails & Checkpoints**: Define success criteria and frequent time-boxed check-ins without micromanaging.
  4. **Mentor Pairing**: Pair with a Senior for design review and safety nets; stay ready to step in if delivery is at risk.
  5. **Constructive Feedback & Open Team Communication** so assignments stay fair.

**Why do we use it?**
You can delegate *execution*, never *accountability*. Smart delegation scales team capacity while growing juniors safely without risking production SLAs.

**Interview answer**
"I delegate technical implementation, modular subtasks, low-risk decisions, and routine reporting with clear boundaries and checkpoints—while retaining non-delegable ownership of final accountability, strategic architecture, performance reviews, and sensitive escalations. When a junior wants complex tasks, I carve out a bounded pilot slice paired with a senior mentor and clear checkpoints so they stretch safely without risking delivery."

---

### Onboarding Process, Motivation & Time Management Techniques

**What is it?**
- **Onboarding**: Goals are rapid acclimatization, faster time-to-productivity, engagement, retention, and compliance. Best practices: pre-boarding access before Day 1, structured 30-60-90 plan, dedicated **Buddy/Mentor**, starter tickets, regular 1-on-1s, and living onboarding docs (Welcome Packet, Role Guide, Local Setup & Tech Guide, Org Chart, Architecture/ADRs, FAQ).
- **Motivation**: Pair **Intrinsic Motivation** (**Autonomy**, **Mastery**, **Purpose**) with SMART goal co-creation, clear career paths, psychological safety, empowerment, and fair **Extrinsic** recognition/rewards—tailored to each individual's drivers.
- **Time Management**:
  - **Prioritization**: **Eisenhower Matrix** (Q1 Urgent+Important do now; Q2 Important/Not Urgent schedule; Q3 Urgent/Not Important delegate; Q4 eliminate), **ABC Analysis**, **MoSCoW**, **Pareto 80/20 Rule**.
  - **Execution**: **Time Blocking**, **Pomodoro** (25m focus), **GTD**, Kanban WIP limits, **Batch Processing** (emails/reviews), and **Timeboxing** to counter **Parkinson's Law** (*work expands to fill available time*).

**Why do we use it?**
Structured onboarding cuts ramp-up time in half; intrinsic motivation retains senior engineers far longer than perks alone; prioritization protects a Lead's focus from meeting overload.

**Interview answer**
"Effective onboarding starts before Day 1 with pre-provisioned access, a 30-60-90 plan, an onboarding buddy, and living setup/architecture docs. To keep the team motivated, I focus on Autonomy, Mastery, and Purpose alongside SMART growth goals and fair recognition. Personally, I protect my Lead capacity using the Eisenhower Matrix, Time Blocking, batching reviews, and strict Timeboxing."

---

### Conflict Management (Win-Win, PM/DM), Negative Feedback & Low Performers

**What is it?**
- **Win-Win Conflict Management**: Intervene early, act as a neutral mediator, listen actively without interruption, use **"I" statements**, separate **Interests from Positions**, anchor on shared project goals/objective data, brainstorm mutual solutions, document agreements, and follow up. When escalating to **PM/DM**, bring documented facts, business impact, and 2–3 proposed win-win options.
- **Delivering Negative Feedback**: Prepare concrete objective examples → Hold **in private** → Critique **behavior/outcome, never the person** → Invite their perspective → Co-create a solution-oriented action plan.
- **Managing a Low-Performing Employee (6 Stages)**:
  1. **Collect Objective Data** & check for patterns.
  2. **Private Empathetic 1-on-1** (*concern, not accusation*).
  3. **Diagnose Root Cause**: Skill gap, motivation/burnout, workload/unclear expectations, or personal issue.
  4. **Informal Coaching Plan**: Measurable short-term goals, mentor/training support, weekly check-ins.
  5. **Formal Escalation**: Written warning / documented **Performance Improvement Plan (PIP)** with HR & clear timelines.
  6. **Termination / Transition** strictly as a professional last resort.

**Why do we use it?**
Unresolved conflict and ignored underperformance erode high-performer morale faster than anything else.

**Interview answer**
"I resolve conflicts early using a Win-Win approach—listening neutrally, separating underlying interests from positions, and grounding decisions in shared goals and objective data, escalating to the PM/DM with proposed options when needed. For negative feedback and underperformance, I hold private, fact-based 1-on-1s focused on behavior, diagnose whether the root cause is skill, motivation, or workload, and run a structured coaching plan before ever escalating to a formal PIP with HR."

---

### Customer Relations (Unhappy Clients, Demos, Feedback), Technical Risks & Pre-Sales

**What is it?**
- **Negotiating with Unhappy Customers**: Listen actively & let them vent → Empathize & paraphrase → Acknowledge & apologize sincerely (no defensiveness) → Ask open-ended diagnostic questions → Offer **multiple options** → Be transparent on limits → Reach a **Win-Win** → Document & follow up → Escalate when commercial/contractual limits are reached.
- **Customer Focus in Discussions, Demos & Feedback Loops**: Speak in business ROI/outcomes (not raw jargon); in demos **"Show, Don't Tell"** with realistic client data and interactive Q&A; run regular Sprint Reviews/feedback loops, categorize input, prioritize with PO, and **close the loop** showing how feedback was acted on.
- **Technical Risk Management**: Identify via workshops/dependency/skill audits → Score **Probability × Impact** in a **Risk Register** with assigned owners → Apply 4 response strategies: **Avoid** (change design), **Reduce/Mitigate** (PoC, tests, redundancy), **Transfer** (cloud SLA/vendor), **Accept** (with documented Contingency Plan).
- **Pre-Sales Participation**: Lead discovery Q&A → Assess feasibility & design custom target architecture + PoC/demo → Author technical proposal, SOW boundaries, risk mitigations & estimates → Present & defend technically with clients → Align seamlessly with the Delivery team upon closing.

**Why do we use it?**
At EPAM Lead (L4) level, you are a trusted advisor to client stakeholders—protecting account health, winning new work in pre-sales, and de-risking delivery proactively.

**Interview answer**
"With unhappy clients, I de-escalate first through active listening, empathy, and sincere ownership, then pivot to transparent, multiple-option Win-Win recovery plans documented in writing. Across delivery and pre-sales, I maintain a live Technical Risk Register using Avoid, Reduce, Transfer, and Accept strategies, run outcome-focused interactive demos, and partner with Sales and Delivery to ensure every proposed architecture and estimate is genuinely executable."
