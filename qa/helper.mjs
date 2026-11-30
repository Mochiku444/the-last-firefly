import { chromium } from '/home/hatch/workspace/mystic-sanctuary/qa/node_modules/playwright-core/index.mjs';
import { spawn } from 'node:child_process';
export const SHELL = process.env.HOME + '/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell';
export const URL = 'http://127.0.0.1:8931/index.html';
export function startServer() {
  const srv = spawn('python3', ['-m', 'http.server', '8931', '--bind', '127.0.0.1'], { cwd: process.env.HOME + '/workspace/the-last-firefly', stdio: 'ignore' });
  return srv;
}
export const sleep = ms => new Promise(r => setTimeout(r, ms));
export async function waitServer() { for (let i = 0; i < 40; i++) { try { const r = await fetch(URL); if (r.ok) return; } catch (e) {} await sleep(250); } throw new Error('server did not start'); }
export async function launch(width, height, opts = {}) {
  const browser = await chromium.launch({ executablePath: SHELL, args: ['--no-sandbox'] });
  const ctx = await browser.newContext({ viewport: { width, height }, ...opts });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  return { browser, ctx, page, errors };
}
export function makeT() {
  let pass = 0, fail = 0; const fails = [];
  const ok = (name, cond, extra = '') => { if (cond) { pass++; console.log('PASS', name, extra); } else { fail++; fails.push(name); console.log('FAIL', name, extra); } };
  const done = label => { console.log(`\n== ${label}: ${pass} pass, ${fail} fail ==`); if (fails.length) console.log('FAILURES:', fails.join(' | ')); return fail; };
  return { ok, done };
}
export const ev = (page, fn, arg) => page.evaluate(fn, arg);
export const st = page => page.evaluate(() => LF.state);
