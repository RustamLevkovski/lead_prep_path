## Contents

1. [Quality Gates & Testing Glossary](#quality-gates--testing-glossary)
2. [Establishing Code Quality Gates on a Project](#establishing-code-quality-gates-on-a-project)
3. [TDD vs. BDD](#tdd-vs-bdd)
4. [Testing Pyramid vs. Testing Cone vs. Testing Trophy](#testing-pyramid-vs-testing-cone-vs-testing-trophy)
5. [All Types of Tests (Unit, Integration, Component, Contract, System, Acceptance / UAT)](#all-types-of-tests-unit-integration-component-contract-system-acceptance--uat)
6. [Which Code Should Be Covered with Unit Tests?](#which-code-should-be-covered-with-unit-tests)
7. [The F.I.R.S.T. Principles of Testing](#the-first-principles-of-testing)
8. [Code Quality, Code Smells, Standards & Pre-Commit Automation](#code-quality-code-smells-standards--pre-commit-automation)
9. [Legacy Code Refactoring Strategy](#legacy-code-refactoring-strategy)

---

### Quality Gates & Testing Glossary

- **Quality Gate**: Automated pass/fail checkpoint in local hooks or CI/CD that code must clear before merging or deploying.
- **Shift-Left Testing**: Moving static analysis, security checks, and automated tests as early in the SDLC as possible when defects are cheapest to fix.
- **TDD (Test-Driven Development)**: Inside-out developer practice following **Red → Green → Refactor** (write failing test first, make it pass minimally, refactor).
- **BDD (Behavior-Driven Development)**: Outside-in collaborative practice defining user-visible behavior in natural-language **Given–When–Then** scenarios.
- **UAT (User Acceptance Testing)**: Final functional validation performed by end users/stakeholders using real or production-like data (**Alpha** in-house, **Beta** external).
- **Code Smell**: Surface indicator in code (e.g., Feature Envy, Long Method) hinting at a deeper structural design flaw.
- **Characterization Test**: A test written around undocumented legacy code to lock in its current external behavior before refactoring.

---

### Establishing Code Quality Gates on a Project

**What is it?**
A layered set of mandatory automated and manual checkpoints protecting `main` and production from regressions:
1. **Local Pre-Commit Hooks** (`Husky` + `lint-staged`): Prettier formatting, ESLint/Stylelint, fast TypeScript checks (`tsc --noEmit`).
2. **Pull Request CI Gates**: Mandatory peer **Code Reviews**, **Static Code Analysis** (SonarQube: complexity, code smells, zero duplicated blocks), **Automated Tests** + **Code Coverage** thresholds on new code, and **Security Scanning** (SAST + `npm audit`/Snyk).
3. **Staging / Pre-Prod Gates**: Integration, Contract, E2E, **Performance Testing**, Build/Deploy verification, and **Manual Checklist** (backward compatibility, docs updated, edge cases).

**Why do we use it?**
Quality gates turn engineering standards from optional suggestions into deterministic, objective team habits—reducing escaped defects and review friction.

**Interview answer**
"I establish code quality gates in three shift-left layers: local Husky pre-commit hooks for formatting and linting, automated PR CI gates enforcing TypeScript strict checks, SonarQube static analysis, security scans, coverage thresholds, and peer review, and pre-production staging gates for integration, contract, E2E, and performance checks. Automating objective checks frees human reviewers to focus on architecture and domain logic."

---

### TDD vs. BDD

**What is it?**
- **TDD (Test-Driven Development)**: Developer-centric, inside-out cycle: **1. Red** (write a failing unit test) → **2. Green** (write minimum code to pass) → **3. Refactor** (clean structure while staying green). Drives modular, loosely coupled code design.
- **BDD (Behavior-Driven Development)**: User-centric, outside-in collaboration between developers, QA, and business stakeholders writing living-documentation scenarios in **Given–When–Then** format (e.g., *"Given I am on the login page, When I enter valid credentials, Then I am redirected to the dashboard"*), automated into acceptance tests.

**Why do we use it?**
TDD produces cleaner internal code design and fast regression safety; BDD bridges the communication gap between business requirements and engineering implementation.

**Interview answer**
"TDD is an inside-out developer practice using Red-Green-Refactor to verify unit correctness and drive loosely coupled code design. BDD extends that outside-in by aligning developers, QA, and Product Owners around plain-language Given-When-Then scenarios that serve as both automated acceptance tests and living business documentation."

---

### Testing Pyramid vs. Testing Cone vs. Testing Trophy

**What is it?**
Three strategic models for balancing test speed, cost, and confidence:

| Model | Proposed By | Shape / Largest Layer | Philosophy & Best Fit |
| :--- | :--- | :--- | :--- |
| **Testing Pyramid** | Mike Cohn | Wide base of **Unit Tests**, medium Integration, small E2E peak | Fastest feedback & cheapest maintenance; classic backend/algorithm-heavy systems |
| **Testing Cone** | Google | Strong Unit base + **expanded Integration layer**, small E2E top | Reflects real distributed systems where bugs cluster at component boundaries |
| **Testing Trophy** | Kent C. Dodds | Explicit **Static Analysis** base (40–50%), largest runtime **Integration** layer (30–40%), focused Unit (10–20%), small E2E (5–10%) | Test user-visible behavior rather than implementation details; modern React/Angular/full-stack SPAs |

**Why do we use it?**
Over-investing in brittle E2E tests creates slow, flaky CI pipelines (the "Ice Cream Cone" anti-pattern), while over-mocked isolated unit tests can pass even when components fail to integrate.

**Interview answer**
"Mike Cohn's Testing Pyramid emphasizes a wide base of fast unit tests, Google's Testing Cone expands the integration layer for complex distributed interactions, and Kent C. Dodds's Testing Trophy adds static analysis (TypeScript/ESLint) as the foundation with integration tests as the largest runtime layer. For modern Angular/React and full-stack apps, I favor the Testing Trophy—maximizing user-behavior confidence per unit of maintenance effort."

---

### All Types of Tests (Unit, Integration, Component, Contract, System, Acceptance / UAT)

**What is it?**
- **Unit Tests**: Test a single function/class in isolation with mocked dependencies (Jest, Vitest, JUnit, pytest). Fast, millisecond feedback.
- **Integration Tests**: Verify multiple modules, HTTP routes, or real DB queries (Supertest, Testcontainers) working together.
- **Component Tests**: Mount UI components in isolation to verify rendering and user interactions (Angular `TestBed`, React Testing Library).
- **Contract Tests**: Verify API compatibility between microservice consumers and providers (Pact, Spring Cloud Contract).
- **System Testing**: QA validates the complete integrated system end-to-end against both **functional and non-functional requirements** (performance, security, usability) in a prod-like environment.
- **Acceptance Testing (UAT)**: Pure functional validation by **end users / customers / PO** with realistic data (**Alpha** internal, **Beta** external) to grant go-live sign-off.

**Why do we use it?**
Each test tier catches a distinct class of failure—unit tests catch logic bugs in 10ms, integration/contract tests catch wiring mismatches, system tests verify NFRs, and UAT confirms business value.

**Interview answer**
"A complete test strategy layers Unit tests for isolated logic, Component and Integration tests for module and DB wiring, Contract tests (Pact) for microservice compatibility, System testing by QA for full functional and NFR verification, and User Acceptance Testing (Alpha/Beta UAT) by business stakeholders to confirm readiness for go-live."

---

### Which Code Should Be Covered with Unit Tests?

**What is it?**
Chasing 100% coverage on boilerplate getters wastes time. Prioritize unit tests on **7 high-value targets**:
1. **Pure Functions & Utilities** (deterministic calculations, formatters).
2. **Core Business Domain Logic** (discounts, tax rules, workflow transitions).
3. **Edge Cases & Error Handling** (`null`/`undefined`, division by zero, empty lists, boundary limits).
4. **Core Algorithms & Data Structures** (custom search/sort/parsers).
5. **State Management** (NgRx/Redux reducers, selectors, Signal derivations).
6. **Isolated UI Component Logic** (computed display values, form validators).
7. **API Clients & Adapters** (request serialization, error mapping with mocked HTTP).

**Why do we use it?**
Focuses engineering effort where defects cause the highest business damage without creating fragile tests tied to private implementation details.

**Interview answer**
"Rather than chasing vanity 100% coverage on trivial boilerplate, I direct unit testing toward seven high-ROI areas: pure utilities, core business rules, boundary and error-handling paths, custom algorithms, state reducers/selectors, isolated component logic, and API adapters."

---

### The F.I.R.S.T. Principles of Testing

**What is it?**
Five rules that keep automated test suites trustworthy and maintainable:
- **F — Fast**: Run in milliseconds so developers run them continuously and CI stays snappy.
- **I — Isolated (Independent)**: Zero shared mutable state; tests pass in any execution order.
- **R — Repeatable**: 100% deterministic across laptops, CI containers, OSes, and timezones (control clocks/randomness).
- **S — Self-Validating**: Clear binary Pass/Fail assertions—never require manual log inspection.
- **T — Thorough**: Cover happy paths, edge cases, boundary conditions, and negative error scenarios.

**Why do we use it?**
Flaky, slow, order-dependent tests destroy developer trust and cause teams to ignore red CI builds.

**Interview answer**
"I enforce the F.I.R.S.T. principles in code reviews: tests must be Fast, Isolated with zero shared state, Repeatable across environments, Self-Validating with clear assertions, and Thorough across happy paths and edge cases. Following F.I.R.S.T. eliminates flakiness and keeps CI feedback trustworthy."

---

### Code Quality, Code Smells, Standards & Pre-Commit Automation

**What is it?**
- **Common Code Smells**: **Duplicated Code**, **Long Method**, **Large Class**, **Feature Envy** (method uses another class's data more than its own), **Inappropriate Intimacy** (classes coupled to each other's internals), and **Lazy Class** (does too little to justify existence).
- **Coding Style Guidelines**: Consistent naming (`camelCase` vars/functions, `PascalCase` classes), small focused functions, comments explaining *why* (not *what*) + JSDoc, graceful error handling, automated formatting (**Prettier**), static linting (**ESLint**, **Stylelint**, **Pylint**, **Checkstyle**), and **Husky** pre-commit hooks.

**Why do we use it?**
Automating style rules removes subjective nitpicking from code reviews and keeps cognitive load low across the team.

**Interview answer**
"We maintain code quality by encoding team standards into Prettier, ESLint, TypeScript strict mode, and Husky pre-commit hooks, then backing them up with SonarQube metrics in CI. During peer reviews, we watch specifically for structural code smells like Feature Envy, Long Methods, Inappropriate Intimacy, and Duplicated Code."

---

### Legacy Code Refactoring Strategy

**What is it?**
**Refactoring** is restructuring internal code design *without changing its external observable behavior*. Safe 5-step legacy refactoring protocol:
1. **Understand Existing Code**: Review code paths, docs, and production telemetry.
2. **Write Safety-Net Tests First**: Add Unit, Integration, and Characterization/Regression tests locking in current behavior.
3. **Identify High-ROI Hotspots**: Target areas with both high code-smell density and frequent business change.
4. **Plan Small Incremental Steps**: Break work into atomic, reviewable PRs—never a risky big-bang rewrite.
5. **Refactor, Verify & Update Docs**: Execute step-by-step behind green CI tests and refresh documentation.

**Why do we use it?**
Refactoring without tests is just rewriting blind; incremental test-backed refactoring pays down technical debt while keeping production stable.

**Interview answer**
"Refactoring improves internal structure without altering external behavior. On legacy codebases, I never refactor blind: we first write characterization and regression tests around high-churn hotspots, break the refactoring into small atomic PRs verified by CI, and keep business delivery moving without risky big-bang rewrites."
