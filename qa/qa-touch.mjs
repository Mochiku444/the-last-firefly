/* Suite B — touch controls (CDP touch events, 390x844, coarse pointer).
   Follows GD §15 Control Testing for the Dynamic Floating Joystick. */
import { startServer, waitServer, launch, makeT, sleep, st, URL } from './helper.mjs';
const srv = startServer(); await waitServer();
const { browser, ctx, page, errors } = await launch(390, 844, {
  hasTouch: true, isMobile: true,
  userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/126 Mobile Safari/537.36',
});
const T = makeT();
await page.goto(URL); await sleep(1100);
await page.evaluate(() => localStorage.clear());
await page.tap('#btn-new'); await sleep(600);
let s = await st(page);
T.ok('touch: game starts via tap', s.mode === 'play', s.mode);
T.ok('touch: touch UI visible on coarse pointer', await page.evaluate(() => !document.getElementById('touch').classList.contains('hidden')));
T.ok('touch: ACT button visible, ability buttons hidden until owned', await page.evaluate(() => {
  const v = id => !document.getElementById(id).classList.contains('hidden');
  return v('t-act') && !v('t-glow') && !v('t-dash') && !v('t-pulse'); }));
const cdp = await ctx.newCDPSession(page);
const send = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts });
const stick = () => page.evaluate(() => ({ active: LF.stick.active, id: LF.stick.id, dx: LF.stick.dx, dy: LF.stick.dy, ox: LF.stick.ox, oy: LF.stick.oy, on: document.getElementById('stick').classList.contains('on') }));
/* spawn at arbitrary left-half position */
await send('touchStart', [{ x: 100, y: 600, id: 1 }]); await sleep(200);
let k = await stick();
T.ok('stick spawns at touch point (100,600)', k.active && k.on && k.ox === 100 && k.oy === 600, JSON.stringify(k));
const center = await page.evaluate(() => { const r = document.getElementById('stick').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
T.ok('stick visually centered on touch', Math.abs(center.x - 100) <= 2 && Math.abs(center.y - 600) <= 2, JSON.stringify(center));
/* drag right -> full input, player moves */
await send('touchMove', [{ x: 142, y: 600, id: 1 }]); await sleep(150);
k = await stick();
T.ok('drag to radius edge: dx~1', k.dx > 0.95, JSON.stringify(k));
const p0 = await st(page);
await sleep(700);
const p1 = await st(page);
T.ok('player flies right while dragging', p1.px > p0.px + 40, `${p0.px.toFixed(0)} -> ${p1.px.toFixed(0)}`);
/* clamp beyond radius */
await send('touchMove', [{ x: 320, y: 600, id: 1 }]); await sleep(120);
k = await stick();
T.ok('input clamped at max radius', Math.hypot(k.dx, k.dy) <= 1.01, 'mag=' + Math.hypot(k.dx, k.dy).toFixed(2));
/* diagonal up-right */
await send('touchMove', [{ x: 130, y: 570, id: 1 }]); await sleep(120);
k = await stick();
const p2 = await st(page); await sleep(600); const p3 = await st(page);
T.ok('diagonal input + movement (right & up)', k.dx > 0.3 && k.dy < -0.3 && p3.px > p2.px + 10 && p3.py < p2.py - 10, JSON.stringify(k));
/* second finger cannot steal; ACT button works independently */
const actC = await page.evaluate(() => { const r = document.getElementById('t-act').getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; });
const idBefore = k.id;
await send('touchStart', [{ x: 130, y: 570, id: 1 }, { x: 60, y: 300, id: 2 }]); await sleep(150);
k = await stick();
T.ok('second left-half finger does not steal stick', k.id === idBefore && k.ox === 100 && k.oy === 600, JSON.stringify(k));
await send('touchMove', [{ x: 130, y: 570, id: 1 }, { x: actC.x, y: actC.y, id: 2 }]); await sleep(150);
k = await stick();
T.ok('stick input unchanged while 2nd finger moves', Math.abs(k.dx - 0.707) < 0.15 && Math.abs(k.dy + 0.707) < 0.15, JSON.stringify(k));
await send('touchEnd', []); await sleep(250);
k = await stick();
T.ok('release: stick hidden, input zero', !k.active && !k.on && k.dx === 0 && k.dy === 0, JSON.stringify(k));
const q0 = await st(page); await sleep(800); const q1 = await st(page);
T.ok('no stuck movement after release', Math.abs(q1.px - q0.px) < 18 && Math.abs(q1.py - q0.py) < 18, `${q0.px.toFixed(0)},${q0.py.toFixed(0)} -> ${q1.px.toFixed(0)},${q1.py.toFixed(0)}`);
/* re-touch elsewhere spawns a new stick */
await send('touchStart', [{ x: 150, y: 350, id: 5 }]); await sleep(180);
k = await stick();
T.ok('re-touch at (150,350) spawns new stick there', k.active && k.ox === 150 && k.oy === 350, JSON.stringify(k));
await send('touchEnd', []); await sleep(200);
/* right-half touch spawns nothing */
await send('touchStart', [{ x: 320, y: 500, id: 6 }]); await sleep(180);
k = await stick();
T.ok('right-half touch spawns no stick', !k.active && !k.on, JSON.stringify(k));
await send('touchEnd', []); await sleep(200);
/* rotation mid-drag resets the stick */
await page.setViewportSize({ width: 390, height: 844 });
await send('touchStart', [{ x: 100, y: 600, id: 7 }]); await sleep(150);
await send('touchMove', [{ x: 140, y: 600, id: 7 }]); await sleep(120);
await page.setViewportSize({ width: 844, height: 390 }); await sleep(500);
k = await stick();
T.ok('orientation change mid-drag resets stick', !k.active && k.dx === 0 && !k.on, JSON.stringify(k));
await send('touchEnd', []); await sleep(200);
await send('touchStart', [{ x: 120, y: 200, id: 8 }]); await sleep(180);
k = await stick();
T.ok('stick works in landscape after rotation', k.active && k.ox === 120 && k.oy === 200, JSON.stringify(k));
await send('touchEnd', []); await sleep(150);
T.ok('zero console errors (suite B)', errors.length === 0, errors.slice(0, 3).join(' | '));
const failB = T.done('Suite B — touch controls');
await browser.close(); srv.kill();
process.exit(failB ? 1 : 0);
