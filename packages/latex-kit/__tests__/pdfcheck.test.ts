import { findEsignTags, findLeakedLatex, untaggedSignaturePages } from '../src/pdfcheck';

describe('pdf text checks', () => {
  it('finds LaTeX that printed as text, with or without its backslash', () => {
    const pages = ['Start date rule{35mm}{0.4pt}\nfine text', 'Signed by \\textbf{Avery}', 'nothing here, a [bracket] and C: drive'];
    expect(findLeakedLatex(pages)).toEqual([
      { page: 1, text: 'Start date rule{35mm}{0.4pt}' },
      { page: 2, text: 'Signed by \\textbf{Avery}' },
    ]);
  });

  it('does not flag words that only end like a command', () => {
    expect(findLeakedLatex(['the schedule{1} and overrule them'])).toEqual([]);
  });

  it('reads Dropbox Sign text tags, labels and ids included', () => {
    expect(findEsignTags(['By: [sig|req|signer1]  Title: [text|noreq|signer2|Title|t_1]', '[initial|req|signer1           ]'])).toEqual([
      { page: 1, type: 'sig', required: true, signer: 1 },
      { page: 1, type: 'text', required: false, signer: 2 },
      { page: 2, type: 'initial', required: true, signer: 1 },
    ]);
  });

  it('flags signature pages that have no signature tag', () => {
    const pages = ['Terms', 'By: ________\nName: Avery', 'By: [sig|req|signer1]', 'Initials: [initial|req|signer1]'];
    expect(untaggedSignaturePages(pages)).toEqual([2]);
  });
});
