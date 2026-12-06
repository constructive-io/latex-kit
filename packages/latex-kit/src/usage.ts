const MAIN = `latex-kit — build typed, reproducible LaTeX documents

Usage
  latex-kit <command> [options]

Start
  init [dir]          A new project: a letter template, data and a record
  init [dir] --paper  A paper in the Constructive whitepaper style (TikZ,
                      PSTricks, highlighted TypeScript listings, IEEE
                      references) with CI and release-on-tag; --preset plain
                      for a minimal LuaLaTeX paper
  init <dir> --template <starter>
                      Start from a starter kit: project (one folder of
                      documents, with an agreement two parties sign),
                      workspace (templates as a package, a project that
                      builds them, CI) or module (one more template package).
                      They come from constructive-io/latex-kit-boilerplates;
                      --repo <org/repo|folder> uses another. Other flags
                      answer the starter's questions: --fullName "Ada Marsh".
                      --no-tty never prompts
                      A starter's agent skills are copied into
                      .agents/skills/ (--no-skills to skip)
  new template <name> A template folder with template.tex and schema.ts
  new document <name> --template <t>
                      A record with every required field, linked to its schema

Project commands (run in a folder with templates/, data/, documents/)
  build [documents…]  Fill templates with records and build PDFs
  watch [documents…]  Rebuild drafts whenever a template, clause or record changes
  clean               Delete the out/ folder
  check               Check templates, schemas, records and IDs without TeX
  fields <template>   List every field a template reads
  typegen             Write JSON Schema and .d.ts for each template's data
  sty [dir]           Write latex-kit.sty so editors can preview templates
  lock [--check]      Pin the TeX and pandoc images in latex-kit.lock
  import <file>       Turn a Word/Markdown/HTML document (or an older .tex)
                      into a template; {{x}} and @GROUP@FIELD@ become \\field
  diff <document> --against <ref>
                      Redline PDF of a document against an earlier commit
  diff <old.tex> <new.tex>
                      Redline PDF of any two .tex files

Other commands
  render <file.tex>   Build a plain .tex file with latexmk in a pinned image
  doctor              Check Docker, the image and local TeX

Options
  -h, --help          Show help (latex-kit help <command> for details)
  -v, --version       Show the version
`;

const RENDER = `latex-kit render <file.tex> [options]

Builds <file.tex> with latexmk. The build date is taken from
SOURCE_DATE_EPOCH, else the file's last git commit, so the same commit
always produces the same PDF bytes.

Options
  -o, --out <dir>              Output directory, relative to --root (default: out)
  -e, --engine <name>          auto (default), lualatex, xelatex, pdflatex or pdfps
      --root <dir>             Directory TeX can see (default: current directory)
      --image <ref>            Docker image (default: pinned constructiveio/latex-kit)
      --platform <os/arch>     Docker --platform (default: native)
      --local                  Use latexmk on PATH instead of Docker (not pinned)
      --source-date-epoch <s>  Build timestamp in seconds since 1970
      --verify                 Build twice and fail if the PDFs differ
      --json                   Print a JSON summary on stdout

auto reads the file: a "% !TEX program =" line wins; PSTricks packages
pick pdfps, xeCJK or ctex pick xelatex, CJK/CJKutf8 pick pdflatex, and
everything else uses lualatex, the only engine that is byte-reproducible in
the default image.
`;

const BUILD = `latex-kit build [documents…] [options]

Fills each document's template with its data and builds a PDF in
out/<document>/. Without arguments, builds every record in documents/.

Variants
  --variant draft    (default) DRAFT watermark and stamp; missing values show
                     as red markers (they fail instead when CI=true or --strict)
  --variant final    No marks. Missing values fail. Mints a document ID on the
  --final            first build and saves it in the record (JSON/YAML)
  --variant signed   Like final, and \\signature blocks are signed: each signer's
                     image from --signatures (a folder outside the repo,
                     <name>.png|pdf|jpg or the signer's "signature" file),
                     else "/s/ Name"; dates come from the record:
                     signed: { discloser: { date: 2026-11-25 } }
  --variant blank    Every field is a labelled line. With no documents, builds
                     each template (or --template <name>) as an empty form

Options
      --template <name>  Only documents that use this template
      --no-watermark     Drafts: no DRAFT watermark and no stamp in the corner
                         (or watermark: false in the config)
      --only <names>     Only these documents (or templates, for blanks);
                         comma-separated, * matches anything: --only 'nda-*'
      --locale <tag>     Build in another locale (dates, numbers, bilingual
                         order); writes <document>-<tag>.pdf
      --blanks <style>   How a blank prints, for --variant blank:
                         labelled (default) the field's name on a line
                         lines     an empty line to write on
                         names     the name in brackets; writes <name>-names.pdf
      --highlight        Drafts: print every filled-in value in red, to review
                         what came from the record; writes <name>-highlight.pdf
      --missing <how>    Drafts: a missing value prints as a red marker
                         (default) or as a blank to fill in: --missing blank
      --signatures <dir> Signature images for --variant signed
      --esign <mode>     E-sign text tags ([sig|req|signer1]) on signature
                         blocks and marked spots: hidden (default for final),
                         visible to check placement (<name>-tags.pdf), or off
                         (default for draft, blank, signed; <name>-print.pdf)
      --strict           Fail on missing values in drafts too
      --force            Rebuild even if the PDF is up to date
  -e, --engine <name>    auto (default), lualatex, xelatex, pdflatex or pdfps
      --local            Use latexmk on PATH instead of Docker
      --image <ref>      Docker image (default: latex-kit.lock, else the pinned
                         constructiveio/latex-kit on Docker Hub)
      --verify           Build twice and fail unless the PDFs are identical
      --tex-only         Write the .tex without running TeX
      --json             JSON results on stdout
      --root <dir>       Project folder (default: current directory)

When a template marks spots to sign or fill in (\\signature blocks do, and
\\formfield[type=…,who=…]{…} marks your own), the build also writes
<document>.form.json: each spot's page and position, for signing tools.
With pdftotext installed, each build warns about LaTeX printed as text and
signature pages that have no e-sign signature tag.

A build is skipped ("unchanged") when the last PDF came from exactly the
same .tex, template folder, engine, image and build date.
`;

const DOCTOR = `latex-kit doctor [--image <ref>] [--json]

Reports the Node version, whether Docker is running, whether the image is
pulled and whether it runs natively on this machine, and whether latexmk
is available for --local builds. Exits 1 if rendering cannot work.
`;

export function help(command?: string): void {
  console.log(command === 'render' ? RENDER : command === 'doctor' ? DOCTOR : command === 'build' ? BUILD : MAIN);
}
