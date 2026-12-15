function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderInline(raw: string): string {
  const escaped = escapeHtml(raw);
  return escaped
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>');
}

/**
 * Formats a list item; if it matches a definition pattern (`**Term**: Description` or
 * `**Term** (context): Description`), renders a mobile-first scannable definition item.
 */
function renderListItem(rawItem: string): string {
  const defMatch = /^\*\*([^*]+)\*\*(\s*\([^)]+\))?\s*(?::|—|–)\s+(.+)$/.exec(rawItem.trim());
  if (defMatch) {
    const term = defMatch[1].trim() + (defMatch[2] ? defMatch[2] : '');
    const desc = defMatch[3].trim();
    return `<li class="md-def-item"><span class="md-def-term">${renderInline(term)}</span><span class="md-def-desc">${renderInline(desc)}</span></li>`;
  }
  return `<li>${renderInline(rawItem.trim())}</li>`;
}

/**
 * Splits a single paragraph that contains an inline numbered enumeration
 * (e.g. "Intro: 1. First... 2. Second... 3. Third...") into an intro <p> + <ol>.
 */
function renderParagraphOrInlineList(text: string): string {
  const inlineNumMatch = /^(.+?:\s+)?1\.\s+(.+)$/.exec(text);
  if (inlineNumMatch && /\s2\.\s+/.test(text)) {
    const intro = inlineNumMatch[1] ? inlineNumMatch[1].trim() : '';
    const rest = text.slice(intro.length).trim();
    const parts = rest
      .split(/(?:^|\s)\d+\.\s+/)
      .map((p) => p.trim())
      .filter(Boolean);

    if (parts.length >= 2) {
      const introHtml = intro ? `<p>${renderInline(intro)}</p>` : '';
      const olHtml = `<ol class="md-ol">${parts.map((p) => renderListItem(p)).join('')}</ol>`;
      return `${introHtml}\n${olHtml}`;
    }
  }
  return `<p>${renderInline(text)}</p>`;
}

/**
 * Lightweight, XSS-safe, mobile-first markdown renderer tailored for lead-prep-path
 * (paragraphs, bullet lists, numbered lists, definition items, fenced code blocks,
 * responsive stacked-card tables, h4 headings, inline code/bold).
 */
export function renderFlashcardMarkdown(md: string): string {
  if (!md || !md.trim()) return '';

  const lines = md.replace(/\r\n/g, '\n').split('\n');
  const html: string[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed || trimmed === '---') {
      i++;
      continue;
    }

    // Fenced code block
    if (trimmed.startsWith('```')) {
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      i++; // skip closing fence
      html.push(`<pre><code>${escapeHtml(codeLines.join('\n'))}</code></pre>`);
      continue;
    }

    // Markdown table (mobile-first stacked cards via data-label -> desktop table)
    if (trimmed.startsWith('|') && i + 1 < lines.length && /^\s*\|?[\s:-]+\|/.test(lines[i + 1])) {
      const parseRow = (row: string) =>
        row
          .trim()
          .replace(/^\|/, '')
          .replace(/\|$/, '')
          .split('|')
          .map((cell) => cell.trim());

      const stripMarkdown = (raw: string) =>
        raw
          .replace(/`([^`]+)`/g, '$1')
          .replace(/\*\*([^*]+)\*\*/g, '$1')
          .replace(/\*([^*]+)\*/g, '$1')
          .trim();

      const headers = parseRow(line);
      const plainHeaders = headers.map((h) => escapeHtml(stripMarkdown(h)));
      i += 2; // skip header + separator
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        rows.push(parseRow(lines[i]));
        i++;
      }

      const thead = `<thead><tr>${headers.map((h) => `<th>${renderInline(h)}</th>`).join('')}</tr></thead>`;
      const tbody = `<tbody>${rows
        .map(
          (r) =>
            `<tr>${r
              .map(
                (c, idx) =>
                  `<td data-label="${plainHeaders[idx] || ''}">${renderInline(c)}</td>`,
              )
              .join('')}</tr>`,
        )
        .join('')}</tbody>`;
      html.push(`<div class="table-wrap"><table class="responsive-table">${thead}${tbody}</table></div>`);
      continue;
    }

    // Sub-heading
    if (trimmed.startsWith('#### ')) {
      html.push(`<h4>${renderInline(trimmed.slice(5))}</h4>`);
      i++;
      continue;
    }

    // Unordered list (- or *)
    if (/^[-*]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        items.push(renderListItem(lines[i].trim().replace(/^[-*]\s+/, '')));
        i++;
      }
      html.push(`<ul class="md-ul">${items.join('')}</ul>`);
      continue;
    }

    // Ordered numbered list (1. 2. 3.)
    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(renderListItem(lines[i].trim().replace(/^\d+\.\s+/, '')));
        i++;
      }
      html.push(`<ol class="md-ol">${items.join('')}</ol>`);
      continue;
    }

    // Paragraph (collect contiguous plain lines, stopping at any block start)
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      lines[i].trim() !== '---' &&
      !lines[i].trim().startsWith('```') &&
      !lines[i].trim().startsWith('#### ') &&
      !lines[i].trim().startsWith('|') &&
      !/^[-*]\s+/.test(lines[i].trim()) &&
      !/^\d+\.\s+/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i].trim());
      i++;
    }
    html.push(renderParagraphOrInlineList(paraLines.join(' ')));
  }

  return html.join('\n');
}
