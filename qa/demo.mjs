/* Scripted gameplay demo -> demo.webm (title -> meadow play -> burst -> shrine). */
import { startServer, waitServer, sleep, URL, SHELL } from './helper.mjs';
import { chromium } from '/home/hatch/workspace/mystic-sanctuary/qa/node_modules/playwright-core/index.mjs';
import { renameSync, readdirSync } from 'node:fs';
const srv = startServer(); await waitServer();
const browser = await chromium.launch({ executablePath: SHELL, args: ['--no-sandbox'] });
const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, recordVideo: { dir: '/tmp/lf-video', size: { width: 1280, height: 720 } } });
const page = await ctx.newPage();
await page.goto(URL); await sleep(2600);
await page.evaluate(() => localStorage.clear());
await page.click('#btn-new'); await sleep(1200);
await page.keyboard.down('a'); await sleep(900); await page.keyboard.up('a');
await page.keyboard.down('w'); await sleep(900); await page.keyboard.up('w');
/* light a lantern by flying into it */
await page.evaluate(() => LF.warpTo(760, 2050)); await sleep(300);
await page.keyboard.down('a'); await sleep(650); await page.keyboard.up('a'); await sleep(800);
/* glow burst */
await page.evaluate(() => { LF.state.shrines.meadow = false; LF.giveAbility('glow'); });
await page.keyboard.press('q'); await sleep(1500);
/* restore the shrine (hook-assisted grant of remaining lanterns for the demo cut) */
await page.evaluate(() => { LF.state.lanterns = [true, true, true]; LF.state.shrineAwake.meadow = true; LF.warpTo(900, 1956); });
await sleep(400);
await page.keyboard.press('e'); await sleep(2600);
await page.keyboard.down('d'); await sleep(1200); await page.keyboard.up('d');
await page.keyboard.down('w'); await sleep(1200); await page.keyboard.up('w');
await ctx.close(); await browser.close(); srv.kill();
const f = readdirSync('/tmp/lf-video').find(n => n.endsWith('.webm'));
renameSync('/tmp/lf-video/' + f, process.env.HOME + '/workspace/the-last-firefly/demo.webm');
console.log('demo.webm written from', f);
