/* Run the kz-uicheck checks inside a Playwright page you already drive, on the state you put it in.

   run-checks.py loads a file fresh for each check, which cannot reach a state that only exists
   after a test has seeded records, opened a sheet and set a filter. This runs the same check files
   in the page as it is now:

     import { runChecks, assertClean } from './kz-checks.mjs';   // path to this file
     await page.setViewportSize({ width: 375, height: 800 });     // and hasTouch: true for touch
     const results = await runChecks(page, ['layout-audit', 'popover-check']);
     assertClean(results);                                        // throws with every finding

   A CommonJS test loads it with `const { runChecks } = await import('<path>/kz-checks.mjs')`.

   Each result is { name, failed, lines }: `lines` is what the check printed (findings first,
   then advisories), `failed` follows the same rule as run-checks.py (the first line starts with
   "clean", or table-check's object has no failures). Checks run one after another on the live
   page, not on a fresh load each, so order matters: the checks that type into fields or press
   buttons (focus-check, toast-check, typing-check, form-check) run last unless you pass your own
   order, and a test that needs a clean state afterwards reloads it. Emulate the device on the context
   (viewport, hasTouch, colorScheme); the checks measure what the page reports.

   No dependencies beyond the Playwright you already use. */
import { readFileSync, existsSync, statSync, appendFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const CHECKS_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'checks');

/* every check, the ones that change the page last */
export const CHECKS = [
  'layout-audit', 'contrast-check', 'colour-check', 'agree-check', 'motion-check',
  'diagram-check', 'table-check', 'popover-check', 'modal-check', 'explain-check',
  'focus-check', 'toast-check', 'typing-check', 'form-check',
];

/* the nearest .kz folder at or above dir; the run is logged only where a project keeps one */
function findKz(dir) {
  for (let d = path.resolve(dir), i = 0; i < 40; i++) {
    try { if (statSync(path.join(d, '.kz')).isDirectory()) { return path.join(d, '.kz'); } } catch { /* keep walking */ }
    const up = path.dirname(d);
    if (up === d) { return null; }
    d = up;
  }
  return null;
}

function verdict(result) {
  if (typeof result === 'string') { return true; }
  if (Array.isArray(result)) { return !(result.length && typeof result[0] === 'string' && result[0].startsWith('clean')); }
  if (result && typeof result === 'object') { return Boolean(result.failures && result.failures.length); }
  return true;
}

function lines(result) {
  if (Array.isArray(result)) { return result.map(String); }
  if (result && typeof result === 'object') {
    return (result.failures || []).map(String).concat((result.advisory || []).map((x) => 'advisory: ' + x));
  }
  return [String(result)];
}

/* the checks that exist in this copy, in CHECKS order */
export const AVAILABLE = CHECKS.filter((n) => existsSync(path.join(CHECKS_DIR, n + '.js')));

/* run the named checks (every available one by default) in `page`; returns [{ name, failed, lines }] */
export async function runChecks(page, names = AVAILABLE) {
  const out = [];
  const known = CHECKS.filter((n) => names.includes(n));
  const order = known.concat(names.filter((n) => !CHECKS.includes(n)));
  for (const raw of order) {
    const name = raw.replace(/\.js$/, '');
    const file = path.join(CHECKS_DIR, name + '.js');
    if (!existsSync(file)) { throw new Error('no such check: ' + name); }
    let result;
    try {
      result = await page.evaluate(readFileSync(file, 'utf8'));
    } catch (e) {
      result = 'ERROR ' + (e && e.message ? e.message.split('\n')[0] : e);
    }
    out.push({ name, failed: verdict(result), lines: lines(result) });
  }
  const kz = findKz(process.cwd());
  if (kz) {
    const url = page.url(), vp = page.viewportSize() || {};
    const file = url.startsWith('file://') ? fileURLToPath(url.split('#')[0]) : url;
    try {
      appendFileSync(path.join(kz, 'checks.jsonl'), out.map((r) => JSON.stringify({ ts: Date.now(), tool: 'kz-checks', page: file,
        check: r.name, width: vp.width, failed: r.failed, first: String(r.lines[0] || '').slice(0, 160) })).join('\n') + '\n');
    } catch { /* a log that cannot be written must not fail the test */ }
  }
  return out;
}

/* throw one error listing every finding of every failed check; returns the results when clean */
export function assertClean(results) {
  const bad = results.filter((r) => r.failed);
  if (bad.length) {
    throw new Error('kz-uicheck: ' + bad.length + ' check(s) failed\n' +
      bad.map((r) => '[' + r.name + ']\n  ' + r.lines.join('\n  ')).join('\n'));
  }
  return results;
}
