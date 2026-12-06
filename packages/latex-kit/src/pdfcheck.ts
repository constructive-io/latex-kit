import { spawnSync } from 'child_process';

/**
 * Checks on a built PDF's text, through poppler's `pdftotext` when it is on
 * PATH. Without it the checks are skipped: they are a safety net, not a
 * requirement for building.
 */

/** The text of each page, or null when pdftotext is not installed or fails. */
export function pdfPages(pdf: string): string[] | null {
  const r = spawnSync('pdftotext', ['-layout', '-enc', 'UTF-8', pdf, '-'], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  if (r.error || r.status !== 0) return null;
  const pages = r.stdout.split('\f');
  if (pages.length > 1 && pages[pages.length - 1].trim() === '') pages.pop();
  return pages;
}

export interface PdfFinding {
  /** From 1. */
  page: number;
  /** The text that was found, trimmed to a short excerpt. */
  text: string;
}

// LaTeX that reached the page as text: a backslash command, or a common
// command whose backslash was lost (rule{35mm}{0.4pt}, textbf{…})
const LEAK = new RegExp(
  [
    String.raw`\\[A-Za-z]{2,}(?:\{|\b)`,
    String.raw`(?<![A-Za-z])(?:rule|textbf|textit|texttt|emph|hspace|vspace|underline|makebox|framebox|raisebox|includegraphics|newline|blank|esign|formfield|lkblank|lkmissing)\{`,
  ].join('|'),
  'g'
);

/** LaTeX command text printed on the page, e.g. `rule{35mm}{0.4pt}` from an escaped default. */
export function findLeakedLatex(pages: string[]): PdfFinding[] {
  const out: PdfFinding[] = [];
  pages.forEach((text, i) => {
    for (const m of text.matchAll(LEAK)) {
      const at = m.index ?? 0;
      const line = text.slice(text.lastIndexOf('\n', at) + 1, (text.indexOf('\n', at) + 1 || text.length + 1) - 1).trim();
      out.push({ page: i + 1, text: line.length > 80 ? `${line.slice(0, 77)}…` : line });
    }
  });
  return out;
}

/** An e-sign text tag as Dropbox Sign reads it: [sig|req|signer1], [text|noreq|signer2|Title|t1]. */
export const ESIGN_TAG = /\[(sig|initial|date|text|check|radio|text-merge|checkbox-merge)\|(req|noreq)\|signer(\d+)(?:\|[^|\]\n]*){0,2} *\]/g;

/** The e-sign tags on each page. */
export function findEsignTags(pages: string[]): { page: number; type: string; required: boolean; signer: number }[] {
  const out: { page: number; type: string; required: boolean; signer: number }[] = [];
  pages.forEach((text, i) => {
    for (const m of text.matchAll(ESIGN_TAG)) out.push({ page: i + 1, type: m[1], required: m[2] === 'req', signer: Number(m[3]) });
  });
  return out;
}

const SIGNATURE_LINE = /(?:^|\s)(?:By|Signature|Signed)\s*:/im;

/**
 * Pages that look like they hold a signature block ("By:", "Signature:")
 * but carry no e-sign signature tag: a signing service would put no field
 * there unless someone drags one in by hand.
 */
export function untaggedSignaturePages(pages: string[]): number[] {
  const tagged = new Set(findEsignTags(pages).filter((t) => t.type === 'sig').map((t) => t.page));
  const out: number[] = [];
  pages.forEach((text, i) => {
    if (SIGNATURE_LINE.test(text) && !tagged.has(i + 1)) out.push(i + 1);
  });
  return out;
}
