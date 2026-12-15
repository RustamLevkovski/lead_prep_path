## Contents

1. [Frontend Architecture & Frameworks Glossary](#frontend-architecture--frameworks-glossary)
2. [SPA vs. MPA & SSR vs. CSR (Hydration Trade-offs)](#spa-vs-mpa--ssr-vs-csr-hydration-trade-offs)
3. [Micro-Frontends & Monorepos](#micro-frontends--monorepos)
4. [Progressive Web Apps (PWA)](#progressive-web-apps-pwa)
5. [Angular vs. React vs. Vue (Lead Framework Selection)](#angular-vs-react-vs-vue-lead-framework-selection)
6. [Angular Lead Architecture (Standalone, Signals, Change Detection, DI & Ivy)](#angular-lead-architecture-standalone-signals-change-detection-di--ivy)
7. [Angular State Management (Services, RxJS, NgRx & SignalStore)](#angular-state-management-services-rxjs-ngrx--signalstore)
8. [Upgrading AngularJS to Angular with `ngUpgrade`](#upgrading-angularjs-to-angular-with-ngupgrade)
9. [React Internals (Reconciliation, Fiber, Lifecycle, Patterns & State)](#react-internals-reconciliation-fiber-lifecycle-patterns--state)
10. [CSS Methodologies (BEM, SMACSS, OOCSS, Atomic, ITCSS)](#css-methodologies-bem-smacss-oocss-atomic-itcss)
11. [TypeScript Advantages & Disadvantages](#typescript-advantages--disadvantages)
12. [Web Accessibility (WCAG A/AA/AAA, US/EU Law & Automated Testing)](#web-accessibility-wcag-aaaaa-useu-law--automated-testing)

---

### Frontend Architecture & Frameworks Glossary

- **Hydration**: Attaching client-side JavaScript event listeners and reactive state to server-rendered HTML without recreating DOM nodes.
- **Micro-Frontend**: Breaking a monolithic frontend into independently built, tested, and deployed domain apps composed in a shell.
- **Monorepo**: A single version-controlled repository housing multiple apps and shared libraries (managed with Nx, Turborepo, or Bazel).
- **Standalone Component**: Modern Angular component declaring its own `imports` directly without requiring an `NgModule`.
- **Signal**: Fine-grained reactive primitive (`signal()`, `computed()`, `linkedSignal()`, `effect()`) tracking exact template dependencies.
- **Incremental DOM (Ivy)**: Angular's rendering engine that compiles templates into direct in-place DOM instructions with low memory overhead (contrast with React's Virtual DOM diffing).
- **React Fiber**: React's linked-list reconciler enabling interruptible, prioritized, incremental rendering split into Render and Commit phases.
- **WCAG (POUR)**: W3C accessibility guidelines organized around **P**erceivable, **O**perable, **U**nderstandable, and **R**obust (Levels `A`, `AA`, `AAA`).

---

### SPA vs. MPA & SSR vs. CSR (Hydration Trade-offs)

**What is it?**
- **SPA (Single-Page Application)** loads one HTML shell and updates views dynamically via JavaScript and the History API; **MPA (Multi-Page Application)** fetches a fresh HTML page from the server on every navigation.
- **CSR (Client-Side Rendering)** renders HTML in the browser via JS bundles; **SSR (Server-Side Rendering)** executes components on the server, sends complete HTML for fast first paint & SEO, and then runs client-side **Hydration** to attach interactivity.

**Why do we use it?**
Choosing the right rendering topology directly controls **LCP**, **SEO**, server CPU cost, and UX fluidity. Internal authenticated enterprise dashboards usually stay pure CSR SPA (no SEO needed, low server load), while public e-commerce or marketing portals use SSR/Hybrid frameworks (Angular SSR, Next.js).

#### Comparison: CSR vs. SSR

| Dimension | CSR (Client-Side Rendering) | SSR (Server-Side Rendering) |
| :--- | :--- | :--- |
| **Initial Paint (FCP/LCP)** | Slower (must download/parse JS first) | Fast (ready HTML arrives immediately) |
| **SEO & Social Previews** | Weak without pre-rendering | Excellent out of the box |
| **Server Load & Cost** | Very low (static CDN/S3) | High (CPU renders per request; higher TTFB) |
| **Key Risk** | Large initial JS bundle, weak on low-end mobile | Hydration gap ("uncanny valley"), server-side state leaks across users |

**Interview answer**
"SPAs keep a persistent client runtime for fluid navigation, whereas MPAs reload full server-rendered pages with strong out-of-the-box SEO. Similarly, CSR offloads rendering to the browser for low server cost and high interactivity, while SSR renders HTML on the server for fast First Contentful Paint and SEO before hydrating on the client. As a Lead, I choose pure CSR for authenticated enterprise apps and hybrid SSR/SSG when public SEO and initial load speed drive revenue."

---

### Micro-Frontends & Monorepos

**What is it?**
- **Micro-Frontends** apply microservice bounded contexts to the UI: autonomous teams own vertical domain slices (e.g., Catalog, Cart, Profile) integrated into an **Application Shell** via **Server-Side Composition**, **Build-Time Composition**, or **Client-Side Runtime Composition** (Webpack Module Federation, `single-spa`, Luigi, Piral, or iframes).
- **Monorepos** store multiple apps and shared libraries in one Git repo, enabling atomic cross-project PRs, unified dependency versions, and shared linting/TypeScript configs.

**Why do we use it?**
Micro-Frontends solve *organizational scaling* (5+ teams stepping on each other's releases), **not** technical simplicity—they introduce bundle duplication, CSS leakage, shared-state coupling, and UX consistency risks. Monorepos eliminate multi-repo dependency hell, provided you use affected-graph caching tools (Nx, Turborepo, Bazel) so CI doesn't rebuild the entire repo on every commit.

**How it looks in practice**
```text
Application Shell (Routing + Auth + Design System)
  ├──► MFE: Product Catalog (Team A, deployed independently via Module Federation)
  ├──► MFE: Shopping Cart   (Team B, communicates via CustomEvents / Event Bus)
  └──► MFE: User Profile    (Team C, CSS isolated via Shadow DOM / CSS Modules)
```

**Interview answer**
"Micro-Frontends enable independent deployment across multiple autonomous frontend teams by composing domain-aligned UI apps inside an Application Shell, typically via Module Federation or `single-spa`. I only recommend them when organizational scale justifies the added complexity of shared dependency contracts, CSS isolation, and decoupled event communication—and I pair shared UI libraries with a Monorepo using Nx or Turborepo for affected-only CI builds."

---

### Progressive Web Apps (PWA)

**What is it?**
A **PWA** applies Progressive Enhancement to deliver native-app capabilities in the browser via three technical pillars: **HTTPS** (mandatory security requirement), a **Web App Manifest** (home-screen installability without app-store delays), and a **Service Worker** (client-side network proxy enabling offline caching via Cache API, Push Notifications, and Background Sync).

**Why do we use it?**
PWAs provide one cross-platform codebase, instant updates bypassing app-store review cycles, and reliable offline/poor-network UX for e-commerce, travel, and field-service apps.

**Interview answer**
"PWAs combine web reach with native-like reliability using HTTPS, a Web App Manifest for installability, and a Service Worker acting as a programmable network proxy for offline caching, background sync, and push notifications. They let teams ship instant cross-platform updates from a single codebase without app-store gatekeepers."

---

### Angular vs. React vs. Vue (Lead Framework Selection)

**What is it?**
Comparing the three dominant frontend ecosystems for enterprise delivery:

| Dimension | Angular | React | Vue.js |
| :--- | :--- | :--- | :--- |
| **Nature** | Full, opinionated TypeScript framework | Flexible, unopinionated UI library | Progressive framework (Single-File Components) |
| **Rendering / Reactivity** | Ivy Incremental DOM + Signals / `OnPush` / Zoneless | Virtual DOM + Fiber + explicit state setters | Virtual DOM + ES6 Proxy fine-grained reactivity |
| **Built-in Tooling** | Router, Forms, HttpClient, DI, CLI, RxJS | Pick your own (Router, Redux/Zustand, TanStack Query) | Official Router & Pinia store |
| **Best Enterprise Fit** | Large teams needing strict conventions & long-term consistency | Highly custom SPAs, vast hiring pool, Next.js ecosystem | Rapid onboarding, incremental adoption, lightweight apps |

**Why do we use it?**
Framework choice is a Lead-level business decision driven by team expertise, hiring pool, client ecosystem, long-term maintainability, and convention vs. flexibility needs.

**Interview answer**
"Angular is an opinionated, batteries-included TypeScript framework with built-in DI, routing, forms, and RxJS—making it ideal for large enterprise teams where architectural consistency across squads accelerates onboarding and maintenance. React is a flexible UI library with a massive ecosystem suited for custom architectures, while Vue offers a gentle learning curve with Proxy-based reactivity."

---

### Angular Lead Architecture (Standalone, Signals, Change Detection, DI & Ivy)

**What is it?**
Modern Angular (v17–19+) architecture centers on five pillars:
1. **Standalone Components + Control Flow**: `@if`, `@for` (mandatory `track`), `@defer (on viewport)` for template-level lazy loading, `input()`/`output()`, and Smart (Container) vs. Dumb (Presentational) separation.
2. **Signals & Derived State**: `signal()` (writable), `computed()` (lazy, memoized read-only), `linkedSignal()` (writable derived signal that resets when its source changes), and `effect()` (side effects).
3. **Change Detection Evolution**: `Default` (Zone.js checks entire tree on every async event) → `OnPush` (checks subtree only on new `input()` reference, local event, `async` pipe, or Signal read) → **Zoneless** (Signal-driven fine-grained updates without `Zone.js` overhead).
4. **Hierarchical Dependency Injection**: `providedIn: 'root'` Singletons, `inject()` function (works in functional guards/interceptors), custom `InjectionToken`s, and resolution modifiers (`@Optional`, `@Self`, `@SkipSelf`, `@Host`).
5. **Ivy & Incremental DOM**: Compiles templates Ahead-of-Time (**AOT**) into direct DOM instructions—enabling strong tree-shaking and lower memory pressure than Virtual DOM diffing.

**Why do we use it?**
Enforcing Standalone + `OnPush` + Signals + `@defer` + `NgOptimizedImage` (`ngSrc`) as team-wide coding standards prevents change-detection thrashing and keeps enterprise SPAs fast as they scale to hundreds of views.

**Interview answer**
"In modern Angular architecture, I standardize on Standalone components, Smart/Dumb separation, `OnPush` or Zoneless change detection, and Signals (`signal`, `computed`, `linkedSignal`) for synchronous UI state while reserving RxJS for complex async event streams like debounced search with `switchMap`. Paired with AOT compilation, Ivy's Incremental DOM, `@defer` blocks, and `NgOptimizedImage`, this keeps large enterprise apps predictable and fast."

---

### Angular State Management (Services, RxJS, NgRx & SignalStore)

**What is it?**
A tiered approach to state in Angular:
- **Local Component State**: `signal()` and `computed()`.
- **Feature / Shared Service State**: `@Injectable({ providedIn: 'root' })` holding Signals or RxJS `BehaviorSubject`s (expose read-only signals or `asObservable()`).
- **RxJS Subjects**: `Subject` (hot multicast, no memory), `BehaviorSubject` (initial value + latest replay), `ReplaySubject(n)` (replays last `n`), `AsyncSubject` (emits final value on complete). Always clean up via `AsyncPipe` or `takeUntilDestroyed()`.
- **NgRx Store / NgRx SignalStore**: Full Redux pattern (Store, Actions, Pure Reducers, Side-Effect `Effects`, Memoized `Selectors`) for complex cross-domain enterprise workflows, or lightweight **NgRx SignalStore** for modular signal-first state without boilerplate.

**Why do we use it?**
Introducing full NgRx on a simple CRUD app adds unnecessary boilerplate; keeping complex multi-screen transactional state in ad-hoc mutable services creates race conditions. A Lead defines clear boundaries for each tier.

**Interview answer**
"I tier Angular state by complexity: component-local UI state stays in Signals, shared feature state lives in encapsulated services exposing read-only Signals or RxJS Observables, and complex enterprise workflows with strict auditability use NgRx Store or NgRx SignalStore. We use Signals for synchronous state derivation and RxJS (`switchMap`, `combineLatest`, `catchError`) for complex async orchestration."

---

### Upgrading AngularJS to Angular with `ngUpgrade`

**What is it?**
A phased, zero-downtime hybrid migration strategy using `@angular/upgrade/static` (`UpgradeModule`) so legacy AngularJS (1.7.x) and modern Angular run side by side in the same browser tab.

**Why do we use it?**
Big-bang rewrites freeze business features for months and carry extreme risk. `ngUpgrade` bridges both Dependency Injection systems and syncs `$rootScope.$digest` with `Zone.js`, letting teams migrate components (`downgradeComponent` / `UpgradeComponent`), services, and routes incrementally while shipping production releases continuously.

**Interview answer**
"To migrate a legacy AngularJS app without halting business delivery, I use `ngUpgrade` to run a hybrid application. We first stabilize AngularJS on 1.7, bootstrap `UpgradeModule` to bridge both DI injectors and change-detection cycles, and migrate feature by feature using `downgradeComponent` and `UpgradeComponent` while shifting routes gradually to Angular's `RouterModule` until AngularJS is fully retired."

---

### React Internals (Reconciliation, Fiber, Lifecycle, Patterns & State)

**What is it?**
- **Reconciliation Algorithm**: Reduces general tree diffing from $O(n^3)$ to $O(n)$ using two heuristics: (1) different element types tear down and rebuild the entire subtree; (2) stable, unique `key` props identify list items across reorders (never use array indices for dynamic lists, or component state binds to the wrong row).
- **React Fiber**: Replaces the synchronous recursive Stack Reconciler with a heap-allocated linked list of Fiber nodes (`child`, `sibling`, `return`), splitting rendering into an interruptible, prioritized **Render Phase** (time-slicing within 16.7ms frame budgets) and a synchronous **Commit Phase** (atomic DOM mutation).
- **Lifecycle & Memoization**: Mounting (`constructor` → `getDerivedStateFromProps` → `render` → `componentDidMount`), Updating (`shouldComponentUpdate` → `render` → `getSnapshotBeforeUpdate` → `componentDidUpdate`), Unmounting (`componentWillUnmount`), Error Boundaries (`getDerivedStateFromError`, `componentDidCatch`). Optimize re-renders via `React.memo` / `PureComponent` paired with `useCallback` (stable function ref) and `useMemo` (cached computation/object ref).
- **Patterns & State**: Container/Presentational, HOC, Render Props, **Custom Hooks** (modern default), Controlled vs. Uncontrolled, Compound Components, Context API (low-velocity global state only), Portals; plus Redux (immutable single store), MobX (fine-grained observables), and Recoil (atomic graph).

**Why do we use it?**
Understanding Fiber, referential equality, and reconciliation prevents subtle state-corruption bugs and unnecessary full-tree re-renders in high-frequency React UIs.

**Interview answer**
"React achieves $O(n)$ Virtual DOM diffing by assuming different element types produce different trees and relying on stable list `key` props. React Fiber makes this work interruptible via a linked-list work loop split into an async prioritized Render phase and a synchronous Commit phase. For performance, we combine `React.memo` with `useCallback`/`useMemo` to preserve referential identity, use `React.lazy`/`Suspense` for code splitting, and avoid high-frequency updates inside Context API."

---

### CSS Methodologies (BEM, SMACSS, OOCSS, Atomic, ITCSS)

**What is it?**
Structured conventions that eliminate global CSS namespace collisions and specificity wars:
- **BEM (Block__Element--Modifier)**: Flat single-class selectors (`.button`, `.button__icon`, `.button--primary`) keeping specificity uniform.
- **OOCSS (Object-Oriented CSS)**: Separates layout **structure** from visual **skin** and container from content.
- **SMACSS**: Organizes rules into 5 layers: **Base, Layout, Module, State (`is-active`), Theme**.
- **Atomic / Utility-First CSS** (e.g., Tailwind): Single-property utility classes (`p-4`, `text-white`) so CSS bundle size plateaus as features grow.
- **ITCSS (Inverted Triangle CSS)**: Orders stylesheets from broadest/lowest specificity at top (**Settings → Tools → Generic → Base → Objects → Components → Utilities**) to narrowest/highest at bottom.

**Why do we use it?**
Without a CSS architecture, large multi-developer teams descend into `!important` overrides and regressions whenever shared styles change.

**Interview answer**
"CSS methodologies tame global cascade and specificity conflicts at scale. BEM flattens specificity using `Block__Element--Modifier` naming, ITCSS layers stylesheets from low-specificity resets to high-specificity utilities, and Atomic/Utility-First CSS caps stylesheet growth. As a Lead, I standardize on one convention—paired with Stylelint and component encapsulation—so teams never fight specificity wars."

---

### TypeScript Advantages & Disadvantages

**What is it?**
TypeScript is a statically typed, structurally typed superset of JavaScript that performs compile-time type checking and control-flow narrowing before erasing types into standard JavaScript.

**Why do we use it?**
- **Advantages**: Early compile-time error detection, superior IDE refactoring/autocompletion, self-documenting interfaces/generics, OOP features, incremental JS adoption, and strong community support.
- **Disadvantages**: Learning curve (generics, unions, type guards), build pipeline/tsconfig overhead, slightly slower initial prototyping, third-party typing gaps, and **type erasure at runtime** (external API responses still require runtime validation like Zod or `class-validator`).

**Interview answer**
"TypeScript brings static structural typing, compile-time bug detection, safe IDE refactoring, and self-documenting contracts—which pay massive dividends on medium-to-large enterprise teams. Its main trade-offs are build tooling overhead, learning curve for advanced generics, and the fact that types are erased at runtime, so we still validate external API inputs at the trust boundary."

---

### Web Accessibility (WCAG A/AA/AAA, US/EU Law & Automated Testing)

**What is it?**
Designing web apps so assistive technologies (screen readers, keyboard navigation) can operate them via the browser's Accessibility Tree, governed by W3C's **WCAG** four principles (**POUR**: Perceivable, Operable, Understandable, Robust):
- **Level A (Baseline)**: `alt` text, keyboard operability, page `lang`, bypass blocks (skip links), no context change on focus.
- **Level AA (Global Legal Standard)**: Contrast ratio `>= 4.5:1`, orientation flexibility, visible focus indicators, link purpose in context, consistent navigation, programmatic `Name, Role, Value` (WAI-ARIA).
- **Level AAA (Strictest)**: Contrast `>= 7:1`, user-selectable colors, no timing exceptions, `<= 3` flashes/sec, definitions for jargon/abbreviations.

**Why do we use it?**
Beyond inclusive UX, **WCAG 2.1 Level AA** is a strict legal mandate under US law (**ADA Title III**, **Section 508**) and EU law (**European Accessibility Act**, **Web Accessibility Directive**). Automated tools (**Pa11y**, **Axe**, **WAVE**, **Lighthouse**) run in CI to catch ~30–50% of violations, complemented by manual keyboard (`Tab`) and screen-reader testing.

**Interview answer**
"Web accessibility ensures all users can navigate our UI via the Accessibility Tree and keyboard, guided by WCAG's POUR principles. Enterprise apps must target **WCAG 2.1 Level AA**—including 4.5:1 color contrast, visible focus, semantic HTML, and ARIA Name/Role/Value—to comply with US ADA/Section 508 and the EU European Accessibility Act. I enforce automated checks with Pa11y and Axe in CI and pair them with manual keyboard and screen-reader audits."


---

### Angular Dependency Injection Hierarchy (`root`, ElementInjector & Resolution Modifiers)

**What is it?**
Angular's **Hierarchical Dependency Injection (DI)** resolves tokens (`Services`, `InjectionToken`) by walking two trees: first the **ElementInjector** tree (component `providers` / `viewProviders` up to the root component), then the **EnvironmentInjector** tree (route-level `providers` → `providedIn: 'root'` → `platform` → `null`). **Resolution Modifiers** control lookup behavior: `@Optional()` (return `null` instead of throwing), `@Self()` (only current host), `@SkipSelf()` (start at parent), and `@Host()` (stop at host component boundary).

**Why do we use it?**
Tree-shakeable `providedIn: 'root'` singletons keep bundles small, while component-level `providers` isolate per-instance state (e.g., a reusable form store destroyed automatically when the component unmounts). Using `InjectionToken` with `inject()` lets Leads swap implementations cleanly (e.g., real API vs. mock/stub in tests) without coupling to concrete classes.

**Interview answer**
"Angular resolves dependencies first up the ElementInjector tree and then through the EnvironmentInjector tree, with modifiers like `optional`, `self`, `skipSelf`, and `host` to control scope. As a Lead, I default to tree-shakeable `providedIn: 'root'` singletons, use component-level providers for scoped state that auto-destroys with the view, and abstract environment/config contracts behind typed `InjectionToken`s."

---

### Angular Change Detection Deep Dive (Default vs. `OnPush` vs. Zoneless & Signals)

**What is it?**
**Change Detection** synchronizes component state with the DOM:
- **Default**: Triggered on *every* async browser event patched by `Zone.js` (clicks, timers, HTTP, mousemove), checking the entire component tree top-to-bottom.
- **`OnPush`**: Skips a component subtree unless an `@Input` reference changes, a DOM event fires inside the subtree, an `async` pipe emits, a **Signal** read in the template updates, or `markForCheck()` is called.
- **Zoneless (`provideExperimentalZonelessChangeDetection`) + Signals**: Removes `Zone.js` (~35 KB) entirely; Angular schedules targeted re-renders strictly from Signal updates, template events, and `async` pipe notifications.

**Why do we use it?**
In large enterprise dashboards, `Default` change detection wastes CPU cycles re-checking hundreds of unchanged components on every timer or hover event. Standardizing on `OnPush` + Signals cuts rendering latency dramatically and prepares the codebase for Zoneless Angular.

**Interview answer**
"Default change detection relies on Zone.js monkey-patching async APIs and checking the entire tree on every event, which hurts large apps. I enforce `ChangeDetectionStrategy.OnPush` and Signals across all new Angular components so Angular only updates subtrees whose inputs or signals actually changed—paving a clean path to Zoneless Angular with smaller bundles and better INP."

---

### Angular Routing, Functional Guards, Interceptors & Deferrable Views (`@defer`)

**What is it?**
Modern Angular replaces class-based boilerplate with lightweight **functional APIs** powered by `inject()`:
- **Lazy Routes (`loadComponent` / `loadChildren`)**: Split feature code into on-demand JS chunks.
- **Functional Guards (`CanActivateFn`, `CanMatchFn`) & Resolvers**: Protect routes (Auth/RBAC) before loading or activating chunks.
- **Functional HTTP Interceptors (`HttpInterceptorFn`)**: Centralize Bearer token attachment, `401` refresh/logout handling, correlation IDs, and error logging.
- **Deferrable Views (`@defer (on viewport)`)**: Declaratively lazy-load heavy below-the-fold widgets (charts, editors) with built-in `@placeholder`, `@loading`, and `@error` states.

**Why do we use it?**
Keeping auth, telemetry, and lazy loading in functional guards, interceptors, and `@defer` blocks prevents duplicated logic across components and slashes initial JavaScript bundle size for fast LCP.

**Interview answer**
"Modern Angular uses functional `CanActivateFn`/`CanMatchFn` guards, `HttpInterceptorFn` interceptors, and route-level `loadComponent` lazy loading to keep cross-cutting auth and telemetry out of feature components. Pairing lazy routes with `@defer (on viewport)` for heavy widgets keeps initial bundle size small and Core Web Vitals green."
