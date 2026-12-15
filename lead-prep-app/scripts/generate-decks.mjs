import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const APP_ROOT = path.resolve(__dirname, '..');
const SOURCE_DIR = path.resolve(APP_ROOT, '..', 'lead-prep-path');
const BACKEND_OUT = path.join(APP_ROOT, 'backend', 'src', 'data', 'decks.generated.json');

const DECK_META = [
  {
    file: '01-Architecture-and-System-Design.md',
    id: '01-architecture-system-design',
    order: 1,
    title: 'Architecture & System Design',
    category: 'System Architecture',
    accent: '#0EA5E9',
    description: 'Software architecture, architectural styles, 10 NFR quality attributes, stateless backends, serverless, microservices scaling, technology choice, and tech debt.',
  },
  {
    file: '02-Design-Patterns-Principles-and-Paradigms.md',
    id: '02-design-patterns-paradigms',
    order: 2,
    title: 'Design Patterns, Principles & Paradigms',
    category: 'Software Design',
    accent: '#6366F1',
    description: 'SOLID, KISS/DRY, Coupling & Cohesion, GRASP, all 23 GoF patterns, MVC/Flux/Redux, 14 anti-patterns, and programming paradigms.',
  },
  {
    file: '03-Frontend-Architecture-and-Frameworks.md',
    id: '03-frontend-architecture',
    order: 3,
    title: 'Frontend Architecture & Frameworks',
    category: 'Frontend Engineering',
    accent: '#EC4899',
    description: 'Angular vs React vs Vue, Angular Signals/DI/RxJS/NgRx/Ivy, React Fiber, SPA/MPA, SSR/CSR, Micro-Frontends, Monorepos, PWA, TypeScript, and WCAG.',
  },
  {
    file: '04-Web-Performance-Optimization.md',
    id: '04-web-performance',
    order: 4,
    title: 'Web Performance Optimization',
    category: 'Frontend Engineering',
    accent: '#F59E0B',
    description: 'Critical Rendering Path, Reflow vs Repaint, Core Web Vitals (LCP, CLS, INP), RAIL model, bundle optimization, profiling, memory leaks, and Workers.',
  },
  {
    file: '05-Backend-Networking-and-APIs.md',
    id: '05-backend-networking-apis',
    order: 5,
    title: 'Backend, Networking & APIs',
    category: 'Backend & Protocols',
    accent: '#10B981',
    description: 'Node.js internals (V8, libuv, Event Loop, Streams), NestJS lifecycle, OSI/TCP/UDP, HTTP/1.1–3, REST, GraphQL, gRPC, WebSockets/SSE, and CDC.',
  },
  {
    file: '06-Security-Frontend-and-Backend.md',
    id: '06-security',
    order: 6,
    title: 'Security (Frontend & Backend)',
    category: 'AppSec',
    accent: '#EF4444',
    description: 'Trust boundaries, SOP/CORS, OWASP Top 10, Cookies/JWT/OAuth2/SSO, XSS/CSRF/MITM/Clickjacking, and browser security headers (CSP, HSTS).',
  },
  {
    file: '07-Cloud-DevOps-CICD-and-VCS.md',
    id: '07-cloud-devops-cicd',
    order: 7,
    title: 'Cloud, DevOps, CI/CD & VCS',
    category: 'Cloud & Delivery',
    accent: '#0284C7',
    description: 'Cloud-native vs traditional, IaaS/PaaS/SaaS/FaaS, AWS/Azure/GCP core services, observability, CI/CD pipelines, Blue/Green/Canary releases, and Git.',
  },
  {
    file: '08-Quality-Gates-Testing-and-Refactoring.md',
    id: '08-quality-gates-testing',
    order: 8,
    title: 'Quality Gates, Testing & Refactoring',
    category: 'Engineering Excellence',
    accent: '#8B5CF6',
    description: 'Code quality gates, TDD vs BDD, Testing Pyramid/Trophy, test types, F.I.R.S.T. principles, code smells, linters, and legacy refactoring.',
  },
  {
    file: '09-Leadership-SDLC-Estimations-and-Stakeholders.md',
    id: '09-leadership-sdlc',
    order: 9,
    title: 'Leadership, SDLC & Estimations',
    category: 'Engineering Leadership',
    accent: '#14B8A6',
    description: 'SDLC, Waterfall/Scrum/Kanban (Little’s Law, CFD, SLE), DoR/DoD, SOW/WBS/RACI, estimations (PERT, Planning Poker), delegation, conflicts, and risks.',
  },
  {
    file: '10-AI-Augmented-Engineering-Lead.md',
    id: '10-ai-augmented-lead',
    order: 10,
    title: 'AI-Augmented Engineering Lead',
    category: 'AI Engineering',
    accent: '#D946EF',
    description: 'LLMs, prompt & context engineering, Rules vs Skills, spec-driven AI dev, reviewing AI code, RAG, MCP, agent architectures, HITL, OWASP LLM Top 10, and Evals.',
  },
  {
    file: '11-Databases-SQL-and-NoSQL.md',
    id: '11-databases-sql-nosql',
    order: 11,
    title: 'Databases: SQL & NoSQL',
    category: 'Data Architecture',
    accent: '#059669',
    description: 'SQL vs NoSQL & polyglot persistence, ACID & isolation levels, B-Tree/GIN indexing & EXPLAIN ANALYZE, normalization & zero-downtime migrations, NoSQL models, CAP/PACELC, scaling, and N+1/caching.',
  },
  {
    file: '12-JavaScript-and-TypeScript-Deep-Dive.md',
    id: '12-javascript-typescript',
    order: 12,
    title: 'JavaScript & TypeScript Deep Dive',
    category: 'Core Language',
    accent: '#2563EB',
    description: 'Execution context, hoisting/TDZ, closures & memory leaks, Event Loop (Micro/Macrotasks), Promise combinators, this/prototypes, Map/Set/WeakMap, TS narrowing/generics/satisfies, and runtime validation.',
  },
];

function slugify(text) {
  return text
    .toLowerCase()
    .replace(/`([^`]+)`/g, '$1')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

function cleanTitle(raw) {
  return raw
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\*\*/g, '')
    .trim();
}

function splitByH3(md) {
  const lines = md.replace(/\r\n/g, '\n').split('\n');
  const sections = [];
  let inCode = false;
  let current = null;

  for (const line of lines) {
    if (line.trimStart().startsWith('```')) {
      inCode = !inCode;
    }
    if (!inCode && line.startsWith('### ') && !line.startsWith('#### ')) {
      if (current) {
        current.body = current.lines.join('\n').replace(/\n---\s*$/, '').trim();
        sections.push(current);
      }
      const rawTitle = line.slice(4).trim();
      current = {
        rawTitle,
        title: cleanTitle(rawTitle),
        lines: [],
      };
    } else if (current) {
      current.lines.push(line);
    }
  }
  if (current) {
    current.body = current.lines.join('\n').replace(/\n---\s*$/, '').trim();
    sections.push(current);
  }
  return sections;
}

function parseGlossary(body) {
  const items = [];
  const lines = body.split('\n');
  for (const line of lines) {
    const match = /^\s*-\s+\*\*(.+?)\*\*:?\s*(.+)$/.exec(line.trim());
    if (match) {
      items.push({
        term: match[1].replace(/:$/, '').trim(),
        definition: match[2].trim(),
      });
    }
  }
  return items;
}

function parseCardBody(body) {
  const normalized = body.trim();
  const markerRegex = /\*\*(What is it\?|Why do we use it\?|Interview answer)\*\*/g;
  const matches = [];
  let m;
  while ((m = markerRegex.exec(normalized)) !== null) {
    matches.push({ label: m[1], index: m.index, end: m.index + m[0].length });
  }

  let whatIsIt = '';
  let whyWeUseIt = '';
  let practiceMarkdown = '';
  let interviewAnswer = '';

  if (matches.length === 0) {
    return {
      whatIsIt: normalized,
      whyWeUseIt: '',
      practiceMarkdown: '',
      interviewAnswer: '',
    };
  }

  for (let i = 0; i < matches.length; i++) {
    const cur = matches[i];
    const nextStart = i + 1 < matches.length ? matches[i + 1].index : normalized.length;
    const chunk = normalized.slice(cur.end, nextStart).trim();

    if (cur.label === 'What is it?') {
      whatIsIt = chunk;
    } else if (cur.label === 'Why do we use it?') {
      // Split off any practice block (#### heading, **How it looks...**, code fence, or table)
      const practiceSplit = chunk.search(/\n(?:\*\*How it looks|####\s+|```|\|)/);
      if (practiceSplit !== -1) {
        whyWeUseIt = chunk.slice(0, practiceSplit).trim();
        practiceMarkdown = chunk.slice(practiceSplit).trim();
      } else {
        whyWeUseIt = chunk;
      }
    } else if (cur.label === 'Interview answer') {
      interviewAnswer = chunk.replace(/^["“]|["”]$/g, '').trim();
    }
  }

  return {
    whatIsIt,
    whyWeUseIt,
    practiceMarkdown,
    interviewAnswer,
  };
}

function main() {
  const decks = [];
  const allGlossary = [];

  for (const meta of DECK_META) {
    const filePath = path.join(SOURCE_DIR, meta.file);
    if (!fs.existsSync(filePath)) {
      throw new Error(`Missing source markdown file: ${filePath}`);
    }

    const md = fs.readFileSync(filePath, 'utf8');
    const sections = splitByH3(md);

    const cards = [];
    const glossary = [];

    for (const sec of sections) {
      if (sec.title.toLowerCase().includes('glossary')) {
        const parsedGlossary = parseGlossary(sec.body);
        glossary.push(...parsedGlossary);
        for (const item of parsedGlossary) {
          allGlossary.push({
            ...item,
            deckId: meta.id,
            deckTitle: meta.title,
            category: meta.category,
          });
        }
        continue;
      }

      const parsed = parseCardBody(sec.body);
      const cardIndex = cards.length + 1;
      cards.push({
        id: `${meta.id}__${slugify(sec.title)}`,
        deckId: meta.id,
        order: cardIndex,
        question: sec.title,
        whatIsIt: parsed.whatIsIt,
        whyWeUseIt: parsed.whyWeUseIt,
        practiceMarkdown: parsed.practiceMarkdown,
        interviewAnswer: parsed.interviewAnswer,
        rawMarkdown: sec.body,
      });
    }

    decks.push({
      id: meta.id,
      order: meta.order,
      title: meta.title,
      category: meta.category,
      accent: meta.accent,
      description: meta.description,
      cardCount: cards.length,
      glossaryCount: glossary.length,
      glossary,
      cards,
    });
  }

  const output = {
    generatedAt: new Date().toISOString(),
    classTitle: 'EPAM Lead Software Engineer (L4)',
    classSubtitle: 'Adaptive Flashcards · What is it? · Why do we use it? · Interview Answer',
    totalDecks: decks.length,
    totalCards: decks.reduce((sum, d) => sum + d.cardCount, 0),
    totalGlossaryTerms: allGlossary.length,
    decks,
    glossary: allGlossary,
  };

  fs.mkdirSync(path.dirname(BACKEND_OUT), { recursive: true });
  fs.writeFileSync(BACKEND_OUT, JSON.stringify(output, null, 2), 'utf8');

  console.log(`Generated ${BACKEND_OUT}`);
  console.log(`Decks: ${output.totalDecks}, Flashcards: ${output.totalCards}, Glossary terms: ${output.totalGlossaryTerms}`);
}

main();
