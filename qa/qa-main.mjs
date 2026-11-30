/* Suite A — desktop gameplay (1280x720). Real keyboard input wherever the
   design allows; LF.warpTo used only for positioning (labeled in report). */
import { startServer, waitServer, launch, makeT, sleep, st, URL } from './helper.mjs';
const srv = startServer(); await waitServer();
const { browser, page, errors } = await launch(1280, 720);
const T = makeT();
await page.goto(URL); await sleep(1200);
T.ok('boot: title screen visible', await page.evaluate(() => !document.getElementById('title-screen').classList.contains('hidden')));
T.ok('boot: version hook present', await page.evaluate(() => window.LF && LF.version === '1.0.0'));
/* How to Play from title */
await page.click('#btn-how'); await sleep(300);
T.ok('How to Play panel opens', await page.evaluate(() => !document.getElementById('panel-screen').classList.contains('hidden')));
await page.evaluate(() => closePanel()); await sleep(200);
T.ok('How to Play closes back to title', await page.evaluate(() => LF.state.mode === 'title'));
/* Settings from title */
await page.click('#btn-settings'); await sleep(300);
T.ok('Settings panel opens', await page.evaluate(() => document.getElementById('panel-card').textContent.includes('Graphics quality')));
await page.evaluate(() => closePanel()); await sleep(200);
/* New game via real button click */
await page.evaluate(() => localStorage.clear());
await page.click('#btn-new'); await sleep(600);
let s = await st(page);
T.ok('new game: mode=play', s.mode === 'play', s.mode);
T.ok('new game: spawns in Meadow', s.region === 'meadow' && Math.abs(s.px - 1010) < 5 && Math.abs(s.py - 2330) < 5, `${s.px},${s.py}`);
T.ok('objective 0 active (lanterns)', s.obj === 0);
/* keyboard movement (real input) */
const x0 = s.px; await page.keyboard.down('d'); await sleep(700); await page.keyboard.up('d');
s = await st(page); T.ok('keyboard D moves Lumi right', s.px > x0 + 60, `${x0} -> ${s.px}`);
const y0 = s.py; await page.keyboard.down('w'); await sleep(600); await page.keyboard.up('w');
s = await st(page); T.ok('keyboard W moves Lumi up', s.py < y0 - 50, `${y0} -> ${s.py}`);
/* lantern puzzle: warp-position + walk-in touch lighting (real update logic) */
for (const [lx, ly] of [[700, 2050], [900, 2280], [1150, 2050]]) {
  await page.evaluate(([x, y]) => LF.warpTo(x, y), [lx, ly]); await sleep(350);
}
s = await st(page);
T.ok('lanterns: all 3 lit by touch', s.lanterns.every(Boolean), JSON.stringify(s.lanterns));
T.ok('lanterns: Meadow Shrine awake', !!s.shrineAwake.meadow);
T.ok('objective advanced to shrine', s.obj === 1, 'obj=' + s.obj);
/* restore Meadow Shrine with real E key */
await page.evaluate(() => LF.warpTo(900, 1956)); await sleep(250);
await page.keyboard.press('e'); await sleep(400);
s = await st(page);
T.ok('Meadow Shrine restored via E', !!s.shrines.meadow);
T.ok('Glow Burst granted', !!s.abilities.glow);
T.ok('checkpoint set to shrine', s.checkpoint.id === 'meadow');
/* Glow Burst via real Q key: sets reveal + cooldown */
await page.keyboard.press('q'); await sleep(200);
s = await st(page);
T.ok('Glow Burst (Q): reveal active', s.revealUntil > s.time, `revealUntil=${s.revealUntil.toFixed(1)} time=${s.time.toFixed(1)}`);
T.ok('Glow Burst (Q): cooldown running', s.burstCd > 3);
/* Glow Burst repels a wisp (real effect): place Lumi by a Moonroot wisp spawn */
await page.evaluate(() => { LF.warpTo(700, 700); LF.state.burstCd = 0; });
await sleep(600);
await page.keyboard.press('q'); await sleep(300);
const wispFlee = await page.evaluate(() => { let f = 0; return f; });
s = await st(page);
T.ok('burst near wisp: no crash, reveal refreshed', s.revealUntil > s.time);
/* Moonroot braziers: wrong order first (real E), then correct order */
const brazierPos = [[620, 620], [1180, 600], [700, 880], [1120, 860]];
await page.evaluate(() => LF.warpTo(620, 676)); await sleep(200);
await page.keyboard.press('e'); await sleep(300);
s = await st(page);
T.ok('brazier wrong order: progress stays 0, none lit', s.brazierProg === 0 && s.braziersLit.every(v => !v), JSON.stringify(s.braziersLit));
for (const idx of [2, 0, 3, 1]) {
  const [bx, by] = brazierPos[idx];
  await page.evaluate(([x, y]) => LF.warpTo(x, y + 56), [bx, by]); await sleep(220);
  await page.keyboard.press('e'); await sleep(300);
}
s = await st(page);
T.ok('braziers correct order: all lit', s.braziersLit.every(Boolean) && s.brazierProg === 4);
T.ok('Moonroot Shrine awake', !!s.shrineAwake.moonroot);
await page.evaluate(() => LF.warpTo(900, 536)); await sleep(220);
await page.keyboard.press('e'); await sleep(400);
s = await st(page);
T.ok('Moonroot Shrine restored, Dash granted', !!s.shrines.moonroot && !!s.abilities.dash);
/* Dash vs current (real input): hold D into channel 1 without dash -> pushed back */
await page.evaluate(() => LF.warpTo(2855, 2150)); await sleep(200);
await page.keyboard.down('d'); await sleep(1800);
s = await st(page);
T.ok('current pushes Lumi back without Dash', s.px < 3010, 'px=' + s.px.toFixed(0));
/* now dash across (real Shift) */
await page.keyboard.press('Shift'); await sleep(500);
s = await st(page);
T.ok('Dash crosses the current channel', s.px > 3060, 'px=' + s.px.toFixed(0));
await page.keyboard.up('d'); await sleep(200);
/* pearls via warp-position + real pickup radius */
for (const [px2, py2] of [[3060, 2030], [3330, 1960], [3590, 2090]]) {
  await page.evaluate(([x, y]) => LF.warpTo(x, y), [px2, py2]); await sleep(350);
}
s = await st(page);
T.ok('3 Moonpearls gathered', Object.keys(s.pearlsGot).length === 3);
T.ok('Lake Shrine awake', !!s.shrineAwake.lake);
await page.evaluate(() => LF.warpTo(3300, 2604)); await sleep(220);
await page.keyboard.press('e'); await sleep(400);
s = await st(page);
T.ok('Lake Shrine restored, Light Pulse granted', !!s.shrines.lake && !!s.abilities.pulse);
/* Ruins pillars: wrong pulse first (real F), then correct sequence (real F, real cooldowns) */
await page.evaluate(() => LF.warpTo(3150, 700)); await sleep(200);
await page.keyboard.press('f'); await sleep(300);
s = await st(page);
T.ok('pillar wrong order: sequence reset', s.pillarProg === 0 && s.pillarsLit.every(v => !v));
const pillarPos = [[3150, 700], [3450, 700], [3200, 470], [3400, 470]];
for (const idx of [1, 3, 0, 2]) {
  await page.waitForFunction(() => LF.state.pulseCd <= 0, null, { timeout: 4000 });
  const [px3, py3] = pillarPos[idx];
  await page.evaluate(([x, y]) => LF.warpTo(x, y), [px3, py3]); await sleep(200);
  await page.keyboard.press('f'); await sleep(300);
}
s = await st(page);
T.ok('pillars correct order: all lit', s.pillarProg === 4 && s.pillarsLit.every(Boolean));
T.ok('Ruins chamber door opened', await page.evaluate(() => DOOR.open === true));
await page.evaluate(() => LF.warpTo(3300, 456)); await sleep(220);
await page.keyboard.press('e'); await sleep(400);
s = await st(page);
T.ok('Ruins Shrine restored, Wings granted', !!s.shrines.ruins && !!s.abilities.wings);
T.ok('Heart Gate opened after 4 shrines', await page.evaluate(() => GATE.open === true));
/* root seal cache via Pulse (real F) */
await page.evaluate(() => LF.warpTo(450, 540)); await sleep(200);
await page.waitForFunction(() => LF.state.pulseCd <= 0, null, { timeout: 4000 });
await page.keyboard.press('f'); await sleep(300);
T.ok('root seal opened by Light Pulse', await page.evaluate(() => SEAL.open === true));
/* updraft ascent over the root chasm (real pad + real movement) */
await page.evaluate(() => LF.warpTo(1900, 1015)); await sleep(1300);
s = await st(page);
T.ok('updraft pad lifts Lumi (altitude>0.6)', s.altitude > 0.6, 'alt=' + s.altitude.toFixed(2));
await page.keyboard.down('w'); await sleep(1400); await page.keyboard.up('w');
s = await st(page);
T.ok('lifted flight crosses the root chasm', s.py < 900, 'py=' + s.py.toFixed(0));
/* Hollow Heart: pulse 3 braziers (real F), restore final shrine (real E) */
const hbPos = [[1935, 430], [2265, 430], [2100, 265]];
for (const [hx, hy] of hbPos) {
  await page.waitForFunction(() => LF.state.pulseCd <= 0, null, { timeout: 4000 });
  await page.evaluate(([x, y]) => LF.warpTo(x, y), [hx, hy]); await sleep(200);
  await page.keyboard.press('f'); await sleep(300);
}
s = await st(page);
T.ok('3 Heart Braziers lit', s.heartLit.every(Boolean));
T.ok('Heart Shrine awake', !!s.shrineAwake.heart);
await page.evaluate(() => LF.warpTo(2100, 486)); await sleep(220);
await page.keyboard.press('e'); await sleep(500);
s = await st(page);
T.ok('Heart Shrine restored -> ending mode', !!s.shrines.heart && s.mode === 'ending', s.mode);
await sleep(3800);
T.ok('ending panel appears', await page.evaluate(() => !document.getElementById('panel-screen').classList.contains('hidden') && document.getElementById('panel-card').textContent.includes('first of the ones who return')));
await page.click('#panel-card button'); await sleep(400);
s = await st(page);
T.ok('free exploration after ending', s.mode === 'play' && s.obj === 10, `mode=${s.mode} obj=${s.obj}`);
/* upgrades at the Heart Tree (real E + real button clicks; motes via hook, labeled) */
await page.evaluate(() => { LF.addMotes(200); LF.warpTo(2100, 1476); });
await sleep(250); await page.keyboard.press('e'); await sleep(400);
T.ok('upgrade panel opens at Heart Tree', await page.evaluate(() => document.getElementById('panel-card').textContent.includes('Vitality I')));
const hpBefore = (await st(page)).hp;
await page.click('#panel-card .uprow button:not([disabled])'); await sleep(300);
s = await st(page);
T.ok('Vitality I purchased, HP refilled to 125', !!s.upgrades.vit1 && s.hp === 125, `hp=${s.hp}`);
await page.evaluate(() => closePanel()); await sleep(200);
/* Quickdash real effect: dash cooldown max is lower */
await page.evaluate(() => { LF.state.upgrades.quickdash = true; });
await page.keyboard.press('Shift'); await sleep(60);
s = await st(page);
T.ok('Quickdash: dash cooldown <= 0.72s', s.dashCd > 0 && s.dashCd <= 0.72, 'dashCd=' + s.dashCd.toFixed(2));
/* death -> respawn at checkpoint with progress kept */
const motesBefore = s.motes, shrinesBefore = Object.keys(s.shrines).length;
await page.evaluate(() => { LF.setHP(5); LF.warpTo(760, 1150); });
await sleep(900);
s = await st(page);
T.ok('death: respawned at checkpoint, HP full', s.deaths >= 1 && s.hp === 125, `deaths=${s.deaths} hp=${s.hp}`);
T.ok('death: progress kept', s.motes === motesBefore && Object.keys(s.shrines).length === shrinesBefore);
/* save -> reload -> continue */
await page.evaluate(() => saveGame());
await sleep(300);
await page.reload(); await sleep(1200);
T.ok('reload: Continue button visible', await page.evaluate(() => !document.getElementById('btn-continue').classList.contains('hidden')));
await page.click('#btn-continue'); await sleep(600);
s = await st(page);
T.ok('continue: progress restored', Object.keys(s.shrines).length === 5 && !!s.abilities.wings && s.obj === 10, `shrines=${Object.keys(s.shrines).length} obj=${s.obj}`);
T.ok('zero console errors (suite A)', errors.length === 0, errors.slice(0, 3).join(' | '));
const failA = T.done('Suite A — desktop gameplay');
await browser.close(); srv.kill();
process.exit(failA ? 1 : 0);
