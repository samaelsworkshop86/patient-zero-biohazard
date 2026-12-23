// [JOHNNY FIVE] Loader regression test (Aaron Dec 23 recovery):
// selection lock held until the awaited engine transition finishes,
// visible menu errors on script/engine failure, direct
// ?zone=military&play=1 deep link, campaign menu hidden zones.
// Loads the ACTUAL engine/core.js, zones/mock.js, engine/shell.js in a
// window-like VM with DOM/THREE/WebGL stubbed and fake zone defs
// injected as the CityZone/MilitaryZone globals (the real zone files
// are frozen for this piece and need a real browser to build).
// Honest limit: stubbed WebGL is NOT a real Chromium/phone/GPU run.
// Run: node tests/military-loader.test.js
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const sleep = ms => new Promise(r => setTimeout(r, ms));

function makeClassList(initial) {
  const set = new Set(initial || []);
  return {
    add: c => set.add(c), remove: c => set.delete(c),
    contains: c => set.has(c),
    toggle: (c, force) => { if (force === undefined) force = !set.has(c); force ? set.add(c) : set.delete(c); return force; }
  };
}
function makeElement(id, classes) {
  return {
    id, textContent: '', disabled: false, listeners: {},
    classList: makeClassList(classes),
    addEventListener(type, fn) { (this.listeners[type] = this.listeners[type] || []).push(fn); },
    removeEventListener(type, fn) { this.listeners[type] = (this.listeners[type] || []).filter(f => f !== fn); },
    // Real browsers do not fire click on a disabled button.
    click() { if (this.disabled) return; (this.listeners.click || []).forEach(fn => fn({})); }
  };
}

const IDS = ['c', 'status', 'diag', 'a', 'b', 'r', 'f', 'recover', 'pause',
  'city', 'residential', 'military', 'campaign', 'camp-city', 'camp-residential',
  'camp-military', 'camp-biocorp', 'camp-city-sub', 'camp-residential-sub',
  'camp-military-sub', 'camp-status', 'camp-next', 'camp-again', 'camp-menu',
  'campReset', 'camp-win-title', 'camp-win-msg', 'camp-next-sub',
  'camp-again-sub', 'zoneMount', 'btnStart', 'startOverlay'];

function boot(opts) {
  opts = opts || {};
  const elements = {};
  for (const id of IDS) elements[id] = makeElement(id,
    ['camp-residential', 'camp-military', 'camp-biocorp', 'camp-next'].includes(id) ? ['hidden'] : []);
  elements.c.getContext = () => ({});
  elements.zoneMount.querySelectorAll = () => [];
  const card = makeElement('camp-card');
  elements.campaign.querySelector = sel => (sel === '.camp-card' ? card : null);
  let startClicks = 0;
  elements.btnStart.addEventListener('click', () => {
    startClicks++; elements.startOverlay.classList.add('hidden');
  });

  class Color { constructor(c) { this.c = c; } }
  class Geometry { dispose() {} }
  class MeshBasicMaterial { dispose() {} }
  class Mesh { constructor(g, m) { this.geometry = g; this.material = m; this.rotation = { x: 0, y: 0 }; } }
  class Scene {
    constructor() { this.background = null; this.fog = null; this.children = []; }
    add(o) { this.children.push(o); }
    remove(o) { this.children = this.children.filter(c => c !== o); }
  }
  class WebGLRenderer {
    constructor() {
      this.info = { render: { calls: 1, triangles: 12 }, memory: { geometries: 1, textures: 0 } };
      this.shadowMap = { enabled: false, type: 0, autoUpdate: true, needsUpdate: false };
      this.toneMapping = 0; this.toneMappingExposure = 1; this.outputColorSpace = 'srgb';
      this._pixelRatio = 1;
    }
    setPixelRatio(v) { this._pixelRatio = v; }
    getPixelRatio() { return this._pixelRatio; }
    setSize() {} dispose() {} render() {}
  }
  const THREE = {
    Color, Scene, WebGLRenderer, Mesh, MeshBasicMaterial,
    BoxGeometry: class extends Geometry {}, SphereGeometry: class extends Geometry {},
    PerspectiveCamera: class {
      constructor(fov, aspect, near, far) {
        this.fov = fov; this.aspect = aspect; this.near = near; this.far = far;
        this.position = { x: 0, y: 0, z: 0, set(x, y, z) { this.x = x; this.y = y; this.z = z; } };
      }
      lookAt() {} updateProjectionMatrix() {}
    }
  };

  const appendedScripts = []; const scriptSrcs = [];
  const head = {
    appendChild(sc) {
      sc.parentNode = head; appendedScripts.push(sc); scriptSrcs.push(sc.src);
      if (opts.scriptBehavior === 'error')
        setTimeout(() => sc.onerror && sc.onerror(new Error('network')), 0);
      return sc;
    },
    removeChild(sc) {
      const i = appendedScripts.indexOf(sc);
      if (i >= 0) appendedScripts.splice(i, 1);
      sc.parentNode = null;
    }
  };
  const windowListeners = {};
  const store = Object.assign({}, opts.localStorage || {});
  const sandbox = {
    console, performance, setTimeout, clearTimeout, setInterval, clearInterval, AbortController,
    THREE,
    document: {
      hidden: false, listeners: {}, head,
      body: { classList: makeClassList() },
      getElementById: id => elements[id] || null,
      createElement: tag => ({ tagName: tag, src: '', parentNode: null, onload: null, onerror: null }),
      addEventListener(type, fn) { (this.listeners[type] = this.listeners[type] || []).push(fn); },
      removeEventListener(type, fn) { this.listeners[type] = (this.listeners[type] || []).filter(f => f !== fn); },
      querySelectorAll(sel) { return sel === 'button' ? IDS.map(id => elements[id]) : []; }
    },
    innerWidth: 800, innerHeight: 600, devicePixelRatio: 2,
    location: { search: opts.search || '' },
    localStorage: {
      getItem: k => (k in store ? store[k] : null),
      setItem: (k, v) => { store[k] = String(v); }
    },
    AudioContext: class { constructor() { this.state = 'running'; } async suspend() { this.state = 'suspended'; } },
    addEventListener(type, fn) { (windowListeners[type] = windowListeners[type] || []).push(fn); },
    removeEventListener(type, fn) { windowListeners[type] = (windowListeners[type] || []).filter(f => f !== fn); },
    requestAnimationFrame() { return 42; },
    cancelAnimationFrame() {}
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  Object.assign(sandbox, opts.globals || {});
  vm.createContext(sandbox);
  for (const file of ['engine/core.js', 'zones/mock.js', 'engine/shell.js'])
    vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8'), sandbox, { filename: file });
  return { sandbox, elements, appendedScripts, scriptSrcs, startClicks: () => startClicks };
}

async function main() {
  // Static: cache-bust m everywhere, no stale l, military wired, hidden defaults.
  const indexHtml = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const shellSrc = fs.readFileSync(path.join(root, 'engine/shell.js'), 'utf8');
  assert.ok(!indexHtml.includes('20261223l') && !shellSrc.includes('20261223l'), 'no stale cache-bust l');
  for (const src of ['engine/core.js', 'zones/mock.js', 'zones/city.js',
                     'zones/residential.js', 'zones/military.js', 'engine/shell.js'])
    assert.ok(indexHtml.includes(src + '?v=20261223m'), src + ' cache-bust m');
  assert.ok(shellSrc.includes("'?v=20261223m'"), 'lazy zone script cache-bust m');
  for (const id of ['camp-residential', 'camp-military', 'camp-biocorp'])
    assert.ok(indexHtml.includes('class="zone-btn hidden" id="' + id + '"'), id + ' hidden by default');
  assert.ok(indexHtml.includes('PatientZeroShell'), 'visible boot-failure fallback in index');
  const militarySrc = fs.readFileSync(path.join(root, 'zones/military.js'), 'utf8');
  assert.ok(militarySrc.includes('root.MilitaryZone'), 'military.js defines MilitaryZone global');

  // 1) Player menu: only City visible/enabled; locked zones hidden+disabled.
  {
    const { sandbox, elements } = boot({ search: '' });
    await sleep(20);
    assert.equal(sandbox.PatientZeroCampaign.visibleZones().join(','), 'city');
    assert.ok(!elements['camp-city'].classList.contains('hidden'));
    assert.equal(elements['camp-city'].disabled, false);
    for (const id of ['camp-residential', 'camp-military', 'camp-biocorp'])
      assert.ok(elements[id].classList.contains('hidden'), id + ' hidden for player');
    assert.equal(elements['camp-residential'].disabled, true);
    assert.equal(elements['camp-military'].disabled, true);
    assert.ok(!elements.campaign.classList.contains('hidden'), 'menu shown at boot');
    await sandbox.PatientZeroShell.shutdown();
  }
  // 1b) City complete: Residential appears, Military/BioCorp stay hidden.
  {
    const { sandbox, elements } = boot({
      search: '', localStorage: { pz_campaign_v15: JSON.stringify({ city: true }) } });
    await sleep(20);
    assert.equal(sandbox.PatientZeroCampaign.visibleZones().join(','), 'city,residential');
    assert.ok(!elements['camp-residential'].classList.contains('hidden'));
    assert.equal(elements['camp-residential'].disabled, false);
    assert.ok(elements['camp-military'].classList.contains('hidden'), 'military still hidden');
    await sandbox.PatientZeroShell.shutdown();
  }

  // 2) Direct ?zone=military&play=1: lock + menu held through the whole
  //    awaited transition; rival taps/loads cannot queue; auto-start
  //    clicks btnStart exactly once, only after the zone is active.
  {
    let release; const gate = new Promise(r => { release = r; });
    let militaryBuilds = 0, cityBuilds = 0;
    const { sandbox, elements, startClicks } = boot({
      search: '?zone=military&play=1',
      globals: {
        MilitaryZone: { id: 'military', hidesShellUi: true, drivesRender: true,
          build: async () => { militaryBuilds++; await gate; },
          diagnostics: () => ({ demo: true }) },
        CityZone: { id: 'city', hidesShellUi: true,
          build: () => { cityBuilds++; }, diagnostics: () => ({ demo: true }) }
      } });
    const shell = sandbox.PatientZeroShell;
    await sleep(30);
    assert.equal(militaryBuilds, 1, 'direct link started military build');
    assert.equal(shell.engine.state, 'loading');
    assert.equal(shell.diagnostics().zoneSelecting, 'military', 'lock held during transition');
    assert.ok(!elements.campaign.classList.contains('hidden'), 'menu stays visible until load finishes');
    assert.match(elements['camp-status'].textContent, /Loading military/);
    for (const id of ['camp-city', 'camp-next', 'camp-again', 'camp-menu', 'campReset', 'city', 'a'])
      assert.equal(elements[id].disabled, true, id + ' disabled during load');
    assert.equal(shell.queue.pending, 1);
    elements['camp-city'].click(); // disabled: no-op for a player tap
    assert.equal(await shell.loadZoneById('city'), null, 'rival load refused while locked');
    assert.equal(cityBuilds, 0, 'city never queued behind military');
    assert.equal(shell.queue.pending, 1, 'still exactly one transition pending');
    await sleep(230); // > one auto-start interval tick
    assert.equal(startClicks(), 0, 'play=1 does not auto-start before zone is active');
    assert.equal(shell.diagnostics().zoneSelecting, 'military', 'lock still held');
    release();
    await sleep(30);
    assert.equal(shell.currentZoneId(), 'military');
    assert.equal(shell.engine.state, 'active');
    assert.equal(shell.diagnostics().zoneSelecting, null, 'lock released after transition');
    assert.ok(elements.campaign.classList.contains('hidden'), 'menu hidden once zone active');
    assert.equal(elements['camp-city'].disabled, false, 'buttons re-enabled after load');
    assert.ok(elements['camp-military'].classList.contains('hidden'),
      'direct link does not unhide locked military in player menu');
    assert.equal(elements['camp-military'].disabled, true, 'locked military stays disabled in menu');
    await sleep(250);
    assert.equal(startClicks(), 1, 'play=1 auto-started exactly once');
    assert.ok(elements.startOverlay.classList.contains('hidden'), 'intro overlay dismissed');
    await sleep(250);
    assert.equal(startClicks(), 1, 'auto-start does not re-click');
    await shell.shutdown();
  }

  // 3) Direct ?zone=city without play=1: zone loads, intro NOT auto-started.
  {
    const { sandbox, elements, startClicks } = boot({
      search: '?zone=city',
      globals: { CityZone: { id: 'city', hidesShellUi: true,
        build: () => {}, diagnostics: () => ({ demo: true }) } } });
    await sleep(30);
    assert.equal(sandbox.PatientZeroShell.currentZoneId(), 'city');
    assert.ok(elements.campaign.classList.contains('hidden'));
    await sleep(250);
    assert.equal(startClicks(), 0, 'no play=1, no auto-start');
    await sandbox.PatientZeroShell.shutdown();
  }

  // 4) Engine build failure: menu reopens with VISIBLE error, lock
  //    released, retry works; shell.load rejects; dev Fail button is
  //    fire-and-forget safe (no unhandled rejection).
  {
    let builds = 0;
    const { sandbox, elements } = boot({
      search: '',
      globals: { CityZone: { id: 'city', hidesShellUi: true,
        build: () => { builds++; throw new Error('city build exploded'); },
        diagnostics: () => ({ demo: true }) } } });
    const shell = sandbox.PatientZeroShell;
    await sleep(20);
    elements['camp-city'].click();
    await sleep(30);
    assert.equal(builds, 1);
    assert.ok(!elements.campaign.classList.contains('hidden'), 'menu visible after failure');
    assert.match(elements['camp-status'].textContent, /ERROR:.*city build exploded/);
    assert.equal(shell.diagnostics().zoneSelecting, null, 'lock released after failure');
    assert.equal(elements['camp-city'].disabled, false, 'retry tap enabled');
    assert.equal(shell.currentZoneId(), null);
    assert.equal(shell.engine.state, 'idle');
    await assert.rejects(shell.load(sandbox.MockZones.Fail), /intentional partial-build failure/,
      'shell.load surfaces failure to awaiting callers');
    assert.match(elements.status.textContent, /Rollback/);
    elements.f.click(); await sleep(30); // safeLoad: must not crash process
    assert.match(elements.status.textContent, /Rollback/);
    elements['camp-city'].click(); await sleep(30);
    assert.equal(builds, 2, 'retry after visible error re-attempts the load');
    assert.match(elements['camp-status'].textContent, /ERROR:.*city build exploded/);
    await shell.shutdown();
  }

  // 5) Zone script fetch failure (dev menu): visible error, lock
  //    released, failed script dropped so retry re-fetches at cache-bust m.
  {
    const { sandbox, elements, appendedScripts, scriptSrcs } = boot({
      search: '?dev=1', scriptBehavior: 'error' });
    const shell = sandbox.PatientZeroShell;
    await sleep(30);
    assert.equal(shell.currentZoneId(), 'mock-a', 'dev boot loads mock A');
    assert.equal(sandbox.PatientZeroCampaign.visibleZones().join(','),
      'city,residential,military,biocorp', 'dev mode shows all zones');
    elements['camp-residential'].click();
    await sleep(30);
    assert.equal(appendedScripts.length, 0, 'failed script element dropped');
    assert.deepEqual(scriptSrcs, ['zones/residential.js?v=20261223m'], 'lazy fetch at cache-bust m');
    assert.ok(!elements.campaign.classList.contains('hidden'), 'menu reopened on script failure');
    assert.match(elements['camp-status'].textContent,
      /ERROR: residential script failed to load/);
    assert.equal(shell.diagnostics().zoneSelecting, null);
    assert.equal(elements['camp-residential'].disabled, false, 'retry enabled in dev');
    elements['camp-residential'].click();
    await sleep(30);
    assert.equal(scriptSrcs.length, 2, 'retry re-fetches the zone script');
    assert.match(elements['camp-status'].textContent, /ERROR: residential script failed/);
    await shell.shutdown();
  }

  console.log('MILITARY LOADER TESTS PASS (stubbed DOM/WebGL, fake zone defs): ' +
    'cache-bust 20261223m, player hidden zones + unlock progression, ' +
    '?zone=military&play=1 lock/menu held through awaited transition with rival load refused, ' +
    'single auto-start after active, ?zone=city without play=1 leaves intro, ' +
    'engine + script failures reopen menu with visible ERROR and allow retry. ' +
    'NOT a real Chromium/phone run; real zone builds not exercised.');
}
main().catch(error => { console.error(error); process.exitCode = 1; });
