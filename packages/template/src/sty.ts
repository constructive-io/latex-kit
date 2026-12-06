/**
 * latex-kit.sty, the LaTeX side of the template language. Written next to
 * every generated document; `latex-kit sty <dir>` writes it for previewing
 * templates in an editor.
 */
export const LATEX_KIT_STY = `% latex-kit.sty: support for latex-kit templates.
%
% Load it in a template with \\usepackage{latex-kit}. Compiled directly, a
% template previews as a blank form: every \\field becomes a labelled line.
% When latex-kit renders a document it passes the \`rendered\` option and the
% variant (draft, blank, final, signed); the template macros are gone by then.
%
% https://github.com/constructive-io/latex-kit  (MIT)
\\NeedsTeXFormat{LaTeX2e}
\\ProvidesPackage{latex-kit}[2026/12/05 v0.7 latex-kit template support]

\\newif\\iflk@rendered
\\newif\\iflk@esign\\lk@esigntrue
\\newif\\iflk@esignvisible
\\newif\\iflk@draft
\\DeclareOption{rendered}{\\lk@renderedtrue}
\\DeclareOption{draft}{\\lk@drafttrue\\lk@esignfalse}
\\DeclareOption{blank}{\\lk@esignfalse}
\\DeclareOption{final}{}
\\DeclareOption{signed}{\\lk@esignfalse}
% how a blank prints (blank builds and template previews)
\\newif\\iflk@blanklines
\\newif\\iflk@blanknames
\\DeclareOption{blanklines}{\\lk@blanklinestrue}
\\DeclareOption{blanknames}{\\lk@blanknamestrue}
% draft builds: print a missing value as a blank instead of a red marker
\\newif\\iflk@missingblank
\\DeclareOption{missingblank}{\\lk@missingblanktrue}
% draft builds: leave out the DRAFT watermark and the stamp in the corner
\\newif\\iflk@nowatermark
\\DeclareOption{nowatermark}{\\lk@nowatermarktrue}
% e-sign text tags (see \\esign below): hidden in finals (and template
% previews), none in drafts, blanks and signed copies; esign turns them on,
% esignvisible shows them for checking where they land, noesign leaves them out
\\DeclareOption{esign}{\\lk@esigntrue}
\\DeclareOption{esignvisible}{\\lk@esigntrue\\lk@esignvisibletrue}
\\DeclareOption{noesign}{\\lk@esignfalse}
\\ProcessOptions\\relax

\\RequirePackage{xcolor}
\\RequirePackage{graphicx}
% tables from latex-kit components (table(), line items)
\\RequirePackage{array,tabularx,booktabs}
\\definecolor{lkmeta}{gray}{0.55}
\\providecommand\\lkstamp{}

% A labelled blank line: \\lkblank{party.name}
\\newlength\\lkblankwidth
\\setlength\\lkblankwidth{3.5cm}
% Four ways to print it. Redefine any of them to change the look.
%   labelled  (default) the field's name, small, on a line
%   line      an empty line to write on            (option blanklines)
%   names     the field's name in brackets, no line (option blanknames)
% and per field, through \\formfield[blank=…]: wide, none, label.
\\newcommand\\lkblanklabelled[1]{\\leavevmode\\underline{\\makebox[\\lkblankwidth][l]{\\color{lkmeta}\\tiny\\ttfamily\\detokenize{#1}}}}
% In a form to write on, the document ID prints nothing (there is none yet),
% and the lines of a signature block say what goes on them.
\\def\\lk@siglabel{}
\\def\\lk@docidname{docid}
\\newcommand\\lkblankline[1]{\\def\\lk@tmp{#1}\\ifx\\lk@tmp\\lk@docidname\\else\\leavevmode
  \\ifx\\lk@siglabel\\@empty\\underline{\\hspace{\\lkblankwidth}}\\else{\\normalfont\\lk@siglabel:}~\\hrulefill\\fi\\fi}
\\newcommand\\lkblankwide[1]{\\leavevmode\\underline{\\hspace{2\\lkblankwidth}}}
\\newcommand\\lkblanknone[1]{}
\\newcommand\\lkblanklabel[1]{\\mbox{[\\ifx\\lkf@label\\@empty\\detokenize{#1}\\else\\lkf@label\\fi]}}
\\newcommand\\lkblanknames[1]{\\mbox{\\color{lkmeta}\\small\\ttfamily[\\detokenize{#1}]}}
\\newcommand\\lkblank[1]{%
  \\iflk@blanknames\\lkblanknames{#1}%
  \\else\\ifx\\lkf@blank\\@empty
    \\iflk@blanklines\\lkblankline{#1}\\else\\lkblanklabelled{#1}\\fi
  \\else
    \\@ifundefined{lkblank\\lkf@blank}{\\lkblanklabelled{#1}}{\\csname lkblank\\lkf@blank\\endcsname{#1}}%
  \\fi\\fi}

% Form hints: \\formfield[hints]{content} prints its content unchanged in a
% finished document. The hints tell blank forms how to print the spot, and
% tell form and signing software where it is.
%   blank=line|wide|none|label   how a blank prints here; label={Company Name}
%                                sets the bracketed text for blank=label
%   type=signature|date|initials|text, who=<party>
%                                a spot for someone to fill in. Its page and
%                                position are written to <document>.form, which
%                                latex-kit turns into <document>.form.json
%                                label={Printed name} also says what to type
%                                in a type=text spot
%   width=, height=, raise=      the box for that spot: its bottom-left corner
%                                is where the content starts, moved up by raise
%                                (defaults 7cm, 24pt, 0pt)
\\def\\lkf@blank{}\\def\\lkf@label{}\\def\\lkf@type{}\\def\\lkf@who{}\\def\\lkf@req{}\\def\\lkf@id{}
\\newlength\\lkf@width
\\newlength\\lkf@height
\\newlength\\lkf@raise
\\define@key{lkf}{blank}{\\def\\lkf@blank{#1}}
\\define@key{lkf}{label}{\\def\\lkf@label{#1}}
\\define@key{lkf}{type}{\\def\\lkf@type{#1}}
\\define@key{lkf}{who}{\\def\\lkf@who{#1}}
\\define@key{lkf}{width}{\\setlength\\lkf@width{#1}}
\\define@key{lkf}{height}{\\setlength\\lkf@height{#1}}
\\define@key{lkf}{raise}{\\setlength\\lkf@raise{#1}}
\\define@key{lkf}{required}[true]{\\def\\lkf@req{#1}}
\\define@key{lkf}{optional}[]{\\def\\lkf@req{false}}
\\define@key{lkf}{id}{\\def\\lkf@id{#1}}
\\newcommand\\formfield[2][]{{%
  \\setlength\\lkf@width{7cm}\\setlength\\lkf@height{24pt}\\setlength\\lkf@raise{0pt}%
  \\setkeys{lkf}{#1}\\lkf@mark #2}}

% Where a marked spot landed. One line per spot in <document>.form:
%   type who page x y width height raise [label]
% lengths in scaled points; x and y from the bottom-left corner of the page.
% Needs an engine that can report positions (LuaTeX, pdfTeX, XeTeX).
\\newwrite\\lkf@out
\\newif\\iflkf@open
\\newif\\iflkf@can
\\@ifundefined{ReadonlyShipoutCounter}{}{%
  \\ifdefined\\savepos
    \\lkf@cantrue\\let\\lkf@savepos\\savepos
    \\def\\lkf@x{\\the\\lastxpos}\\def\\lkf@y{\\the\\lastypos}%
  \\else\\ifdefined\\pdfsavepos
    \\lkf@cantrue\\let\\lkf@savepos\\pdfsavepos
    \\def\\lkf@x{\\the\\pdflastxpos}\\def\\lkf@y{\\the\\pdflastypos}%
  \\fi\\fi}
% mark a spot: record where it is, and print its e-sign tag
\\newcommand\\lkf@mark{\\lkf@record\\lk@esign@emit}
\\newcommand\\lkf@record{%
  \\ifx\\lkf@type\\@empty\\else\\iflkf@can
    \\iflkf@open\\else\\immediate\\openout\\lkf@out=\\jobname.form\\relax\\global\\lkf@opentrue\\fi
    \\leavevmode\\lkf@savepos
    \\edef\\lkf@next{\\write\\lkf@out{\\lkf@type\\space\\ifx\\lkf@who\\@empty -\\else\\lkf@who\\fi\\space
      \\noexpand\\the\\noexpand\\ReadonlyShipoutCounter\\space\\noexpand\\lkf@x\\space\\noexpand\\lkf@y\\space
      \\number\\lkf@width\\space\\number\\lkf@height\\space\\number\\lkf@raise
      \\ifx\\lkf@label\\@empty\\else\\space\\expandafter\\detokenize\\expandafter{\\lkf@label}\\fi}}%
    \\lkf@next
  \\fi\\fi}
% \\signature blocks mark their own signature and date lines for the party
% named by \\lksignaturefor{party}, which latex-kit writes before each block.
\\def\\lk@sigwho{}
\\newcommand\\lksignaturefor[1]{\\gdef\\lk@sigwho{#1}}
\\newcommand\\lk@sigmark[3]{\\ifx\\lk@sigwho\\@empty\\else{%
  \\def\\lkf@type{#1}\\let\\lkf@who\\lk@sigwho
  \\setlength\\lkf@width{#2}\\setlength\\lkf@height{#3}\\setlength\\lkf@raise{0pt}\\lkf@mark}\\fi}

% E-sign text tags. Every marked spot (\\formfield[type=…,who=…], the lines of
% a \\signature block, \\esign) also prints a tag that a signing service turns
% into a field, e.g. [sig|req|signer1]. The tag is scaled to the spot's box
% (width × height, raised by raise), drawn in white and takes no room, so the
% visible layout does not move. Options: esignvisible draws tags in blue with
% a frame, to check where they land; noesign leaves them out.
%
%   \\esign[keys]{type}{who}
%     type   sig (or signature), initial (initials), date, text, check
%     who    a party (party.company), a signer number (2) or signer2
%     keys   width=, height=, raise=, required / optional,
%            label={Title} and id=title_1 (text fields)
%
% Parties are numbered signer1, signer2, … in the order they first need a
% tag. Fix the order with \\esignsigner{party}{N} in the preamble.
\\newcount\\lk@esign@count
\\newcommand\\esignsigner[2]{\\expandafter\\xdef\\csname lk@esignmap@#1\\endcsname{\\number#2}%
  \\ifnum#2>\\lk@esign@count\\global\\lk@esign@count=#2\\relax\\fi}
\\@namedef{lk@esigntype@signature}{sig}\\@namedef{lk@esigntype@sig}{sig}
\\@namedef{lk@esigntype@initials}{initial}\\@namedef{lk@esigntype@initial}{initial}
\\@namedef{lk@esigntype@date}{date}\\@namedef{lk@esigntype@text}{text}
\\@namedef{lk@esigntype@check}{check}\\@namedef{lk@esigntype@checkbox}{check}
% the type \\esign writes to <document>.form, named like \\formfield's types
\\@namedef{lk@esignform@sig}{signature}\\@namedef{lk@esignform@initial}{initials}
\\@namedef{lk@esignform@checkbox}{check}
\\ExplSyntaxOn
\\cs_new_protected:Npn \\lk@esign@ifnum #1 { \\regex_match:nnTF { \\A [0-9]+ \\Z } {#1} }
\\cs_new_protected:Npn \\lk@esign@ifsigner #1 { \\regex_match:nnTF { \\A signer [0-9]+ \\Z } {#1} }
\\ExplSyntaxOff
% #1 (a party, a number or signerN) → \\lk@esign@signer
\\newcommand\\lk@esign@resolve[1]{%
  \\lk@esign@ifnum{#1}{\\edef\\lk@esign@signer{signer#1}}{%
  \\lk@esign@ifsigner{#1}{\\edef\\lk@esign@signer{#1}}{%
  \\@ifundefined{lk@esignmap@#1}{\\global\\advance\\lk@esign@count\\@ne
    \\expandafter\\xdef\\csname lk@esignmap@#1\\endcsname{\\the\\lk@esign@count}}{}%
  \\edef\\lk@esign@signer{signer\\csname lk@esignmap@#1\\endcsname}}}}
% The inside of the tag a signing service reads:
% \\lkesigntag{type}{req|noreq}{signer}{label}{id}. The brackets go around it,
% the closing one at the right end of the field: Dropbox Sign makes the field
% as wide as the tag and as tall as its font. Redefine it for another service.
\\providecommand\\lkesigntag[5]{#1|#2|#3\\ifx\\relax#4#5\\relax\\else|#4\\ifx\\relax#5\\relax\\else|#5\\fi\\fi}
\\def\\lk@false{false}\\def\\lk@true{true}\\def\\lk@check{check}
\\newcommand\\lk@esign@required{%
  \\ifx\\lkf@req\\lk@false\\def\\lk@esign@rq{noreq}\\else
  \\ifx\\lkf@req\\lk@true\\def\\lk@esign@rq{req}\\else
  \\ifx\\lk@esign@tt\\lk@check\\def\\lk@esign@rq{noreq}\\else\\def\\lk@esign@rq{req}\\fi\\fi\\fi}
% The tag at the field's height as its font size (at most 12pt except for
% signatures, Dropbox Sign's limit), padded to the field's width. A tag
% longer than the field is scaled down to fit; width=0pt keeps its own width.
\\newsavebox\\lk@esign@sbox
\\newlength\\lk@esign@fs
\\def\\lk@sigtag{sig}
\\newcommand\\lk@esign@font{\\normalfont\\ttfamily\\fontsize{\\lk@esign@fs}{\\lk@esign@fs}\\selectfont}
\\newcommand\\lk@esign@scaled{%
  \\setlength\\lk@esign@fs{\\lkf@height}%
  \\ifx\\lk@esign@tt\\lk@sigtag\\else\\ifdim\\lk@esign@fs>12pt\\setlength\\lk@esign@fs{12pt}\\fi\\fi
  \\sbox\\lk@esign@sbox{\\lk@esign@font[\\lk@esign@text]}%
  \\ifdim\\lkf@width>\\z@\\ifdim\\wd\\lk@esign@sbox>\\lkf@width
    \\ifdim\\wd\\lk@esign@sbox>2\\lkf@width
      \\PackageWarning{latex-kit}{e-sign: tag [\\lk@esign@text] is over twice\\MessageBreak as wide as its field, so it prints very small;\\MessageBreak shorten its label or id, or widen the field}\\fi
    \\sbox\\lk@esign@sbox{\\resizebox{\\lkf@width}{!}{\\usebox\\lk@esign@sbox}}%
  \\else
    \\sbox\\lk@esign@sbox{\\lk@esign@font\\makebox[\\lkf@width][s]{[\\lk@esign@text\\hfill]}}%
  \\fi\\fi
  \\raisebox{\\dp\\lk@esign@sbox}{\\usebox\\lk@esign@sbox}}
\\newcommand\\lk@esign@box{\\leavevmode\\rlap{\\smash{\\raisebox{\\lkf@raise}{%
  \\iflk@esignvisible\\color{blue}\\setlength\\fboxsep{0pt}\\setlength\\fboxrule{0.2pt}\\fbox{\\lk@esign@scaled}%
  \\else\\color{white}\\lk@esign@scaled\\fi}}}}
\\newcommand\\lk@esign@emit{%
  \\iflk@esign\\ifx\\lkf@type\\@empty\\else\\ifcsname lk@esigntype@\\lkf@type\\endcsname
    \\ifx\\lkf@who\\@empty
      \\PackageWarning{latex-kit}{e-sign: a \\lkf@type\\space spot has no who=, so it has no e-sign tag}%
    \\else
      \\edef\\lk@esign@tt{\\csname lk@esigntype@\\lkf@type\\endcsname}%
      \\lk@esign@required
      \\expandafter\\lk@esign@resolve\\expandafter{\\lkf@who}%
      \\edef\\lk@tmp{\\noexpand\\lkesigntag{\\lk@esign@tt}{\\lk@esign@rq}{\\lk@esign@signer}{\\expandafter\\detokenize\\expandafter{\\lkf@label}}{\\expandafter\\detokenize\\expandafter{\\lkf@id}}}%
      \\edef\\lk@esign@text{\\lk@tmp}%
      \\lk@esign@box
    \\fi
  \\fi\\fi\\fi}
% default box per type: width height
\\@namedef{lk@esignsize@signature}{{6cm}{22pt}}\\@namedef{lk@esignsize@initials}{{3.5cm}{12pt}}
\\@namedef{lk@esignsize@date}{{3.5cm}{11pt}}\\@namedef{lk@esignsize@text}{{5cm}{11pt}}
\\@namedef{lk@esignsize@check}{{0pt}{9pt}}
\\def\\lk@esign@size#1#2{\\setlength\\lkf@width{#1}\\setlength\\lkf@height{#2}}
\\newcommand\\esign[3][]{{%
  \\ifcsname lk@esignform@#2\\endcsname\\edef\\lkf@type{\\csname lk@esignform@#2\\endcsname}\\else\\def\\lkf@type{#2}\\fi
  \\ifcsname lk@esignsize@\\lkf@type\\endcsname\\else
    \\PackageError{latex-kit}{\\string\\esign: unknown type #2}{Use sig, initial, date, text or check.}\\def\\lkf@type{text}\\fi
  \\def\\lkf@who{#3}\\setlength\\lkf@raise{0pt}%
  \\expandafter\\expandafter\\expandafter\\lk@esign@size\\csname lk@esignsize@\\lkf@type\\endcsname
  \\setkeys{lkf}{#1}\\lkf@mark}}

% A line to write on, as wide as its argument: \\blank{35mm}. A field with
% |blank:35mm prints one when its value is missing.
\\providecommand\\blank[1]{\\leavevmode\\rule{#1}{0.4pt}}

% A clause from the library: \\lkclause{title}{label}. Numbered like a
% section; with no title, a bold number. Redefine it to change the style.
\\providecommand\\lkclause[2]{\\ifx\\relax#1\\relax\\par\\refstepcounter{section}\\label{#2}\\noindent\\textbf{\\thesection.}~\\else\\section{#1}\\label{#2}\\fi}

% A signature block: \\lksignature{organization}{name}{title}{signature}{date}.
% The organization line is left out when empty (a person signing for
% themselves). The signature sits on the line: an image or /s/ text in signed
% builds, nothing otherwise. Two blocks fit side by side with \\hfill.
\\newlength\\lksignaturewidth
\\setlength\\lksignaturewidth{0.45\\linewidth}
\\newlength\\lksignatureheight
\\setlength\\lksignatureheight{2.2em}
\\providecommand\\lksignatureimage[1]{\\includegraphics[height=\\lksignatureheight,keepaspectratio]{#1}}
\\providecommand\\lksignature[5]{%
  \\begin{minipage}[t]{\\lksignaturewidth}\\raggedright\\setlength\\parindent{0pt}%
  \\ifx\\relax#1\\relax\\else\\textbf{\\def\\lk@siglabel{Company}#1}\\par\\fi
  \\vspace{\\dimexpr\\lksignatureheight+0.4em\\relax}%
  \\lk@sigmark{signature}{\\linewidth}{\\lksignatureheight}\\rlap{\\smash{\\raisebox{1pt}{#4}}}\\rule{\\linewidth}{0.4pt}\\par
  {\\def\\lk@siglabel{Name}#2}\\par
  \\ifx\\relax#3\\relax\\else{\\def\\lk@siglabel{Title}#3}\\par\\fi
  \\vspace{0.5em}%
  Date:~\\ifx\\relax#5\\relax\\lk@sigmark{date}{0.55\\linewidth}{1.2em}\\rule{0.55\\linewidth}{0.4pt}\\else#5\\fi
  \\end{minipage}\\gdef\\lk@sigwho{}}

% An exhibit: a new page headed "Exhibit A", then its title.
\\newcounter{lkexhibit}
\\renewcommand\\thelkexhibit{\\Alph{lkexhibit}}
\\providecommand\\lkexhibit[2]{%
  \\clearpage\\refstepcounter{lkexhibit}\\label{#2}%
  \\begin{center}{\\large\\bfseries Exhibit \\thelkexhibit}\\ifx\\relax#1\\relax\\else\\\\[0.3em]{\\bfseries #1}\\fi\\end{center}\\par}

% A value the data does not have yet (draft builds only).
\\newcommand\\lkmissing[1]{\\iflk@missingblank\\lkblank{#1}\\else\\leavevmode{\\color{red}\\fbox{\\scriptsize\\ttfamily missing: \\detokenize{#1}}}\\fi}

% A filled-in value, in builds that highlight them (build --highlight), so a
% reviewer can see what came from the record. Redefine it to change the look.
\\providecommand\\lkvalue[1]{{\\color{red}#1}}

\\iflk@nowatermark\\lk@draftfalse\\fi
\\iflk@draft
  \\RequirePackage{draftwatermark}
  \\SetWatermarkText{DRAFT}
  \\SetWatermarkScale{1}
  \\SetWatermarkColor[gray]{0.9}
  \\RequirePackage{eso-pic}
  \\AddToShipoutPictureFG{%
    \\AtPageLowerLeft{\\raisebox{6mm}{\\hspace{10mm}\\color{lkmeta}\\scriptsize\\ttfamily DRAFT \\lkstamp}}}
\\fi

\\iflk@rendered\\else
  % Previewing the template itself: show its structure.
  \\newcommand\\field[1]{\\lkblank{#1}}
  \\newcommand\\raw[1]{\\lkblank{#1}}
  \\newcommand\\docid{\\lkblank{docid}}
  \\newcommand\\when[2]{{\\color{lkmeta}\\tiny[if \\detokenize{#1}]}#2}
  \\newcommand\\otherwise[1]{{\\color{lkmeta}\\tiny[otherwise]}#1}
  \\newcommand\\each[3]{{\\color{lkmeta}\\tiny[each \\detokenize{#2} in \\detokenize{#1}]}#3}
  \\newcommand\\sep[1]{#1}
  \\newcommand\\snippet[1]{\\InputIfFileExists{#1}{}{\\lkblank{snippet #1}}}
  \\newcommand\\clause[1]{\\par\\lkblank{clause #1}\\par}
  \\newcommand\\clauseref[1]{\\lkblank{ref #1}}
  \\newcommand\\signature[1]{\\lksignaturefor{#1}\\lksignature{\\lkblank{#1.name}}{\\lkblank{#1.signer.name}}{\\lkblank{#1.signer.title}}{}{}}
  \\newcommand\\component[2]{\\par\\lkblank{component #1}\\par}
\\fi

\\endinput
`;
