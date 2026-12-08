## Contents

1. [Web Performance Glossary](#web-performance-glossary)
2. [Critical Rendering Path (CRP)](#critical-rendering-path-crp)
3. [Reflow (Layout) vs. Repaint & Layout Thrashing](#reflow-layout-vs-repaint--layout-thrashing)
4. [Core Web Vitals & Lighthouse Metrics (Lab vs. Field Data)](#core-web-vitals--lighthouse-metrics-lab-vs-field-data)
5. [Google RAIL Performance Model](#google-rail-performance-model)
6. [Network Optimizations & JavaScript Minification vs. Obfuscation](#network-optimizations--javascript-minification-vs-obfuscation)
7. [JavaScript Profiling, Debugging & Memory Leaks](#javascript-profiling-debugging--memory-leaks)
8. [Managing Long Computations (Chunking, Web Workers vs. Service Workers)](#managing-long-computations-chunking-web-workers-vs-service-workers)
9. [Framework Optimization Techniques (Angular & React)](#framework-optimization-techniques-angular--react)
10. [SVG vs. HTML5 Canvas](#svg-vs-html5-canvas)

---

### Web Performance Glossary

- **Critical Rendering Path (CRP)**: The 5-step browser pipeline converting raw HTML, CSS, and JS bytes into painted pixels (`DOM → CSSOM → Render Tree → Layout → Paint`).
- **Render-Blocking Resource**: A resource (like CSS in `<head>`) that prevents the browser from painting anything until it is downloaded and parsed.
- **Parser-Blocking Resource**: A synchronous `<script>` tag that halts HTML parsing until downloaded and executed.
- **Reflow (Layout)**: Expensive recalculation of element geometry (size and position) across the Render Tree.
- **Repaint**: Redrawing visual pixels (colors, borders, visibility) without changing element geometry.
- **Layout Thrashing (Forced Synchronous Layout)**: Interleaving DOM style writes and geometric reads (`offsetWidth`) in a loop, forcing synchronous Reflows on every iteration.
- **Long Task**: Any main-thread JavaScript task taking `> 50ms`, blocking input responsiveness.
- **RUM (Real User Monitoring)**: Field performance telemetry collected from real users' browsers (e.g., Chrome UX Report / CrUX).
- **WeakMap / WeakSet**: Collections holding object keys weakly so the Garbage Collector can reclaim unused objects without leaking memory.

---

### Critical Rendering Path (CRP)

**What is it?**
The 5-step pipeline browsers execute to render a page:
1. **HTML Parsing → DOM** (built incrementally as bytes arrive).
2. **CSS Parsing → CSSOM** (**render-blocking**: browser waits for all CSS before painting because later rules override earlier ones).
3. **Render Tree Construction** (merges DOM + CSSOM; excludes `display: none` and `<head>`, keeps `visibility: hidden`).
4. **Layout (Reflow)** (computes exact pixel coordinates and box dimensions).
5. **Painting & GPU Compositing** (rasterizes pixels and composites layers on screen).

Standard `<script>` tags are **parser-blocking** (and wait for CSSOM too). Use **`async`** (parallel download, executes immediately when ready—good for analytics) or **`defer`** (parallel download, executes in order after HTML parsing finishes—best for app scripts).

**Why do we use it?**
Optimizing the CRP—inlining critical above-the-fold CSS, using `defer`, preloading hero assets (`<link rel="preload">`), and shrinking critical resources—directly slashes First Contentful Paint and Largest Contentful Paint.

**How it looks in practice**
```text
HTML bytes ──► DOM Tree   ──┐
                            ├──► Render Tree ──► Layout (Reflow) ──► Paint & Composite
CSS bytes  ──► CSSOM Tree ──┘
  (Note: sync <script> pauses HTML parsing & waits for CSSOM! Use defer/async.)
```

**Interview answer**
"The Critical Rendering Path converts HTML, CSS, and JS into pixels through DOM, CSSOM, Render Tree, Layout, and Paint. Because CSS is render-blocking and synchronous JavaScript is parser-blocking, we optimize CRP by inlining critical CSS, loading non-critical scripts with `defer` or `async`, preloading hero assets, and minimizing initial bundle size."

---

### Reflow (Layout) vs. Repaint & Layout Thrashing

**What is it?**
- **Reflow (Layout)**: Triggered by DOM structure changes or geometric CSS properties (`width`, `height`, `margin`, `padding`, `font-size`). It cascades to children and ancestors, then triggers a Repaint—very expensive.
- **Repaint**: Triggered by visual-only properties (`color`, `background-color`, `visibility`) that leave geometry untouched—cheaper than Reflow.
- **Layout Thrashing**: Writing styles and immediately reading geometric properties (`offsetWidth`, `getBoundingClientRect()`) inside a loop forces the browser to flush its style queue synchronously on every iteration.

**Why do we use it?**
Preventing unnecessary Reflows—by batching DOM mutations (`DocumentFragment`), grouping reads before writes, debouncing/throttling scroll/resize handlers, and animating only GPU-composited `transform` and `opacity`—keeps animations locked at 60 FPS.

**Interview answer**
"Reflow recalculates element geometry across the Render Tree and always triggers a Repaint, whereas Repaint only redraws visual styles like color. To prevent expensive Reflows and Layout Thrashing, I batch DOM updates with `DocumentFragment`, separate geometric reads from style writes, debounce scroll/resize handlers, and animate exclusively with GPU-composited `transform` and `opacity`."

---

### Core Web Vitals & Lighthouse Metrics (Lab vs. Field Data)

**What is it?**
Google's user-centric performance standards measured via **Field Data** (real Chrome users / CrUX / RUM) and diagnosed via **Lab Data** (controlled Lighthouse simulation in DevTools):

| Metric | Measures | Good | Needs Improvement | Poor | Top Optimizations |
| :--- | :--- | :---: | :---: | :---: | :--- |
| **LCP** *(Core)* | Loading (largest visible element) | `<= 2.5s` | `2.5s – 4.0s` | `> 4.0s` | Fast TTFB, CDN, WebP/AVIF, `preload` hero image |
| **CLS** *(Core)* | Visual stability (layout jumps) | `<= 0.1` | `0.1 – 0.25` | `> 0.25` | Explicit `width`/`height`, reserve ad/embed slots |
| **INP** *(Core)* | Responsiveness (click/tap to paint) | `<= 200ms` | `200ms – 500ms` | `> 500ms` | Break up Long Tasks (`>50ms`), reduce JS, Web Workers |
| **FCP** *(Lab)* | First text/image pixel | `<= 1.8s` | `1.8s – 3.0s` | `> 3.0s` | Remove render-blocking CSS/JS, minify, CDN |
| **TBT** *(Lab)* | Main-thread blocking (proxy for INP) | `<= 200ms` | `200ms – 600ms` | `> 600ms` | Code splitting, defer non-critical JS, optimize hydration |

**Why do we use it?**
A site can score 98 in Lab Lighthouse on a fast laptop while failing Field INP/LCP for real mobile users. Leads track both: Lighthouse in CI to block regressions, and RUM/CrUX in production to measure real business impact.

**Interview answer**
"Core Web Vitals measure real-user experience across loading (`LCP <= 2.5s`), visual stability (`CLS <= 0.1`), and responsiveness (`INP <= 200ms`), while Lighthouse adds lab diagnostics like `FCP` and `TBT`. Because lab simulations miss real-world mobile hardware and post-load interactions, I combine Lighthouse budgets in CI with Real User Monitoring (Field Data) in production."

---

### Google RAIL Performance Model

**What is it?**
A user-centric performance budget framework dividing app interactions into four targets:
- **R — Response**: Respond to user input in `< 100ms` (keep JS handler work `< 50ms`).
- **A — Animation**: Produce frames at 60 FPS (`<= 16.7ms` per frame; `~10ms` for JS/layout).
- **I — Idle**: Maximize idle time; run deferred background work in `< 50ms` chunks via `requestIdleCallback`.
- **L — Load**: Deliver interactive primary content in `<= 1s` on mid-tier devices.

**Why do we use it?**
RAIL gives engineering teams concrete millisecond budgets tied to human perception rather than arbitrary optimization guesses.

**Interview answer**
"Google's RAIL model translates human perception into four concrete budgets: respond to input within 100ms, render animations within 16.7ms per frame for 60 FPS, schedule deferred background tasks in under-50ms idle chunks via `requestIdleCallback`, and load interactive critical content within 1 second."

---

### Network Optimizations & JavaScript Minification vs. Obfuscation

**What is it?**
- **Network Optimizations**: Minimize HTTP requests, enable **Gzip / Brotli** compression, serve responsive WebP/AVIF images with `loading="lazy"`, set `Cache-Control` headers + **CDN**, reduce DNS lookups (`dns-prefetch`), use **HTTP/2 & HTTP/3 (QUIC)**, and hint critical assets via `preload` / `prefetch`.
- **Minification** (Terser/ESBuild): Strips whitespace/comments and shortens variable names to **shrink file size and speed up loading** (always used in production with private source maps).
- **Obfuscation**: Scrambles control flow and encrypts strings to **deter reverse engineering**—actually *increases* bundle size and hurts runtime speed.

**Why do we use it?**
Network transfer and JS parsing dominate mobile load times; distinguishing Minification (performance) from Obfuscation (IP protection) prevents teams from accidentally slowing down production bundles.

**Interview answer**
"Network performance relies on Brotli compression, CDN edge caching, HTTP/2 or HTTP/3 multiplexing, responsive lazy-loaded WebP images, and resource hints like `preload`. In build pipelines, we always enable Minification to shrink transfer and parse time, while avoiding heavy Obfuscation unless strict IP protection justifies its bundle-size and runtime-speed penalty."

---

### JavaScript Profiling, Debugging & Memory Leaks

**What is it?**
- **Profiling**: Chrome DevTools **Performance** tab (CPU flame charts for Long Tasks) and **Memory** tab (comparing **Heap Snapshots** to spot growing retained objects or Detached DOM trees; `heapdump` in Node.js).
- **4 Classic JS Memory Leak Causes** (objects remaining reachable from GC roots):
  1. **Accidental Global Variables** (undeclared variables or attaching to `window`).
  2. **Uncleaned Timers/Intervals** (`setInterval` holding references to unmounted components).
  3. **Unremoved Event Listeners / Subscriptions** (global listeners or RxJS streams not cleaned up on destroy).
  4. **Retained Closures** capturing large outer-scope objects unintentionally.

**Why do we use it?**
Long-lived SPAs never reload the page; unaddressed leaks slowly exhaust browser RAM and crash tabs. Using `WeakMap`/`WeakSet` for object metadata, cleaning up in `ngOnDestroy`/`useEffect` return, and profiling before optimizing prevents leaks systematically.

**Interview answer**
"I diagnose performance and memory issues using Chrome DevTools CPU flame charts and Heap Snapshot comparisons—looking for Detached DOM nodes and retained closures. To prevent the four classic JS leaks—accidental globals, uncleaned timers, unremoved event listeners/subscriptions, and leaky closures—we enforce strict teardown in component destroy hooks and use `WeakMap`/`WeakSet` for object-keyed caches."

---

### Managing Long Computations (Chunking, Web Workers vs. Service Workers)

**What is it?**
Strategies to prevent heavy JavaScript work from freezing the single main UI thread:
1. **Algorithmic Optimization & Memoization** ($O(n^2) \rightarrow O(n)$ / `Map` lookups).
2. **Task Chunking**: Process large datasets in small batches across `setTimeout` / `requestAnimationFrame` with progress UI.
3. **Web Workers vs. Service Workers**: Both run on background threads with **no direct DOM access** (communicating via `postMessage`), but serve completely different purposes:

| Feature | Web Worker (Dedicated / Shared) | Service Worker |
| :--- | :--- | :--- |
| **Primary Job** | Parallel **CPU-intensive computation** (sorting, crypto, parsing) | Programmable **network proxy** (offline caching, Push, Background Sync) |
| **Lifecycle** | Tied to page/tab (dies when tab closes) | Independent domain-scoped lifecycle (`Register → Install → Activate`) |
| **Key APIs** | `postMessage`, Transferable `ArrayBuffer` | `fetch` interception, `Cache API`, Push API |

**Why do we use it?**
Offloading heavy CPU tasks to Web Workers preserves `< 200ms` INP responsiveness, while Service Workers deliver instant offline-ready PWA loads.

**Interview answer**
"When heavy computations risk freezing the main thread, I first optimize algorithmic complexity, then chunk work across frames or offload it to a Web Worker. Unlike a Service Worker—which is a domain-scoped network proxy with an independent lifecycle for offline caching and push notifications—a Web Worker is a dedicated background thread strictly for parallel CPU-intensive processing."

---

### Framework Optimization Techniques (Angular & React)

**What is it?**
- **Angular**: Feature **Lazy Loading** (`loadChildren` / `loadComponent` / `@defer`), **AOT Compilation**, **Tree Shaking**, **`ChangeDetectionStrategy.OnPush`** / Signals / Zoneless, Production Mode (`ng build`), and **Webpack Bundle Analyzer**.
- **React**: **Code Splitting** (`React.lazy` + `Suspense`), **`React.memo` / `PureComponent`**, **`useMemo` & `useCallback`** (preserving referential equality), **SSR** (Next.js), stable list `key`s, and bundle tree-shaking.

**Why do we use it?**
Framework-specific optimizations prevent wasted re-renders and shrink initial JS payloads—the two biggest levers for TBT, INP, and LCP in modern SPAs.

**Interview answer**
"In Angular, the biggest performance levers are route and `@defer` lazy loading, AOT compilation with tree-shaking, and `OnPush` or Signal-driven change detection to skip untouched subtrees. In React, we pair `React.lazy` code splitting with `React.memo`, `useCallback`, and `useMemo` to prevent cascading re-renders, backed by bundle-analyzer budgets in CI."

---

### SVG vs. HTML5 Canvas

**What is it?**
- **SVG (Scalable Vector Graphics)**: Declarative XML vector graphics—every shape is a live **DOM node** that scales losslessly, styles with CSS, binds native DOM events, and is accessible/SEO-indexable. Degrades when rendering thousands of animated nodes.
- **HTML5 `<canvas>`**: Imperative raster bitmap API—a single DOM tag drawn via JavaScript pixels. Constant minimal DOM overhead makes it ultra-fast for games, particle engines, and real-time 50,000-point charts, but loses sharpness on zoom and lacks native DOM accessibility/hit-testing.

**Why do we use it?**
Picking SVG for a 20,000-point live trading chart freezes the DOM; picking Canvas for simple UI icons wastes accessibility and crisp Retina scaling.

**Interview answer**
"SVG is retained-mode vector XML integrated into the DOM—ideal for crisp icons, logos, and interactive charts with moderate element counts where CSS styling, SEO, and accessibility matter. HTML5 Canvas is immediate-mode raster drawing inside a single DOM node—ideal for high-frequency games and massive real-time data visualizations where thousands of DOM nodes would bottleneck rendering."
