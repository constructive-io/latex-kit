# E-signing with text tags

latex-kit can put the fields a signing service needs straight into the PDF,
so nobody drags boxes around by hand. Every spot someone fills in carries a
hidden **text tag** in [Dropbox Sign's syntax][tags]:

```text
[sig|req|signer1]   [date|req|signer1]   [initial|req|signer2]
[text|req|signer1|Title]   [check|noreq|signer1]
```

The service reads each tag and puts that field exactly where the tag is,
as wide as the tag. latex-kit draws the tag in white, scaled and padded to
the spot's box and sitting on its line, and it takes no room, so the page
looks the same with or without it.

The worked example is
[`workspace/templates/services-agreement`](../workspace/templates/services-agreement/template.tex):
a two-party signature page with Signature, printed Name, Title and Date for
each side, plus a Legal representative field and a company-chop box with a
checkbox on the entity side, and initials on Schedule 1.

## Where tags come from

| In the template | Tags |
|---|---|
| `\signature{party}` | its signature and date lines, for that party |
| `\formfield[type=signature\|date\|initials\|text\|check,who=party]{…}` | that spot |
| `\esign[keys]{type}{who}` | one tag where it stands, for hand-written blocks |

```latex
By:~\esign[width=0.78\linewidth,height=22pt]{sig}{contractor}\rule{0.78\linewidth}{0.4pt}
Title:~\esign[width=0.6\linewidth]{text}{contractor}\blank{0.6\linewidth}
Date:~\esign[width=0.5\linewidth]{date}{contractor}\blank{0.5\linewidth}
Initials:~\esign[width=3.5cm]{initial}{company}\blank{3.5cm}
Company chop affixed:~\esign{check}{contractor}
```

`\esign` types: `sig` (or `signature`), `initial` (`initials`), `date`,
`text`, `check`. Keys: `width=`, `height=`, `raise=`, `required` or
`optional` (checkboxes default to optional), `label={…}` and `id=…`. Every
tag is also written to `<document>.form.json`, like any other marked spot.

Put `\esign` right before the line it belongs to: the tag's bottom-left
corner is where `\esign` stands (moved up by `raise`). Keep tags off printed
text, so the service reads each one cleanly. A tag cannot be narrower than
its own text at a readable size: Dropbox Sign makes the field as tall as
the tag's font (at most 12pt, except signatures), so a long `label` or `id`
in a narrow box prints tiny, and the build warns.

**Signers.** `who` is a party (`contractor`, `party.company`), a number
(`2`) or `signer2`. Parties are numbered in the order they first get a tag.
Fix the signing order in the preamble:

```latex
\esignsigner{contractor}{1}  % signs first
\esignsigner{company}{2}
```

`signer1` is the first signer you give the signing service.

**`\blank{width}`** prints a line to write on. In a field, `|blank:35mm`
prints one when the value is missing, and `default:"…"` may now hold LaTeX
(`default:"\rule{35mm}{0.4pt}"`): see the template package's filters.

## Builds

| Build | Tags |
|---|---|
| `latex-kit build --final` | hidden: the copy to upload for signature |
| `latex-kit build --final --esign visible` | drawn in blue boxes, to check where they land; writes `<document>-tags.pdf` |
| `latex-kit build --final --esign off` | none, for a print copy; writes `<document>-print.pdf` |
| drafts, `--variant blank`, `--variant signed` | none, unless `--esign hidden` or `visible` |

Set `esign: 'off'` (or `'visible'`) in `latex-kit.config.ts` to change the
default for finals. Drafts keep their DRAFT watermark; finals never have it.

When `pdftotext` (poppler) is installed, every build reads the PDF back and
warns about:

- LaTeX that printed as text, like `rule{35mm}{0.4pt}` or `\textbf{…}`;
- a page with a signature block (`By:`, `Signature:`, or a `\signature`
  line) but no signature tag, in builds that have tags.

`latex-kit check` runs the first check on each document's last final PDF.

Another service: redefine `\lkesigntag{type}{req|noreq}{signer}{label}{id}`,
which writes what goes between the brackets.

## Making a Dropbox Sign draft

[`dropbox-sign-draft.mjs`](dropbox-sign-draft.mjs) uploads a final PDF as an
**unclaimed draft**. It never sends anything: it prints a claim URL, you open
it signed in to Dropbox Sign, check the fields and send from there.

```bash
DROPBOX_SIGN_API_KEY=… node examples/esign/dropbox-sign-draft.mjs \
  examples/workspace/out/services-sample-studio/services-sample-studio.pdf \
  --signer "Casey Placeholder <casey@example.com>" \
  --signer "Avery Example <avery@example.com>" \
  --title "Services Agreement"
```

Signers go in signing order (`signer1` first). Without `--live` the draft is
in Dropbox Sign's test mode (marked as a test, not legally binding). The key
comes from Dropbox Sign → Settings → API; keep it out of the repository.

[tags]: https://developers.hellosign.com/docs/walkthroughs/text-tags
