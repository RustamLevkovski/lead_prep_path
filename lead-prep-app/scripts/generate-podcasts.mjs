import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const APP_ROOT = path.resolve(__dirname, '..');
const PODCASTS_DIR = path.resolve(APP_ROOT, '..', 'Podcasts');
const OUT_FILE = path.join(APP_ROOT, 'backend', 'src', 'data', 'podcasts.generated.json');

const EPISODE_DEFS = [
  // Season 1 EN
  {
    id: 's1-en-01',
    season: 1,
    seasonTitle: 'Season 1: Architecture, Patterns & Paradigms',
    episodeNumber: 1,
    language: 'en',
    title: 'Architecture Foundations & Quality Attributes',
    description: 'Architecture pillars, styles, NFRs & 10 Quality Attributes, Stateless Backends, Serverless/FaaS, 12 Microservice Scaling Dimensions, and Technology Choice.',
    folder: 'Season_1_Architecture_Patterns_Paradigms',
    fileName: '01_Architecture_Foundations_and_Quality_Attributes.mp3',
    notesFile: 'Season_1_Show_Notes.md',
  },
  {
    id: 's1-en-02',
    season: 1,
    seasonTitle: 'Season 1: Architecture, Patterns & Paradigms',
    episodeNumber: 2,
    language: 'en',
    title: 'Design Patterns, SOLID, GRASP & Anti-Patterns',
    description: 'All 23 GoF Design Patterns, MVC/MV*/Flux/Redux, SOLID with real examples, KISS/DRY, all 9 GRASP Principles, 14 Anti-Patterns, and Technical Debt.',
    folder: 'Season_1_Architecture_Patterns_Paradigms',
    fileName: '02_Design_Patterns_SOLID_GRASP_and_AntiPatterns.mp3',
    notesFile: 'Season_1_Show_Notes.md',
  },
  {
    id: 's1-en-03',
    season: 1,
    seasonTitle: 'Season 1: Architecture, Patterns & Paradigms',
    episodeNumber: 3,
    language: 'en',
    title: 'Programming Paradigms: FP, OOP & Reactive',
    description: 'Imperative vs. Declarative, Functional Programming, Immutability, Currying, Monads, OOP, IoC & DI trade-offs, Reactive Streams & Actor Model.',
    folder: 'Season_1_Architecture_Patterns_Paradigms',
    fileName: '03_Programming_Paradigms_FP_OOP_and_Reactive.mp3',
    notesFile: 'Season_1_Show_Notes.md',
  },
  // Season 1 RU
  {
    id: 's1-ru-01',
    season: 1,
    seasonTitle: 'Season 1 (RU): Architecture, Patterns & Paradigms',
    episodeNumber: 1,
    language: 'ru',
    title: 'Architecture Foundations & Quality Attributes (RU)',
    description: 'Русскоязычный подкаст с английской терминологией: Architecture pillars, styles, 10 Quality Attributes (NFRs), Stateless, Serverless, Microservices Scaling & Tech Debt.',
    folder: 'Season_1_RU_Architecture_Patterns_Paradigms',
    fileName: '01_Architecture_Foundations_and_Quality_Attributes_RU.mp3',
    transcriptFile: '01_Architecture_Foundations_and_Quality_Attributes_RU.md',
  },
  {
    id: 's1-ru-02',
    season: 1,
    seasonTitle: 'Season 1 (RU): Architecture, Patterns & Paradigms',
    episodeNumber: 2,
    language: 'ru',
    title: 'Design Patterns, SOLID, GRASP & Anti-Patterns (RU)',
    description: 'Русскоязычный подкаст: GoF patterns, SOLID, GRASP, UI patterns (MVC/Flux/Redux), Anti-Patterns и управление Technical Debt на уровне Team Lead.',
    folder: 'Season_1_RU_Architecture_Patterns_Paradigms',
    fileName: '02_Design_Patterns_SOLID_GRASP_and_AntiPatterns_RU.mp3',
    transcriptFile: '02_Design_Patterns_SOLID_GRASP_and_AntiPatterns_RU.md',
  },
  {
    id: 's1-ru-03',
    season: 1,
    seasonTitle: 'Season 1 (RU): Architecture, Patterns & Paradigms',
    episodeNumber: 3,
    language: 'ru',
    title: 'Programming Paradigms: FP, OOP & Reactive (RU)',
    description: 'Русскоязычный подкаст: Functional Programming, Purity, Immutability, Currying, Monads, OOP, IoC/DI, Reactive Streams и Actor Model.',
    folder: 'Season_1_RU_Architecture_Patterns_Paradigms',
    fileName: '03_Programming_Paradigms_FP_OOP_and_Reactive_RU.mp3',
    transcriptFile: '03_Programming_Paradigms_FP_OOP_and_Reactive_RU.md',
  },
  // Season 2 EN
  {
    id: 's2-en-04',
    season: 2,
    seasonTitle: 'Season 2: Modern Frontend, Frameworks & Performance',
    episodeNumber: 4,
    language: 'en',
    title: 'Frontend Architecture: SPA, SSR & Micro-Frontends',
    description: 'SPA vs. MPA, CSR vs. SSR & Hydration, Micro-Frontends (Module Federation), Monorepos, PWAs, 5 CSS Methodologies, TypeScript & WCAG Accessibility.',
    folder: 'Season_2_Frontend_Frameworks_Performance',
    fileName: '04_Frontend_Architecture_SPA_SSR_and_MicroFrontends.mp3',
    notesFile: 'Season_2_Show_Notes.md',
  },
  {
    id: 's2-en-05',
    season: 2,
    seasonTitle: 'Season 2: Modern Frontend, Frameworks & Performance',
    episodeNumber: 5,
    language: 'en',
    title: 'Framework Deep Dive: React, Angular & Node.js',
    description: 'React Fiber & Reconciliation, Angular AOT/Ivy/Signals/Zone.js/OnPush vs. React vs. Vue, ngUpgrade migration, and Node.js V8/libuv Event Loop.',
    folder: 'Season_2_Frontend_Frameworks_Performance',
    fileName: '05_Framework_Deep_Dive_React_Angular_and_NodeJS.mp3',
    notesFile: 'Season_2_Show_Notes.md',
  },
  {
    id: 's2-en-06',
    season: 2,
    seasonTitle: 'Season 2: Modern Frontend, Frameworks & Performance',
    episodeNumber: 6,
    language: 'en',
    title: 'Web Performance, Core Web Vitals & Rendering',
    description: 'Critical Rendering Path, Reflow vs. Repaint, Core Web Vitals (LCP, CLS, INP), RAIL Model, Profiling, Memory Leaks, Web Workers vs. Service Workers.',
    folder: 'Season_2_Frontend_Frameworks_Performance',
    fileName: '06_Web_Performance_Core_Web_Vitals_and_Rendering.mp3',
    notesFile: 'Season_2_Show_Notes.md',
  },
  // Season 2 RU
  {
    id: 's2-ru-04',
    season: 2,
    seasonTitle: 'Season 2 (RU): Modern Frontend, Frameworks & Performance',
    episodeNumber: 4,
    language: 'ru',
    title: 'Frontend Architecture: SPA, SSR & Micro-Frontends (RU)',
    description: 'Русскоязычный подкаст: SPA vs MPA, CSR/SSR Hydration, Micro-Frontends, Monorepos, PWA, CSS Methodologies, TypeScript и WCAG Accessibility.',
    folder: 'Season_2_RU_Frontend_Frameworks_Performance',
    fileName: '04_Frontend_Architecture_SPA_SSR_and_MicroFrontends_RU.mp3',
    transcriptFile: '04_Frontend_Architecture_SPA_SSR_and_MicroFrontends_RU.md',
  },
  {
    id: 's2-ru-05',
    season: 2,
    seasonTitle: 'Season 2 (RU): Modern Frontend, Frameworks & Performance',
    episodeNumber: 5,
    language: 'ru',
    title: 'Framework Deep Dive: React, Angular & Node.js (RU)',
    description: 'Русскоязычный подкаст: React Fiber, Angular Signals/DI/OnPush/Ivy, ngUpgrade, Node.js V8/libuv Event Loop и сравнение фреймворков.',
    folder: 'Season_2_RU_Frontend_Frameworks_Performance',
    fileName: '05_Framework_Deep_Dive_React_Angular_and_NodeJS_RU.mp3',
    transcriptFile: '05_Framework_Deep_Dive_React_Angular_and_NodeJS_RU.md',
  },
  {
    id: 's2-ru-06',
    season: 2,
    seasonTitle: 'Season 2 (RU): Modern Frontend, Frameworks & Performance',
    episodeNumber: 6,
    language: 'ru',
    title: 'Web Performance, Core Web Vitals & Rendering (RU)',
    description: 'Русскоязычный подкаст: Critical Rendering Path, Reflow/Repaint, Core Web Vitals (LCP/CLS/INP), RAIL, Profiling, Memory Leaks и Workers.',
    folder: 'Season_2_RU_Frontend_Frameworks_Performance',
    fileName: '06_Web_Performance_Core_Web_Vitals_and_Rendering_RU.mp3',
    transcriptFile: '06_Web_Performance_Core_Web_Vitals_and_Rendering_RU.md',
  },
  // Season 3 EN
  {
    id: 's3-en-07',
    season: 3,
    seasonTitle: 'Season 3: Networking, APIs, Security & Cloud',
    episodeNumber: 7,
    language: 'en',
    title: 'Network Protocols: OSI, TCP, UDP & HTTP Evolution',
    description: '7-Layer OSI Model, ARP, IPv4/IPv6, TCP vs. UDP, UNIX vs. TCP Sockets, HTTP/1.1 vs. HTTP/2 (HPACK, HOL blocking) vs. HTTP/3 over QUIC.',
    folder: 'Season_3_Networking_APIs_Security_Cloud',
    fileName: '07_Network_Protocols_OSI_TCP_UDP_and_HTTP_Evolution.mp3',
    notesFile: 'Season_3_Show_Notes.md',
  },
  {
    id: 's3-en-08',
    season: 3,
    seasonTitle: 'Season 3: Networking, APIs, Security & Cloud',
    episodeNumber: 8,
    language: 'en',
    title: 'API Styles: REST, GraphQL, gRPC & Real-Time',
    description: 'REST & Richardson Maturity Model, GraphQL & DataLoader, gRPC/Protobuf, SOAP, Webhooks, Polling vs. SSE vs. WebSockets, OpenAPI & Pact CDC.',
    folder: 'Season_3_Networking_APIs_Security_Cloud',
    fileName: '08_API_Styles_REST_GraphQL_gRPC_and_RealTime.mp3',
    notesFile: 'Season_3_Show_Notes.md',
  },
  {
    id: 's3-en-09',
    season: 3,
    seasonTitle: 'Season 3: Networking, APIs, Security & Cloud',
    episodeNumber: 9,
    language: 'en',
    title: 'Application Security: OWASP, Auth & Browser Defenses',
    description: 'SOP & CORS, OWASP Top 10, Cookies vs. JWT vs. OAuth 2.0 (PKCE) vs. SSO, XSS vs. CSRF, TLS/MITM, and Browser Security Headers (CSP, HSTS).',
    folder: 'Season_3_Networking_APIs_Security_Cloud',
    fileName: '09_Application_Security_OWASP_Auth_and_Browser_Defenses.mp3',
    notesFile: 'Season_3_Show_Notes.md',
  },
  {
    id: 's3-en-10',
    season: 3,
    seasonTitle: 'Season 3: Networking, APIs, Security & Cloud',
    episodeNumber: 10,
    language: 'en',
    title: 'Cloud Architecture, Serverless & Scaling',
    description: 'On-Prem vs. Cloud-Native, IaaS/PaaS/FaaS/SaaS, AWS/Azure/GCP, VPC/Subnets/NAT/SG vs. NACL, and the 4 Pillars of Cloud Observability.',
    folder: 'Season_3_Networking_APIs_Security_Cloud',
    fileName: '10_Cloud_Architecture_Serverless_and_Scaling.mp3',
    notesFile: 'Season_3_Show_Notes.md',
  },
  // Season 4 EN
  {
    id: 's4-en-11',
    season: 4,
    seasonTitle: 'Season 4: Quality Gates, Testing & CI/CD',
    episodeNumber: 11,
    language: 'en',
    title: 'Quality Gates, Testing Strategies & Tech Debt',
    description: 'Shift-left Quality Gates, Testing Pyramid vs. Cone vs. Trophy, all test types, F.I.R.S.T. principles, TDD vs. BDD, Code Smells & Refactoring.',
    folder: 'Season_4_Quality_Gates_Testing_CI_CD',
    fileName: '11_Quality_Gates_Testing_Strategies_and_Tech_Debt.mp3',
    notesFile: 'Season_4_Show_Notes.md',
  },
  {
    id: 's4-en-12',
    season: 4,
    seasonTitle: 'Season 4: Quality Gates, Testing & CI/CD',
    episodeNumber: 12,
    language: 'en',
    title: 'CI/CD Pipelines, Git Workflows & Release Strategies',
    description: 'CI vs. Delivery vs. Deployment, Branching Strategies, Git Merge vs. Rebase, and Blue/Green, Rolling, Canary & Expand-and-Contract DB migrations.',
    folder: 'Season_4_Quality_Gates_Testing_CI_CD',
    fileName: '12_CI_CD_Pipelines_Git_Workflows_and_Release_Strategies.mp3',
    notesFile: 'Season_4_Show_Notes.md',
  },
  // Season 5 EN
  {
    id: 's5-en-13',
    season: 5,
    seasonTitle: 'Season 5: Leadership, SDLC, Estimations & Customer',
    episodeNumber: 13,
    language: 'en',
    title: 'SDLC Methodologies, Project Kick-off & Governance',
    description: 'SDLC phases, Waterfall vs. Scrum vs. Kanban (Little’s Law, CFD, SLE), DoR vs. DoD, Project Charter, SOW, WBS & RACI Matrix.',
    folder: 'Season_5_Leadership_SDLC_Estimations_Customer',
    fileName: '13_SDLC_Methodologies_Project_Kickoff_and_Governance.mp3',
    notesFile: 'Season_5_Show_Notes.md',
  },
  {
    id: 's5-en-14',
    season: 5,
    seasonTitle: 'Season 5: Leadership, SDLC, Estimations & Customer',
    episodeNumber: 14,
    language: 'en',
    title: 'Software Estimations & Scope Management',
    description: 'Cone of Uncertainty, Story Points, Planning Poker, PERT Estimation, 7-step recovery when estimates fail, Critical Path & Change Control.',
    folder: 'Season_5_Leadership_SDLC_Estimations_Customer',
    fileName: '14_Software_Estimations_and_Scope_Management.mp3',
    notesFile: 'Season_5_Show_Notes.md',
  },
  {
    id: 's5-en-15',
    season: 5,
    seasonTitle: 'Season 5: Leadership, SDLC, Estimations & Customer',
    episodeNumber: 15,
    language: 'en',
    title: 'Team Leadership, Delegation, Motivation & Conflicts',
    description: 'Delegation boundaries, growing juniors, onboarding, intrinsic motivation, Time Management (Eisenhower/MoSCoW), conflict mediation & PIPs.',
    folder: 'Season_5_Leadership_SDLC_Estimations_Customer',
    fileName: '15_Team_Leadership_Delegation_Motivation_and_Conflicts.mp3',
    notesFile: 'Season_5_Show_Notes.md',
  },
  {
    id: 's5-en-16',
    season: 5,
    seasonTitle: 'Season 5: Leadership, SDLC, Estimations & Customer',
    episodeNumber: 16,
    language: 'en',
    title: 'Customer Relations, Negotiations, Risk & Pre-Sales',
    description: 'Handling unhappy customers, Win-Win negotiation (Interests vs. Positions), Risk Matrix (Avoid/Reduce/Transfer/Accept) & Lead role in Pre-Sales.',
    folder: 'Season_5_Leadership_SDLC_Estimations_Customer',
    fileName: '16_Customer_Relations_Negotiations_Risk_and_Presales.mp3',
    notesFile: 'Season_5_Show_Notes.md',
  },
];

function main() {
  const episodes = EPISODE_DEFS.map((ep) => {
    const mp3Path = path.join(PODCASTS_DIR, ep.folder, ep.fileName);
    const sizeBytes = fs.existsSync(mp3Path) ? fs.statSync(mp3Path).size : 0;
    // Approximate spoken MP3 duration (~16 KB/sec for 128kbps voice)
    const estimatedMinutes = sizeBytes > 0 ? Math.max(4, Math.round(sizeBytes / (16 * 1024 * 60))) : 12;

    let transcript = '';
    if (ep.transcriptFile) {
      const tPath = path.join(PODCASTS_DIR, ep.folder, ep.transcriptFile);
      if (fs.existsSync(tPath)) {
        transcript = fs.readFileSync(tPath, 'utf8').trim();
      }
    }

    return {
      id: ep.id,
      season: ep.season,
      seasonTitle: ep.seasonTitle,
      episodeNumber: ep.episodeNumber,
      language: ep.language,
      title: ep.title,
      description: ep.description,
      folder: ep.folder,
      fileName: ep.fileName,
      sizeMB: Number((sizeBytes / (1024 * 1024)).toFixed(1)),
      estimatedMinutes,
      hasTranscript: transcript.length > 0,
      transcript,
    };
  });

  const output = {
    generatedAt: new Date().toISOString(),
    totalEpisodes: episodes.length,
    englishCount: episodes.filter((e) => e.language === 'en').length,
    russianCount: episodes.filter((e) => e.language === 'ru').length,
    episodes,
  };

  fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
  fs.writeFileSync(OUT_FILE, JSON.stringify(output, null, 2), 'utf8');
  console.log(`Generated ${OUT_FILE}: ${output.totalEpisodes} episodes (${output.englishCount} EN, ${output.russianCount} RU)`);
}

main();
