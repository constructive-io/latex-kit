import { CompiledTemplate, compileTemplate, defaultEsign, Diagnostic, EvaluateOptions, evaluateTemplate, LATEX_KIT_STY, parseFieldSpec, wrapDocument } from '../src';

const render = (src: string, opts: Partial<EvaluateOptions> & { data?: unknown } = {}) => {
  const t: CompiledTemplate = compileTemplate(src, 't.tex');
  return evaluateTemplate(t, { variant: 'final', data: {}, ...opts });
};
const bySeverity = (r: { diagnostics: Diagnostic[] }, s: Diagnostic['severity']) => r.diagnostics.filter((d) => d.severity === s);

describe('defaults that carry LaTeX (regression: rule{35mm}{0.4pt} printed as text)', () => {
  it('keeps backslashes in quoted filter arguments, except \\" and \\\\', () => {
    expect(parseFieldSpec('p.termsDate|default:"\\rule{35mm}{0.4pt}"').filters).toEqual([{ name: 'default', arg: '\\rule{35mm}{0.4pt}' }]);
    expect(parseFieldSpec('x|default:"say \\"hi\\""').filters[0].arg).toBe('say "hi"');
    expect(parseFieldSpec('x|default:"a\\\\b"').filters[0].arg).toBe('a\\b');
  });

  it('inserts a default with a LaTeX command as LaTeX, not as escaped text', () => {
    const r = render('Start: \\field{p.termsDate|default:"\\rule{35mm}{0.4pt}"}.');
    expect(r.tex).toBe('Start: \\rule{35mm}{0.4pt}.');
    expect(r.tex).not.toContain('rule\\{');
    expect(r.diagnostics).toHaveLength(0);
  });

  it('runs no text filters on such a default', () => {
    expect(render('\\field{d|date:long|default:"\\rule{1cm}{0.4pt}"|upper}').tex).toBe('\\rule{1cm}{0.4pt}');
  });

  it('still escapes plain-text defaults and real values', () => {
    expect(render('\\field{x|default:"R&D #1"}').tex).toBe('R\\&D \\#1');
    expect(render('\\field{x|default:"\\rule{1cm}{1pt}"}', { data: { x: 'A&B' } }).tex).toBe('A\\&B');
  });
});

describe('|blank', () => {
  it('prints a line to write on when the value is missing', () => {
    expect(render('\\field{d|blank:35mm}').tex).toBe('\\blank{35mm}');
    expect(render('\\field{d|blank}').tex).toBe('\\blank{\\lkblankwidth}');
    expect(render('\\field{d|date:long|blank:0.5\\linewidth}').tex).toBe('\\blank{0.5\\linewidth}');
  });
  it('prints the value when there is one', () => {
    expect(render('\\field{d|date:long|blank:35mm}', { data: { d: '2026-12-05' } }).tex).toBe('December 5, 2026');
  });
  it('rejects a width that is not a length', () => {
    expect(bySeverity(render('\\field{d|blank:wide}'), 'error')[0].message).toMatch(/expected a width/);
  });
  it('is not a missing value, even in strict builds', () => {
    const r = render('\\field{d|blank:2cm}');
    expect(r.fields).toEqual([expect.objectContaining({ path: 'd', missing: false })]);
  });
});

describe('values that look like LaTeX', () => {
  it('warns, because they print as text', () => {
    const r = render('\\field{x}', { data: { x: '\\rule{35mm}{0.4pt}' } });
    expect(r.tex).toBe('\\textbackslash{}rule\\{35mm\\}\\{0.4pt\\}');
    expect(bySeverity(r, 'warning')[0].message).toMatch(/has LaTeX in it \(\\rule/);
  });
  it('does not warn about ordinary text with a backslash', () => {
    expect(render('\\field{x}', { data: { x: 'C:\\Users\\avery' } }).diagnostics).toHaveLength(0);
  });
});

describe('e-sign tags in latex-kit.sty', () => {
  it('defines \\esign, \\esignsigner, \\blank and the provider hook', () => {
    for (const m of ['\\newcommand\\esign[3][]', '\\newcommand\\esignsigner[2]', '\\providecommand\\blank[1]', '\\providecommand\\lkesigntag[5]']) {
      expect(LATEX_KIT_STY).toContain(m);
    }
  });
  it('marks every spot through one place, so \\formfield and \\signature get tags too', () => {
    expect(LATEX_KIT_STY).toContain('\\newcommand\\lkf@mark{\\lkf@record\\lk@esign@emit}');
  });
  it('puts tags in finals only, by default', () => {
    expect(defaultEsign('draft')).toBe('off');
    expect(defaultEsign('final')).toBe('hidden');
    expect(defaultEsign('blank')).toBe('off');
    expect(defaultEsign('signed')).toBe('off');
    expect(LATEX_KIT_STY).toContain('\\DeclareOption{draft}{\\lk@drafttrue\\lk@esignfalse}');
    expect(LATEX_KIT_STY).toContain('\\DeclareOption{blank}{\\lk@esignfalse}');
    expect(LATEX_KIT_STY).toContain('\\DeclareOption{signed}{\\lk@esignfalse}');
  });
});

describe('wrapDocument esign', () => {
  const doc = '\\documentclass{article}\\begin{document}x\\end{document}';
  it('says nothing for the variant default, so existing builds are unchanged', () => {
    expect(wrapDocument(doc, { variant: 'final' })).toContain('{rendered,final}{latex-kit}');
    expect(wrapDocument(doc, { variant: 'final', esign: 'hidden' })).toContain('{rendered,final}{latex-kit}');
    expect(wrapDocument(doc, { variant: 'blank', esign: 'off' })).toContain('{rendered,blank}{latex-kit}');
  });
  it('passes visible, off, or on where the variant has none', () => {
    expect(wrapDocument(doc, { variant: 'final', esign: 'visible' })).toContain('{rendered,final,esignvisible}{latex-kit}');
    expect(wrapDocument(doc, { variant: 'final', esign: 'off' })).toContain('{rendered,final,noesign}{latex-kit}');
    expect(wrapDocument(doc, { variant: 'draft', esign: 'hidden' })).toContain('{rendered,draft,esign}{latex-kit}');
    expect(wrapDocument(doc, { variant: 'draft', esign: 'off' })).toContain('{rendered,draft}{latex-kit}');
    expect(wrapDocument(doc, { variant: 'signed', esign: 'hidden' })).toContain('{rendered,signed,esign}{latex-kit}');
  });
});
