## Contents

1. [Web & Application Security Glossary](#web--application-security-glossary)
2. [Trust Boundary: Frontend UX vs. Backend Enforcement](#trust-boundary-frontend-ux-vs-backend-enforcement)
3. [Same-Origin Policy (SOP) & CORS](#same-origin-policy-sop--cors)
4. [OWASP Top 10 (A01–A10) Across Frontend & Backend](#owasp-top-10-a01a10-across-frontend--backend)
5. [Authentication & Authorization (Cookies, JWT, OAuth 2.0, SSO) & Token Storage](#authentication--authorization-cookies-jwt-oauth-20-sso--token-storage)
6. [XSS (Stored, Reflected, DOM) & Angular Sanitization](#xss-stored-reflected-dom--angular-sanitization)
7. [CSRF (Cross-Site Request Forgery) & `SameSite` Cookies](#csrf-cross-site-request-forgery--samesite-cookies)
8. [Man-in-the-Middle (MITM), SSL/TLS & Certificate Trust](#man-in-the-middle-mitm-ssltls--certificate-trust)
9. [Browser Security Headers, Clickjacking, Open Redirects & Mozilla Observatory](#browser-security-headers-clickjacking-open-redirects--mozilla-observatory)

---

### Web & Application Security Glossary

- **Trust Boundary**: The line separating untrusted client devices (browsers, `curl`) from your trusted backend server.
- **Origin**: Strict 3-tuple of **protocol + domain + port** (e.g., `https://app.example.com:443`).
- **SOP (Same-Origin Policy)**: Browser rule stopping scripts on one origin from reading DOM, cookies, storage, or HTTP responses of another origin.
- **IDOR (Insecure Direct Object Reference)**: Broken Access Control where changing an ID in a URL (`/notes/102`) exposes another user's record due to missing ownership checks.
- **Mass Assignment**: Blindly saving raw `req.body` to the DB, allowing attackers to inject privileged fields like `{ "role": "ADMIN" }`.
- **Hashing vs. Encryption**: Hashing (`argon2`, `bcrypt` + salt) is one-way for passwords; Encryption (`AES-256`, `TLS`) is reversible with keys for data at rest/in transit.
- **SSRF (Server-Side Request Forgery)**: Tricking a backend server into fetching internal private VPC URLs or cloud metadata (`169.254.169.254`).
- **Clickjacking**: Embedding a target app inside an invisible `<iframe>` to trick users into clicking sensitive buttons.
- **Open Redirect**: Unvalidated `?returnUrl=https://evil.com` parameter hijacking post-login redirects for phishing.

---

### Trust Boundary: Frontend UX vs. Backend Enforcement

**What is it?**
Everything running in the browser (Angular Route Guards, hidden buttons, form validators) lives on the user's device and can be bypassed via DevTools or `curl`. Frontend guards and `canMatch` (which even avoids downloading lazy admin JS chunks) are **UX and defense-in-depth**, while **authoritative security enforcement** must always happen on the backend.

**Why do we use it?**
Teams that hide admin buttons in Angular without enforcing RBAC Guards and DB ownership checks on the API ship critical A01 vulnerabilities.

**Interview answer**
"Because users control everything executing in the browser, frontend route guards, role directives, and form validation are UX layers—not security boundaries. Real authentication, RBAC authorization, DTO validation, and resource ownership checks must always be enforced independently on the backend server."

---

### Same-Origin Policy (SOP) & CORS

**What is it?**
- **SOP** blocks scripts on Origin A from reading responses from Origin B.
- **CORS (Cross-Origin Resource Sharing)** lets a server relax SOP for trusted origins via HTTP headers (`Access-Control-Allow-Origin`, `Access-Control-Allow-Methods`, `Access-Control-Allow-Headers`, `Access-Control-Allow-Credentials`, `Access-Control-Expose-Headers`, `Access-Control-Max-Age`).
- For non-simple requests (e.g., `PUT`/`DELETE`, `Content-Type: application/json`, or `Authorization` header), browsers first send an automatic **`OPTIONS` Preflight Request**. Note: when `Access-Control-Allow-Credentials: true`, the origin **cannot** be wildcard `*`.

**Why do we use it?**
CORS prevents malicious websites from reading authenticated cross-origin API responses in a victim's browser—while remembering CORS is enforced only by browsers (never `curl`/Postman) and never replaces backend authentication.

**Interview answer**
"Same-Origin Policy isolates browser scripts by protocol, host, and port, and CORS allows servers to selectively opt trusted frontends in via `Access-Control-Allow-*` headers and `OPTIONS` preflight checks. In production, we configure strict origin allowlists—never `*` with credentials—and remember CORS protects browser users but never replaces server-side auth."

---

### OWASP Top 10 (A01–A10) Across Frontend & Backend

**What is it?**
The global consensus list of the 10 most critical web application security risks and how a Lead defends against every single one:

| # | OWASP Risk | Root Cause / Example | Lead-Level Mitigation |
| :---: | :--- | :--- | :--- |
| **A01** | **Broken Access Control** | IDOR (`/notes/99`), missing RBAC, bypassing UI guards | Deny-by-default Guards + scope every DB query by verified `req.user.id` + `canMatch` on frontend |
| **A02** | **Cryptographic Failures** | Plaintext/MD5 passwords, HTTP traffic, secrets in Angular `environment.ts` | `TLS 1.3` in transit, `AES-256` at rest, `argon2`/`bcrypt` with salt, Secrets Manager, zero frontend secrets |
| **A03** | **Injection** | SQL/NoSQL/OS injection, XSS, Mass Assignment | Parameterized queries/ORM, `ValidationPipe({ whitelist: true })`, Angular auto-sanitization |
| **A04** | **Insecure Design** | Missing rate limits, trusting client-sent prices | Threat modeling, server-computed totals, `@nestjs/throttler` rate limits |
| **A05** | **Security Misconfiguration** | Default creds, `CORS: *`, prod Swagger/stack traces, missing headers | `helmet()`, strict CORS, global Exception Filter hiding traces, CSP/HSTS, hardened IaC |
| **A06** | **Vulnerable Components** | Outdated Node/npm packages with known CVEs | `npm ci` lockfiles, `npm audit --audit-level=high`, Dependabot/Snyk in CI |
| **A07** | **Auth Failures** | Weak passwords, brute force, non-expiring JWTs, account enumeration | MFA, login throttling, generic error messages, short-lived JWTs + refresh rotation |
| **A08** | **Integrity Failures** | Unverified Stripe/GitHub webhooks, `eval()`, untrusted CI/CDN scripts | Verify webhook HMAC signatures on raw body, SRI hashes, locked CI pipelines |
| **A09** | **Logging & Monitoring Failures** | Unlogged 403/login spikes, or leaking JWTs/passwords into logs | Structured JSON audit logs to SIEM/CloudWatch with strict PII/secret redaction |
| **A10** | **SSRF** | Backend fetching user-supplied `http://169.254.169.254` or `localhost` | Strict HTTPS domain allowlist, block private CIDRs, disable blind redirects, IMDSv2 |

**Why do we use it?**
Baking all 10 controls into architecture templates, CI pipelines, and PR checklists prevents systemic vulnerabilities before code reaches production.

**Interview answer**
"We embed OWASP Top 10 defenses as standard engineering guardrails: server-side RBAC and DB ownership checks for A01, `bcrypt`/`argon2` and Secrets Manager for A02, parameterized queries and whitelisted DTOs for A03, rate limiting and threat modeling for A04, `helmet()` and redacted exception filters for A05, automated `npm audit`/Snyk gates for A06, short-lived JWTs with MFA for A07, webhook HMAC verification for A08, redacted audit logs for A09, and strict outbound URL allowlists for A10."

---

### Authentication & Authorization (Cookies, JWT, OAuth 2.0, SSO) & Token Storage

**What is it?**
- **Cookie-Based Sessions**: Server stores session in RAM/Redis and sets opaque session cookie. Easy instant revocation; requires shared session store + CSRF defense.
- **JWT (JSON Web Token)**: Stateless self-contained signed token (`Header.Payload.Signature`). Ideal for horizontally scaled microservices; keep Access Tokens short-lived (5–15 min) paired with rotatable Refresh Tokens because JWTs cannot be revoked mid-flight without a denylist.
- **OAuth 2.0**: Delegated authorization framework (Authorization Code Flow + **PKCE**) granting scoped access tokens without sharing user passwords. **OpenID Connect (OIDC)** adds an identity layer (ID Token) on top.
- **SSO (Single Sign-On)**: Authenticate once with a centralized Identity Provider (**IdP** like Okta/Azure AD) via **SAML 2.0** or **OIDC** to access multiple Service Providers (**SPs**).

#### Comparison: SPA Token Storage

| Storage | XSS Theft Safe? | CSRF Safe? | Survives Reload? | Best Use |
| :--- | :---: | :---: | :---: | :--- |
| **`localStorage`** | No (JS readable) | Yes (Bearer header) | Yes | Non-sensitive UI prefs only |
| **Memory (Signal/RAM)** | Better | Yes (Bearer header) | No | Short-lived Access Token |
| **`HttpOnly; Secure; SameSite` Cookie** | **Yes** (invisible to JS) | Protected by `SameSite` + XSRF | Yes | Long-lived Refresh Token / Session |

**Why do we use it?**
Choosing the right auth protocol and storage model balances stateless scalability, enterprise SSO federation, and resistance to XSS token theft.

**Interview answer**
"We choose stateful session cookies for traditional server apps, short-lived stateless JWTs for microservices, OAuth 2.0 with PKCE for delegated access, and OIDC/SAML for enterprise SSO. In SPAs, we never store long-lived refresh tokens in `localStorage` due to XSS risk—we store refresh tokens in `HttpOnly`, `Secure`, `SameSite` cookies and keep short-lived access tokens in memory."

---

### XSS (Stored, Reflected, DOM) & Angular Sanitization

**What is it?**
**Cross-Site Scripting (XSS)** injects malicious JavaScript into a victim's browser to steal tokens/DOM or act as the user:
- **Stored XSS**: Payload persisted in DB (e.g., comments) and executed for every visitor.
- **Reflected XSS**: Payload embedded in a URL/query param and echoed back in server HTML.
- **DOM-Based XSS**: Client-side JS reads an untrusted source (`location.hash`) and writes it into a dangerous sink (`innerHTML`, `eval()`).

**Why do we use it?**
Angular prevents most XSS automatically by escaping `{{ }}` interpolation and sanitizing `[innerHTML]` and URLs. Defense in depth adds: never calling `bypassSecurityTrustHtml()` or `nativeElement.innerHTML` on untrusted data, using **DOMPurify** if rich HTML is required, setting `HttpOnly` cookies, and enforcing **CSP**.

**Interview answer**
"XSS occurs in Stored, Reflected, and DOM-based forms when untrusted input executes as JavaScript in a user's browser. In Angular, we rely on built-in template escaping and sanitization, strictly forbid `bypassSecurityTrust*` or raw `innerHTML` on user input, sanitize any rich HTML with DOMPurify, and layer `HttpOnly` cookies plus a strict CSP."

---

### CSRF (Cross-Site Request Forgery) & `SameSite` Cookies

**What is it?**
**CSRF** tricks a logged-in user's browser into submitting an unintended state-changing request (e.g., hidden form `POST /transfer`) to your backend because browsers attach cookies automatically on cross-site requests.

**Why do we use it?**
While XSS exploits a user's trust in a site, CSRF exploits a site's trust in a user's browser. Defend with:
1. **`SameSite=Strict` or `SameSite=Lax`** cookies.
2. **Anti-CSRF Tokens** (Synchronizer Token or Double-Submit Cookie via Angular's `withXsrfConfiguration`).
3. Custom headers (`Authorization: Bearer`) on AJAX APIs and `Origin`/`Referer` validation.

**Interview answer**
"CSRF exploits browsers automatically sending session cookies on cross-site requests. We prevent it with `SameSite=Strict` or `Lax` cookies and anti-CSRF tokens like Angular's built-in Double-Submit XSRF header—while noting that APIs authenticated strictly via explicit `Authorization: Bearer` headers are naturally immune to classic CSRF."

---

### Man-in-the-Middle (MITM), SSL/TLS & Certificate Trust

**What is it?**
A **MITM** attack intercepts or alters traffic between client and server via **ARP Spoofing**, **DNS Spoofing**, **Packet Sniffing**, rogue Wi-Fi, or **SSL Stripping** (downgrading HTTPS to HTTP). **TLS** (successor to deprecated SSL) prevents MITM via three guarantees:
1. **Authentication**: Server X.509 certificate verified against trusted **Certificate Authorities (CAs)**.
2. **Confidentiality**: Asymmetric key exchange (Diffie-Hellman) negotiates fast symmetric encryption (`AES-GCM`).
3. **Data Integrity**: Cryptographic MACs/hashes detect any tampering in transit.

**Why do we use it?**
Enforcing HTTPS/TLS 1.3 everywhere plus **HSTS** eliminates eavesdropping, session hijacking, and downgrade attacks.

**Interview answer**
"TLS protects against Man-in-the-Middle attacks like ARP/DNS spoofing and packet sniffing by verifying server identity through CA-signed certificates, establishing encrypted symmetric channels during the handshake, and guaranteeing message integrity. Combined with HSTS, it prevents attackers from stripping HTTPS down to plaintext HTTP."

---

### Browser Security Headers, Clickjacking, Open Redirects & Mozilla Observatory

**What is it?**
HTTP response headers instructing browsers to lock down execution—audited automatically via **Mozilla Observatory**:
- **`Strict-Transport-Security` (HSTS)**: `max-age=31536000; includeSubDomains; preload` — forces HTTPS-only and blocks SSL stripping.
- **`Content-Security-Policy` (CSP)**: `default-src 'self'; script-src 'self'; frame-ancestors 'none'` — whitelists allowed scripts/APIs and blocks Clickjacking (test first in `Report-Only` mode).
- **`X-Frame-Options`**: `DENY` or `SAMEORIGIN` — legacy Clickjacking defense (modern standard is CSP `frame-ancestors`).
- **`X-Content-Type-Options: nosniff`**: Stops browsers from MIME-sniffing uploaded files as scripts.
- **`Set-Cookie`**: Always combine `Secure; HttpOnly; SameSite=Lax/Strict` + tight `Domain`/`Path`.
- **`Referrer-Policy` & `Permissions-Policy`**: Restricts `Referer` leakage and browser hardware APIs (`geolocation`, `microphone`).
- **Deprecated Headers (Interview Trap!)**: **`X-XSS-Protection`** (deprecated in favor of CSP) and **`HPKP` (HTTP Public Key Pinning)** (deprecated because misconfigured pins could brick a domain—replaced by **Certificate Transparency / `Expect-CT`**).
- **Open Redirects & External Links**: Validate `?returnUrl=` starts with single `/` (never `//` or external host), and always pair `target="_blank"` with `rel="noopener noreferrer"`.

**Why do we use it?**
A handful of response headers configured at CloudFront, Nginx, or NestJS `helmet()` provide massive, zero-code defense in depth across the entire application.

**Interview answer**
"We harden browsers via HTTP security headers audited with Mozilla Observatory: `HSTS` with preload to prevent SSL stripping, a strict `CSP` with `frame-ancestors 'none'` for XSS and Clickjacking defense, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, and `Secure`/`HttpOnly`/`SameSite` cookie flags—while avoiding deprecated headers like `HPKP` and `X-XSS-Protection`."
