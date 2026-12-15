## Contents

1. [Backend, Networking & APIs Glossary](#backend-networking--apis-glossary)
2. [Node.js Runtime, Event Loop, Streams & Clustering/IPC (vs. Django/Flask)](#nodejs-runtime-event-loop-streams--clusteringipc-vs-djangoflask)
3. [NestJS Architecture & Request Lifecycle](#nestjs-architecture--request-lifecycle)
4. [OSI 7-Layer Model, IP (IPv4 vs. IPv6) & ARP](#osi-7-layer-model-ip-ipv4-vs-ipv6--arp)
5. [TCP vs. UDP & UNIX Domain Sockets vs. TCP Sockets](#tcp-vs-udp--unix-domain-sockets-vs-tcp-sockets)
6. [HTTP/1.1 vs. HTTP/2 vs. HTTP/3 & Head-of-Line Blocking](#http11-vs-http2-vs-http3--head-of-line-blocking)
7. [REST Principles & Richardson Maturity Model (Levels 0–3)](#rest-principles--richardson-maturity-model-levels-03)
8. [API Styles Comparison: REST vs. GraphQL vs. gRPC vs. SOAP vs. Webhooks](#api-styles-comparison-rest-vs-graphql-vs-grpc-vs-soap-vs-webhooks)
9. [Real-Time Communication: Polling vs. Long Polling vs. SSE vs. WebSockets](#real-time-communication-polling-vs-long-polling-vs-sse-vs-websockets)
10. [API Documentation (OpenAPI/Swagger/Postman) & Consumer-Driven Contracts](#api-documentation-openapiswaggerpostman--consumer-driven-contracts)

---

### Backend, Networking & APIs Glossary

- **Event Loop (`libuv`)**: Node.js's single-threaded loop delegating async I/O to the OS kernel and executing callbacks (Microtasks like `Promise.then` always run before Macrotasks like `setTimeout`).
- **IPC (Inter-Process Communication)**: OS mechanisms (pipes, message queues, shared memory, semaphores, sockets) letting isolated processes exchange data.
- **ARP (Address Resolution Protocol)**: Link-layer broadcast protocol mapping a logical Layer 3 IP address to a physical Layer 2 MAC address on a LAN (vulnerable to ARP Spoofing).
- **Head-of-Line (HOL) Blocking**: A stalled/lost packet or slow request delaying all subsequent packets/requests queued behind it.
- **QUIC**: Modern UDP-based transport protocol powering HTTP/3 with independent stream multiplexing, integrated TLS 1.3 (1-RTT/0-RTT), and Connection ID migration.
- **HATEOAS**: *Hypermedia as the Engine of Application State*—Level 3 REST responses embedding hypermedia links guiding available next actions.
- **N+1 Query Problem**: A GraphQL/ORM pitfall where fetching 1 list of $N$ parent records triggers $N$ extra database queries for child records (solved via DataLoader batching).
- **Consumer-Driven Contracts (CDC)**: Automated contract testing (e.g., Pact) where API consumers define exact expectations verified in the provider's CI pipeline.

---

### Node.js Runtime, Event Loop, Streams & Clustering/IPC (vs. Django/Flask)

**What is it?**
**Node.js** combines Chrome's **V8** JS engine with **`libuv`** for event-driven, non-blocking I/O on a single main thread. Large payloads are processed chunk-by-chunk via **Streams & Buffers** (handling backpressure via `.pipe()`). To utilize multi-core CPUs, Node uses **Clustering** (a Master process distributing shared-port connections across Worker processes, with auto-restart for fault tolerance) and **IPC** (`child_process` / `cluster` message passing) or Worker Threads for CPU-bound work.

**Why do we use it?**
Node excels at high-concurrency I/O-bound workloads (APIs, BFFs, real-time WebSockets, microservices) and full-stack TypeScript code sharing. Compare against Python: **Django** is a batteries-included framework (ORM, admin, auth) great for rapid database-driven apps and ML/AI integration; **Flask** is a minimalist micro-framework for lightweight APIs and prototypes.

**Interview answer**
"Node.js uses V8 and `libuv`'s single-threaded Event Loop for non-blocking I/O, making it ideal for high-concurrency APIs, BFF layers, and real-time WebSockets while sharing TypeScript across the stack. We avoid blocking the Event Loop by streaming large files and scaling across CPU cores with Clustering/IPC or Worker Threads—whereas for heavy data-science or batteries-included CRUD admin apps, Python's Django or Flask may be a stronger fit."

---

### NestJS Architecture & Request Lifecycle

**What is it?**
**NestJS** is a progressive, Angular-inspired TypeScript backend framework running on top of Express or Fastify (swappable). It structures APIs into clear building blocks:
- **Modules (`@Module`)**: Organize related features, controllers, and providers into cohesive domain boundaries.
- **Controllers (`@Controller`)**: Thin HTTP/transport handlers that delegate work to services.
- **Services (`@Injectable`)**: Encapsulate business logic and are managed by the **IoC Container** (`DEFAULT` Singleton, `REQUEST`, or `TRANSIENT` scopes; custom `useValue`/`useClass`/`useFactory` providers).
- **Strict Request Lifecycle**: Predictable pipeline from incoming request to response/error handling:

```text
Incoming HTTP Request
  ──► 1. Middleware        (raw req/res: logging, correlation IDs, CORS)
  ──► 2. Guards            (ExecutionContext: JWT AuthN + RBAC AuthZ)
  ──► 3. Interceptors (in) (RxJS pre-handler: start timer, cache check)
  ──► 4. Pipes             (DTO ValidationPipe whitelist + ParseIntPipe)
  ──► 5. Controller/Service(business logic + Repository Pattern DB access)
  ──► 6. Interceptors (out)(wrap response, log duration)
  ──► [Exception Filters]  (@Catch: normalize errors, hide stack traces)
```

**Why do we use it?**
NestJS enforces consistent enterprise architecture across large teams, provides built-in `Test.createTestingModule` + Supertest testing, and supports graceful container shutdown via `OnApplicationShutdown`.

**Interview answer**
"NestJS gives Node.js teams an opinionated, modular TypeScript architecture backed by an IoC container and a strict request lifecycle: Middleware, Guards, pre-Interceptors, Pipes, Controller/Service, post-Interceptors, and Exception Filters. Knowing this exact order—for example, that Auth Guards run before Validation Pipes—ensures secure, clean separation of cross-cutting concerns."

---

### OSI 7-Layer Model, IP (IPv4 vs. IPv6) & ARP

**What is it?**
The **OSI Model** standardizes networking into 7 encapsulated layers:
1. **Physical (L1)**: Raw bits over cables/radio (Ethernet IEEE 802.3, NICs).
2. **Data Link (L2)**: Frames, MAC addresses, switches (Ethernet, PPP, **ARP**).
3. **Network (L3)**: Logical addressing & inter-network packet routing (**IP**, ICMP, OSPF, BGP).
4. **Transport (L4)**: End-to-end ports, segmentation, reliability (**TCP**, **UDP**).
5. **Session (L5)**: Connection/session lifecycle (RPC, NetBIOS).
6. **Presentation (L6)**: Encoding, compression, encryption (**TLS/SSL**, UTF-8, JSON).
7. **Application (L7)**: End-user protocols (**HTTP**, DNS, SMTP, FTP).

- **IPv4 vs. IPv6**: IPv4 uses 32-bit addresses (~4.3B, requires NAT & subnetting); IPv6 uses 128-bit hex addresses (~340 undecillion, eliminates NAT, simpler headers).
- **ARP**: Broadcasts *"Who has IP X?"* on a LAN, receives a unicast MAC reply, and caches it—unauthenticated, hence susceptible to **ARP Spoofing** MITM attacks.

**Why do we use it?**
The OSI model lets a Lead systematically isolate production outages layer by layer—DNS (L7) vs. TLS cert (L6) vs. blocked TCP port (L4) vs. VPC routing (L3).

**Interview answer**
"The 7-layer OSI model breaks network communication into modular layers from Physical bits up to Application protocols like HTTP and DNS. At Layer 3, IP routes packets globally (moving from 32-bit IPv4 with NAT to 128-bit IPv6), while ARP bridges Layer 3 IP addresses to Layer 2 MAC addresses on local networks. Structuring troubleshooting by OSI layers rapidly isolates network, TLS, or application faults."

---

### TCP vs. UDP & UNIX Domain Sockets vs. TCP Sockets

**What is it?**
- **TCP** (Connection-Oriented): 3-way handshake (`SYN → SYN-ACK → ACK`), guaranteed ordered delivery, checksums, retransmission, **Flow Control** (sliding receive window), and **Congestion Control**—used for HTTP, email, SSH, DB connections.
- **UDP** (Connectionless): Minimal 8-byte header, zero handshake, no retransmission or ordering—lowest latency for VoIP, video streaming, online gaming, DNS, and **QUIC (HTTP/3)**.
- **UNIX Domain Sockets vs. TCP Sockets**: TCP sockets traverse the full network stack (even on `localhost`) to talk across hosts; **UNIX Domain Sockets** are local filesystem inodes operating purely in OS kernel memory—bypassing TCP headers, checksums, and routing for maximum local IPC speed and host-only security (e.g., Nginx ↔ local app server).

**Why do we use it?**
Picking TCP vs. UDP trades reliability against tail latency; using UNIX Domain Sockets for same-host proxies eliminates unnecessary loopback TCP overhead.

**Interview answer**
"TCP guarantees reliable, ordered delivery via a 3-way handshake, retransmissions, flow control, and congestion control—ideal for APIs and databases. UDP trades reliability for minimal overhead and low latency—ideal for streaming, gaming, DNS, and QUIC. For same-host inter-process communication like Nginx to a local backend, UNIX Domain Sockets outperform loopback TCP sockets by bypassing the network stack entirely inside the kernel."

---

### HTTP/1.1 vs. HTTP/2 vs. HTTP/3 & Head-of-Line Blocking

**What is it?**
The evolution of web transport to eliminate **Head-of-Line (HOL) Blocking**:

| Feature | HTTP/1.1 | HTTP/2 | HTTP/3 |
| :--- | :--- | :--- | :--- |
| **Transport** | TCP (up to 6 connections/origin) | Single TCP connection | **UDP via QUIC** |
| **Format & Headers** | Plain text, uncompressed | Binary framing, **HPACK** compression | Binary framing, **QPACK** compression |
| **Multiplexing** | No (Application HOL blocking) | Yes (Streams over 1 TCP) | Yes (Independent transport streams) |
| **Transport HOL Blocking** | Yes | **Yes** (1 lost TCP packet stalls all streams) | **Eliminated** (loss in Stream A doesn't stall B/C) |
| **Handshake & Migration** | TCP + TLS (2–3 RTT) | TCP + TLS (2–3 RTT); IP-bound | **Integrated TLS 1.3** (1-RTT / 0-RTT); **Connection ID migration** (Wi-Fi ↔ 5G) |

**Why do we use it?**
Enabling HTTP/2 and HTTP/3 on CDNs (CloudFront, Cloudflare) cuts mobile latency and packet-loss stalls with minimal app code changes—improving LCP and INP.

**Interview answer**
"HTTP/2 eliminated HTTP/1.1's application-layer Head-of-Line blocking through binary multiplexing and HPACK header compression over a single TCP connection, but still suffers from TCP transport-layer HOL blocking when one lost packet stalls all multiplexed streams. HTTP/3 solves this by running over QUIC on UDP—giving independent per-stream recovery, faster integrated TLS 1.3 handshakes (1-RTT/0-RTT), and seamless Wi-Fi-to-cellular connection migration."

---

### REST Principles & Richardson Maturity Model (Levels 0–3)

**What is it?**
**REST** (Roy Fielding) defines 6 constraints: **Client-Server**, **Statelessness**, **Cacheability**, **Uniform Interface**, **Layered System**, and optional **Code on Demand**.
**Richardson Maturity Model (RMM)** scores REST maturity across 4 levels:
- **Level 0 (Swamp of POX)**: Single URI (e.g., `POST /api`) tunneling RPC actions in the body.
- **Level 1 (Resources)**: Unique resource URIs (`/users/123`), still tunneling actions in `POST` bodies.
- **Level 2 (HTTP Verbs & Status Codes)**: Proper use of `GET`, `POST`, `PUT`, `PATCH`, `DELETE` and semantic status codes (`200`, `201`, `204`, `400`, `401`, `403`, `404`, `500`)—the **practical production sweet spot**.
- **Level 3 (HATEOAS)**: Responses include hypermedia `links` dynamically guiding clients to valid next actions.

**Why do we use it?**
Reaching Level 2 gives clean HTTP caching, predictable idempotency, and universal client interoperability without the client-parsing overhead of full Level 3 HATEOAS.

**Interview answer**
"REST relies on stateless client-server interactions, cacheability, and a uniform resource interface over HTTP. On the Richardson Maturity Model, we move from Level 0 single-endpoint RPC and Level 1 resource URIs to Level 2 proper HTTP verbs and status codes—our practical production standard—while Level 3 adds HATEOAS hypermedia links for self-discoverable state transitions."

---

### API Styles Comparison: REST vs. GraphQL vs. gRPC vs. SOAP vs. Webhooks

**What is it?**
Choosing the right API paradigm for each integration boundary:

| Style | Protocol / Format | Strengths | Key Pitfalls / Trade-offs | Best Use Case |
| :--- | :--- | :--- | :--- | :--- |
| **REST** | HTTP + JSON | Simple, universal, built-in HTTP/CDN caching | Over-fetching / under-fetching on complex UIs | Public APIs, standard CRUD web/mobile apps |
| **GraphQL** | HTTP (`POST`) + Strongly Typed Schema | Client fetches exact nested fields in 1 request; introspection & subscriptions | **N+1 DB queries** (needs DataLoader), poor HTTP caching, nested query DoS (needs depth limits) | Complex multi-client UIs, mobile BFFs |
| **gRPC** | HTTP/2 + **Protobuf** (binary) | 3–10x smaller/faster payloads, strict `.proto` contracts, bidirectional streaming | Not human-readable; browsers need `gRPC-Web` proxy | High-throughput internal polyglot microservices |
| **SOAP** | HTTP/SMTP + XML + WSDL | Formal enterprise contracts, WS-Security, distributed ACID | Heavyweight XML parsing & high verbosity | Legacy banking, telecom, enterprise ERP |
| **Webhooks** | Async HTTP `POST` callbacks | Push-based event notifications, zero polling waste | Must verify HMAC signatures, handle retries & idempotency | 3rd-party event integrations (Stripe, GitHub) |

**Why do we use it?**
Most enterprise architectures are **polyglot**: REST or GraphQL at the browser edge, **gRPC + Protobuf** between internal microservices, and **Webhooks** for external SaaS event callbacks.

**Interview answer**
"I match API styles to the boundary: REST + JSON for public and cacheable web APIs, GraphQL when diverse frontends suffer from over- or under-fetching—mitigating its N+1 query risk with DataLoader and enforcing query depth limits—gRPC with binary Protobuf over HTTP/2 for low-latency internal microservices, and signed Webhooks for asynchronous third-party event push."

---

### Real-Time Communication: Polling vs. Long Polling vs. SSE vs. WebSockets

**What is it?**
Four patterns for delivering real-time server updates to browsers:

| Pattern | Direction | Connection Model | Reconnection | Best Use Case |
| :--- | :--- | :--- | :--- | :--- |
| **Short Polling** | Client → Server (timer) | Repeated HTTP requests | N/A | Legacy/infrequent updates (wastes server load) |
| **Long Polling** | Simulated Push | Server holds HTTP open until data/timeout | Manual | Fallback when WebSockets/SSE blocked by old proxies |
| **Server-Sent Events (SSE)** | **One-way** (Server → Client) | Single HTTP stream (`text/event-stream`) | **Automatic** (`EventSource`) | Live feeds, notifications, dashboards, AI token streaming |
| **WebSockets** | **Full-Duplex Bidirectional** | Persistent TCP (`HTTP 101 Upgrade`) | Manual/Library | Chat, multiplayer gaming, collaborative editing, trading |

**Why do we use it?**
Using WebSockets for a simple one-way notification feed adds unnecessary stateful load-balancer complexity when **SSE** works over standard HTTP/2 with automatic reconnection.

**Interview answer**
"Short and Long Polling simulate real-time over repeated HTTP requests with higher latency and server overhead. When updates flow strictly server-to-client—like dashboards, feeds, or AI streaming—I prefer Server-Sent Events (SSE) for its HTTP simplicity and automatic reconnection; when low-latency bidirectional messaging is required—like chat or collaborative editing—I use full-duplex WebSockets."

---

### API Documentation (OpenAPI/Swagger/Postman) & Consumer-Driven Contracts

**What is it?**
- **OpenAPI (Swagger)**: Machine-readable YAML/JSON specification for REST APIs powering interactive Swagger UI docs, automated request validation, and SDK/server stub generation (`OpenAPI Generator`). **Postman** (and **Newman** CLI in CI) manages shared test collections and mock servers.
- **Consumer-Driven Contracts (CDC)**: In microservices (using **Pact** or Spring Cloud Contract), each **consumer** writes automated contract tests specifying the exact request/response fields it relies on and publishes them to a broker; the **provider** verifies all consumer contracts in its own fast CI pipeline before deploying.

**Why do we use it?**
CDC catches breaking API changes in seconds during CI without maintaining fragile, expensive shared end-to-end staging environments across 20 microservices.

**Interview answer**
"We use OpenAPI/Swagger as a design-first contract to generate interactive docs, client SDKs, and Postman/Newman CI collections. In microservices architectures, we pair that with Consumer-Driven Contracts (like Pact) so providers verify every consumer's exact expectations automatically in CI, preventing breaking changes without relying on slow end-to-end test environments."
