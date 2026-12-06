import { escapeLatex } from '@latex-kit/escape';

import { Variant } from './evaluate';

export type BlankStyle = 'labelled' | 'lines' | 'names';
export const BLANK_STYLES: BlankStyle[] = ['labelled', 'lines', 'names'];

/**
 * E-sign text tags (`[sig|req|signer1]`) on every marked spot: `hidden`
 * (white, for a signing service to read), `visible` (blue boxes, to check
 * where they land) or `off` (print copies).
 */
export type EsignMode = 'hidden' | 'visible' | 'off';
export const ESIGN_MODES: EsignMode[] = ['hidden', 'visible', 'off'];

/**
 * Finals carry hidden tags: they are the copies sent for signature. Drafts
 * (white tags would show through the watermark), blank forms and signed
 * copies have none.
 */
export function defaultEsign(variant: Variant): EsignMode {
  return variant === 'final' ? 'hidden' : 'off';
}

export interface WrapOptions {
  variant: Variant;
  /** Short text printed on draft pages, e.g. date and git commit. */
  stamp?: string;
  /** How blanks print: a small labelled line (default), an empty line, or the field's name in brackets. */
  blanks?: BlankStyle;
  /** Draft builds: print a missing value as a red marker (default) or as a blank. */
  missing?: 'marker' | 'blank';
  /** Draft builds: the DRAFT watermark and corner stamp. Default true. */
  watermark?: boolean;
  /** E-sign text tags. Default: {@link defaultEsign} for the variant. */
  esign?: EsignMode;
}

const USES_PACKAGE = /\\(?:usepackage|RequirePackage)\s*(?:\[[^\]]*\])?\s*\{[^}]*\blatex-kit\b[^}]*\}/;

/**
 * Make a filled template ready for TeX: tell `latex-kit.sty` it is rendering
 * a document (not previewing a template) and which variant, and load the
 * package if the template did not.
 *
 * The settings go at the very start of line 1, so line numbers in TeX's
 * errors still match the generated file line for line.
 */
export function wrapDocument(tex: string, options: WrapOptions): string {
  const stamp = options.stamp ? escapeLatex(options.stamp) : '';
  const blanks = options.blanks === 'lines' ? ',blanklines' : options.blanks === 'names' ? ',blanknames' : '';
  const missing = options.missing === 'blank' ? ',missingblank' : '';
  const watermark = options.watermark === false ? ',nowatermark' : '';
  // latex-kit.sty already knows each variant's default; say only what differs
  const mode = options.esign ?? defaultEsign(options.variant);
  const esign = mode === defaultEsign(options.variant) ? '' : mode === 'visible' ? ',esignvisible' : mode === 'off' ? ',noesign' : ',esign';
  const prefix = `\\PassOptionsToPackage{rendered,${options.variant}${blanks}${missing}${watermark}${esign}}{latex-kit}\\def\\lkstamp{${stamp}}`;
  let body = tex;
  if (!USES_PACKAGE.test(body)) {
    const at = body.indexOf('\\begin{document}');
    if (at === -1) throw new Error('the template has no \\begin{document}');
    body = `${body.slice(0, at)}\\usepackage{latex-kit}${body.slice(at)}`;
  }
  return prefix + body;
}
