/* Suite C — responsive layout at 5 sizes + region screenshots + FPS. */
import { startServer, waitServer, launch, makeT, sleep, st, URL } from './helper.mjs';
const srv = startServer(); await waitServer();
const T = makeT();
const sizes = [[360, 800], [390, 844], [768, 1024], [1280, 720], [1920, 1080]];
for (const [w, h] of sizes) {
  const touch = w < 500;
  const { browser, page, errors } = await launch(w, h, touch ? { hasTouch: true, isMobile: true, userAgent: 'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/126 Mobile Safari/537.36' } : {});
  await page.goto(URL); await sleep(900);
  await page.evaluate(() => { localStorage.clear(); LF.startGame(); });
  await sleep(700);
  const m = await page.evaluate(() => {
    const out = { sw: document.documentElement.scrollWidth, iw: innerWidth };
    const box = id => { const el = document.getElementById(id); if (!el) return null; const r = el.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom }; };
    out.objective = box('objective'); out.vit = box('vit'); out.hudbtns = box('hudbtns'); out.abilities = box('abilities');
    return out;
  });
  T.ok(`${w}x${h}: no horizontal overflow`, m.sw <= m.iw + 1, `sw=${m.sw} iw=${m.iw}`);
  const inB = b => b && b.l >= -1 && b.t >= -1 && b.r <= w + 1 && b.b <= h + 1;
  T.ok(`${w}x${h}: HUD elements inside viewport`, inB(m.objective) && inB(m.vit) && inB(m.hudbtns) && inB(m.abilities),
    JSON.stringify({ o: m.objective, a: m.abilities }));
  const overlap = await page.evaluate(() => {
    const a = document.getElementById('objective').getBoundingClientRect();
    const v = document.getElementById('vit').getBoundingClientRect();
    const hb = document.getElementById('hudbtns').getBoundingClientRect();
    const hit = (r1, r2) => r1.left < r2.right && r2.left < r1.right && r1.top < r2.bottom && r2.top < r1.bottom;
    return hit(a, v) || hit(a, hb);
  });
  T.ok(`${w}x${h}: objective banner does not overlap vitals/buttons`, !overlap);
  T.ok(`${w}x${h}: zero console errors`, errors.length === 0, errors.slice(0, 2).join(' | '));
  await browser.close();
}
/* FPS at 1280x720 Medium (measured rAF cadence during live play) */
{
  const { browser, page, errors } = await launch(1280, 720);
  await page.addInitScript(() => localStorage.setItem('lastfirefly_settings_v1', JSON.stringify({ quality: 'medium', muted: true })));
  await page.goto(URL); await sleep(900);
  await page.evaluate(() => { localStorage.removeItem('lastfirefly_save_v1'); LF.startGame(); });
  await sleep(500);
  await page.keyboard.down('d');
  const fps = await page.evaluate(() => new Promise(res => {
    let frames = 0; const t0 = performance.now();
    const tick = () => { frames++; if (performance.now() - t0 < 4000) requestAnimationFrame(tick); else res(frames / 4); };
    requestAnimationFrame(tick);
  }));
  await page.keyboard.up('d');
  T.ok('FPS at 1280x720 Medium >= 50', fps >= 50, 'fps=' + fps.toFixed(1));
  console.log('FPS_MEASURED', fps.toFixed(1));
  T.ok('FPS run: zero console errors', errors.length === 0, errors.slice(0, 2).join(' | '));
  await browser.close();
}
/* Region screenshots (1920x1080 desktop) */
{
  const { browser, page } = await launch(1920, 1080);
  await page.goto(URL); await sleep(1100);
  await page.screenshot({ path: 'shots/title.png' });
  await page.evaluate(() => { localStorage.clear(); LF.startGame(); });
  await sleep(600);
  const shots = [
    ['meadow', 900, 2150], ['moonroot', 900, 750], ['lake', 3050, 2150],
    ['ruins', 3300, 800], ['hollow-heart', 2100, 430], ['grove', 2100, 1500],
  ];
  for (const [name, x, y] of shots) {
    await page.evaluate(([a, b]) => LF.warpTo(a, b), [x, y]); await sleep(650);
    await page.screenshot({ path: `shots/${name}.png` });
  }
  await page.evaluate(() => { LF.giveAbility('glow'); LF.warpTo(900, 750); });
  await sleep(300); await page.keyboard.press('q'); await sleep(350);
  await page.screenshot({ path: 'shots/moonroot-burst.png' });
  await page.evaluate(() => openPanel('journal')); await sleep(400);
  await page.screenshot({ path: 'shots/journal.png' });
  await page.evaluate(() => openPanel('world')); await sleep(400);
  await page.screenshot({ path: 'shots/world.png' });
  await browser.close();
}
const failC = T.done('Suite C — layout + FPS + screenshots');
srv.kill();
process.exit(failC ? 1 : 0);
