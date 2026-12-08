import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const BANK_DIR = path.join(__dirname, 'quiz-bank');
const OUT_FILE = path.resolve(__dirname, '..', 'backend', 'src', 'data', 'quiz.generated.json');

const EXPECTED_FILES = [
  '01-architecture-system-design.json',
  '02-design-patterns-paradigms.json',
  '03-frontend-architecture.json',
  '04-web-performance.json',
  '05-backend-networking-apis.json',
  '06-security.json',
  '07-cloud-devops-cicd.json',
  '08-quality-gates-testing.json',
  '09-leadership-sdlc.json',
  '10-ai-augmented-lead.json',
];

function main() {
  const all = [];
  const seenIds = new Set();
  const counts = { plain: 0, medium: 0, hard: 0 };
  const byDeck = {};

  for (const file of EXPECTED_FILES) {
    const fullPath = path.join(BANK_DIR, file);
    if (!fs.existsSync(fullPath)) {
      throw new Error(`Missing quiz bank file: ${fullPath}`);
    }
    const items = JSON.parse(fs.readFileSync(fullPath, 'utf8'));
    if (!Array.isArray(items)) {
      throw new Error(`Expected array in ${file}`);
    }

    const fileCounts = { plain: 0, medium: 0, hard: 0 };
    for (const q of items) {
      if (!q.id || seenIds.has(q.id)) {
        throw new Error(`Duplicate or missing id "${q.id}" in ${file}`);
      }
      if (!['plain', 'medium', 'hard'].includes(q.difficulty)) {
        throw new Error(`Invalid difficulty "${q.difficulty}" on ${q.id} in ${file}`);
      }
      if (!Array.isArray(q.options) || q.options.length !== 4) {
        throw new Error(`Question ${q.id} must have exactly 4 options`);
      }
      if (typeof q.correctIndex !== 'number' || q.correctIndex < 0 || q.correctIndex > 3) {
        throw new Error(`Invalid correctIndex on ${q.id}`);
      }
      seenIds.add(q.id);
      counts[q.difficulty] += 1;
      fileCounts[q.difficulty] += 1;
      byDeck[q.deckId] = (byDeck[q.deckId] || 0) + 1;
      all.push({
        id: String(q.id),
        deckId: String(q.deckId),
        deckTitle: String(q.deckTitle),
        difficulty: q.difficulty,
        question: String(q.question).trim(),
        options: q.options.map((o) => String(o).trim()),
        correctIndex: q.correctIndex,
        explanation: String(q.explanation || '').trim(),
      });
    }
    console.log(`  ${file}: ${items.length} q (plain=${fileCounts.plain}, medium=${fileCounts.medium}, hard=${fileCounts.hard})`);
  }

  const output = {
    generatedAt: new Date().toISOString(),
    totalQuestions: all.length,
    counts,
    byDeck,
    questions: all,
  };

  fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
  fs.writeFileSync(OUT_FILE, JSON.stringify(output, null, 2), 'utf8');

  console.log(`\nMerged ${OUT_FILE}`);
  console.log(`TOTAL: ${all.length} (plain=${counts.plain}, medium=${counts.medium}, hard=${counts.hard})`);
}

main();
