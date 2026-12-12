// Fast, offline browser regressions. Run directly or via check.js.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const sizes = [[320,568], [360,640], [390,844], [568,320], [667,375], [844,390], [640,800], [1366,768]];
async function controls(browser, file){
  const page = await browser.newPage({ reducedMotion: 'reduce', hasTouch: true });
  page.setDefaultTimeout(5000);
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.route('**/fonts.g*/**', r => r.abort());
  // Capture the native context so the pause test checks actual sound processing.
  await page.addInitScript(() => {
    if (window.AudioContext) window.AudioContext = class extends AudioContext { constructor(){ super(); window.audio = this; } };
  });
  await page.goto(pathToFileURL(file).href);
  for (const [width, height] of sizes){
    await page.setViewportSize({ width, height });
    const bad = await page.evaluate(() => {
      const problems = new Set(), tabs = document.querySelectorAll('.tab');
      if (tabs.length !== 10) problems.add('expected ten programs');
      for (const tab of tabs){
        tab.click();
        for (const type of ['style', 'move']){
          const group = [...document.querySelectorAll('[data-' + type + ']:not([hidden])')];
          if (!group.length || group.some(b => b.dataset.tab !== tab.dataset.tab)) problems.add(tab.textContent + ' ' + type);
        }
        for (let i = 0; i < 2; i++){
          document.querySelector('#sound').click();
          const box = s => document.querySelector(s).getBoundingClientRect();
          if (box('#tempo').right > box('#sound').left) problems.add('tempo overlaps sound');
          for (const b of document.querySelectorAll('button, input, canvas')){
            if (!b.offsetWidth) continue;
            const r = b.getBoundingClientRect();
            if (r.top < 0 || r.left < 0 || r.bottom > innerHeight + 1 || r.right > innerWidth + 1 ||
                b.scrollWidth > b.clientWidth + 1) problems.add(b.id || b.textContent);
          }
        }
      }
      return [...problems];
    });
    assert.deepEqual(bad, [], width + 'x' + height + ' controls: ' + bad.join(', '));
  }
  await page.locator('#start').press('Enter');
  const waitFor = condition => page.waitForFunction(condition, null, { timeout: 5000 });
  await waitFor(() => window.audio?.state === 'running' && document.querySelector('.dots .on'));
  await page.locator('#pause').tap();
  await waitFor(() => audio.state === 'suspended');
  await page.locator('#sound').tap();
  assert.equal(await page.locator('#sound').getAttribute('aria-pressed'), 'false');
  await page.setViewportSize({ width: 390, height: 844 });
  await waitFor(() => {
    const cv = document.querySelector('#cv');
    return cv.width < 390 && cv.getContext('2d').getImageData(10, 10, 1, 1).data[3] > 0;
  });
  assert.equal(await page.evaluate(() => audio.state), 'suspended', 'mute or resize woke a paused show');
  await page.locator('#pause').press('Space');
  await waitFor(() => audio.state === 'running');
  await page.locator('#sound').tap();
  assert.equal(await page.locator('#sound').textContent(), 'Sound on');
  // A device without Web Audio should still show the dancer.
  await page.addInitScript(() => { window.AudioContext = window.webkitAudioContext = undefined; });
  await page.reload();
  await page.locator('#start').tap();
  await waitFor(() => document.querySelector('#sound').disabled && document.querySelector('.dots .on'));
  await page.close();
  assert.deepEqual(errors, []);
}

// Insert observers into an in-memory copy of the page only. Run the real frame,
// scheduler, synth and Canvas drawing code against an explicitly stepped clock.
function observe(){
  let ms = 0, pump, raf;
  performance.now = () => ms;
  window.requestAnimationFrame = cb => { raf = cb; return 1; };
  window.setInterval = cb => { pump = cb; return 1; };
  window.AudioContext = class extends AudioContext {
    get currentTime(){ return ms / 1000; }
    get state(){ return 'running'; }
  };
  const steps = [], chords = [], kicks = [], play = playStep, voice = lead, drum = kick;
  kick = (...args) => { kicks.push(args[0]); drum(...args); };
  playStep = (n,t,spb) => { steps.push({n,t,spb}); play(n,t,spb); };
  lead = (...args) => { if (args[3] === 'strings' && args[4] === .05) chords.push(args[0]); voice(...args); };
  // Check the actual knees and ankles after inverse kinematics and the canvas
  // transform. The isolated motion traces only contain target ankles.
  let knee = -Infinity, left = NaN, support = Infinity, head, ankles;
  const limb = cap, draw = drawDancer, rect = ctx.fillRect.bind(ctx);
  ctx.fillRect = (x,y,w,h) => { if (y === FLOOR - 10 && h === 22) left = x; rect(x,y,w,h); };
  drawDancer = (p,x,y) => {
    const j = skeleton(p,0).head;
    head = [x + D.SCALE * j[0], y - D.SCALE * j[1]];
    ankles = [];
    draw(p,x,y);
  };
  cap = (x,y,r,u,v,s,color) => {
    if (color === LEGC && (s === 7.2 || s === 5.6)){
      const m = ctx.getTransform(), scale = dpr * S;
      const X = (m.a * u + m.c * v + m.e) / scale - ox / S, Y = (m.b * u + m.d * v + m.f) / scale - FLOOR;
      if (s === 7.2){ if (phase === 'move') knee = Math.max(knee, Y + s * Math.hypot(m.b, m.d) / scale); }
      else {
        if (phase === 'move' && Y > -12) support = Math.min(support, X - left);
        ankles.push([X,Y]);
      }
    }
    limb(x,y,r,u,v,s,color);
  };
  window.sim = {
    click(selector){ document.querySelector(selector).click(); },
    tempo(v){ $('tempo').value = v; $('tempo').dispatchEvent(new Event('input')); },
    run(frames, fps = 60, paint = true){
      for (let i = 0; i < frames; i++){ ms += 1000 / fps; if (paint) raf(ms); else pump(); }
      return { beat, bpm, style: sec.style, move: moveName, mode, autoDJ, head, ankles, knee, support };
    },
    steps, chords, kicks
  };
}

async function playback(browser, file){
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  const html = fs.readFileSync(file, 'utf8').replace(/<link[^>]+>/g, '')
    .replace('window.ceoDanceSelfTest = selfTest;', '$&\n(' + observe.toString() + ')();');
  async function fresh(selector){
    await page.goto('about:blank');
    await page.setContent(html);
    await page.evaluate(s => { sim.run(1); sim.click(s); }, selector);
  }
  const run = (n, fps = 60, paint = true) => page.evaluate(a => sim.run(...a), [n, fps, paint]);
  const near = (x, y, why) => assert(Math.abs(x-y) < .001, why + ' got ' + x + ', expected ' + y);
  for (const fps of [10, 30, 60]){
    await fresh('#start');
    near((await run(fps * 2, fps)).beat, 4.2, fps + ' fps clock');
    const ids = await page.evaluate(() => sim.steps.map(s => s.n));
    assert.deepEqual(ids, Array.from({ length: ids.length }, (_, i) => i), 'missing or repeated steps');
    assert(ids.length >= 17, 'count-in or downbeat missing');
  }
  await fresh('#start');
  await page.evaluate(() => document.querySelector('[data-style=house]').focus());
  await run(1120, 32, false);
  await run(2);
  assert.equal(await page.evaluate(() => document.activeElement.dataset.style), 'house', 'Auto DJ stole keyboard focus');
  await fresh('#skipdj');
  assert.equal((await run(1)).style, 'techno');
  await fresh('#autodj');
  assert.equal((await run(1)).autoDJ, false);
  await fresh('#automix');
  assert.equal((await run(1)).mode, 'bounce');
  await fresh('#skipmix');
  assert.equal((await run(90, 25)).move, 'floss');
  await page.evaluate(() => { sim.click('[data-style=techno]'); sim.click('[data-move=robot]'); sim.run(1); });
  assert.match(await page.locator('#cue:visible').textContent(), /Techno/);
  await page.evaluate(() => sim.click('#encore'));
  const encore = await run(90, 25);
  assert.deepEqual([encore.style, encore.bpm, encore.move], ['techno', 130, 'robot'], 'Encore dropped a queued selection');

  // The live build used to layer extra kicks over Disco near the loop point.
  // Follow two complete phrases, including the four beats of count-in.
  await fresh('[data-style=disco]');
  const disco = await run(1350, 40, false);
  assert.equal(disco.style, 'disco');
  const kicks = await page.evaluate(() => sim.kicks);
  assert.equal(kicks.length, 4 + 2 * 32, 'Disco lost or doubled a kick');
  kicks.forEach((t, i) => near(t - kicks[0], i * .5, 'Disco beat ' + i));

  for (const style of ['mountain','sirtaki']){
    await fresh('[data-style=' + style + ']');
    const initial = (await run(1)).bpm;
    assert((await run(100, 25)).bpm > initial, style + ' failed to accelerate');
    await page.evaluate(() => sim.tempo(70));
    assert.equal((await run(25, 25)).bpm, 70, style + ' ignored manual tempo');
  }
  // No painting for the transition. The audio scheduler must keep playing.
  await fresh('[data-style=slap]');
  await page.evaluate(() => sim.click('#autodj'));
  const waltz = await run(620, 33, false);
  assert.equal(waltz.style, 'waltz');
  const { steps, chords } = await page.evaluate(() => ({ steps: sim.steps, chords: sim.chords }));
  assert(steps.every((s,i) => s.n === i), 'step lost at a tempo change');
  near(steps[144].spb, 1, 'incoming Waltz tempo');
  near(chords[0] - steps[144].t, 1/3, 'Waltz offbeat');
  near(waltz.beat, 36 + (620 / 33 - 36 * 60 / 124), 'remaining time uses incoming tempo');

  // In the 400-unit scene, a control change must not flip the figure from
  // one side to the other in a frame. Test both sides of the inverted pose.
  for (const [start, index, target] of [['move=bounce',216,'headspin'],['style=hiphop',456,'windmill'],['move=headspin',300,'bounce']]){
    await fresh('[data-' + start + ']');
    const result = await page.evaluate(({index, target}) => {
      sim.tempo(120);
      let prev = sim.run(index), maxHead = 0, maxAnkle = 0;
      sim.click(target === 'windmill' ? '#skipmix' : '[data-move=' + target + ']');
      const distance = (p,q) => Math.hypot(p[0]-q[0], p[1]-q[1]);
      for (let i=0; i<40; i++){
        const p = sim.run(1);
        if (target === 'bounce' || i >= 20){
          maxHead = Math.max(maxHead, distance(p.head, prev.head));
          if (p.ankles.length !== 2) throw new Error('Missing rendered ankles');
          // The drawing order can reverse on turns. Compare the two closest pairings.
          const gap = i => Math.max(distance(p.ankles[0],prev.ankles[i]), distance(p.ankles[1],prev.ankles[1-i]));
          maxAnkle = Math.max(maxAnkle, Math.min(gap(0),gap(1)));
        }
        prev = p;
      }
      return { maxHead, maxAnkle, move: prev.move };
    }, { index, target });
    assert.equal(result.move, target);
    assert(result.maxHead < 30 && result.maxAnkle < 50, 'abrupt entry ' + JSON.stringify(result));
  }
  // Play a whole Auto DJ rotation at ten rendered frames per second. The audio
  // timer still fires between frames, including during both accelerating styles.
  await fresh('#start');
  const rotation = await page.evaluate(() => {
    const count = ceoDanceLab.styles().length, seen = new Set();
    let state;
    for (let i = 0; i < count * 400; i++){
      sim.run(3,40,false);
      state = sim.run(1,40);
      seen.add(state.style);
      if (![state.beat, ...state.head, ...state.ankles.flat()].every(Number.isFinite)) throw new Error('Invalid pose in ' + state.style);
      if (state.beat >= 4 + count * 32) break;
    }
    const continuous = sim.steps.every((s,i) => s.n === i && (!i || s.t > sim.steps[i-1].t));
    return { count, played: seen.size, last: state.style, continuous, steps: sim.steps.length };
  });
  assert.equal(rotation.played, rotation.count);
  assert.equal(rotation.last, 'house');
  assert(rotation.continuous && rotation.steps >= 16 + 128 * rotation.count, 'gap or overlap in full Auto DJ rotation');

  for (const move of ['worm', 'leap']){
    await fresh('[data-move=' + move + ']');
    await page.evaluate(() => sim.tempo(120));
    const result = await run(680);
    assert(Number.isFinite(result.knee) && result.knee < 1, move + ' knee through floor by ' + result.knee);
    assert(Number.isFinite(result.support) && result.support >= 0, move + ' ankle beyond platform by ' + -result.support);
  }
  await page.close();
  assert.deepEqual(errors, []);
}

module.exports = async (browser, file) => {
  await controls(browser, file);
  await playback(browser, file);
  console.log('Playback passed. Eight viewports, touch and keyboard, pause, tempo, count-in, Auto DJ, Encore and floorwork.');
};
if (require.main === module) (async () => {
  const browser = await require('playwright').chromium.launch({args: ['--autoplay-policy=no-user-gesture-required']});
  try { await module.exports(browser, path.resolve(__dirname, '../../dance/index.html')); }
  finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
