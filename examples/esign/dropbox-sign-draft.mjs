#!/usr/bin/env node
// Upload a PDF with e-sign text tags to Dropbox Sign as an *unclaimed draft*.
// It never sends anything: open the claim URL it prints, check the fields,
// and send from Dropbox Sign yourself.
//
//   DROPBOX_SIGN_API_KEY=… node dropbox-sign-draft.mjs out/doc/doc.pdf \
//     --signer "Casey Placeholder <casey@example.com>" \
//     --signer "Avery Example <avery@example.com>" \
//     [--title "Services Agreement"] [--live]
//
// Signers are given in signing order: the first is signer1 in the tags.
// Without --live the draft is a Dropbox Sign test-mode draft (free, marked as
// a test, not legally binding). Needs Node 22+ (built-in fetch and FormData).
import { readFileSync } from 'node:fs';
import { basename } from 'node:path';
import { parseArgs } from 'node:util';

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    signer: { type: 'string', multiple: true, default: [] },
    title: { type: 'string' },
    live: { type: 'boolean', default: false },
  },
});

const key = process.env.DROPBOX_SIGN_API_KEY;
const [pdf] = positionals;
if (!key) fail('set DROPBOX_SIGN_API_KEY (Dropbox Sign → Settings → API)');
if (!pdf || !pdf.toLowerCase().endsWith('.pdf')) fail('give the built PDF: dropbox-sign-draft.mjs <file.pdf> --signer "Name <email>" …');
if (/-(tags|print|draft|blank)\.pdf$/i.test(pdf)) fail(`${basename(pdf)} is not a final build: use the PDF from latex-kit build --final`);
if (!values.signer.length) fail('give at least one --signer "Name <email>", in signing order');

const form = new FormData();
form.append('type', 'request_signature');
form.append('use_text_tags', '1');
// latex-kit draws its tags in white; Dropbox Sign's own removal can clip text
form.append('hide_text_tags', '0');
form.append('test_mode', values.live ? '0' : '1');
if (values.title) form.append('title', values.title);
values.signer.forEach((s, i) => {
  const m = /^\s*(.+?)\s*<([^<>\s]+@[^<>\s]+)>\s*$/.exec(s);
  if (!m) fail(`--signer "${s}": expected "Name <email>"`);
  form.append(`signers[${i}][name]`, m[1]);
  form.append(`signers[${i}][email_address]`, m[2]);
  form.append(`signers[${i}][order]`, String(i));
});
form.append('files[0]', new Blob([readFileSync(pdf)], { type: 'application/pdf' }), basename(pdf));

const res = await fetch('https://api.hellosign.com/v3/unclaimed_draft/create', {
  method: 'POST',
  headers: { Authorization: `Basic ${Buffer.from(`${key}:`).toString('base64')}` },
  body: form,
});
const body = await res.json().catch(() => ({}));
if (!res.ok) fail(`Dropbox Sign said ${res.status}: ${body?.error?.error_msg ?? JSON.stringify(body)}`);
const draft = body.unclaimed_draft ?? {};
console.log(`draft created${values.live ? '' : ' (test mode)'}; nothing was sent`);
console.log(`open it to check and send: ${draft.claim_url}`);

function fail(msg) {
  console.error(`dropbox-sign-draft: ${msg}`);
  process.exit(1);
}
