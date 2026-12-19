import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const pkg = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
const host = await import('../index.js');
assert.equal(pkg.name, 'dsh-ascii-cursor-trail');
assert.equal(host.Config.dict.size.meta.default, 1, 'size should default to 100%');
assert.equal(host.Config.dict.opacity.meta.default, 0.5, 'opacity should default to 50%');
assert.equal(host.Config.dict.size.meta.volatile, true, 'size should be synced live');
assert.equal(host.Config.dict.opacity.meta.volatile, true, 'opacity should be synced live');

const listeners = { window: new Map(), document: new Map(), html: new Map() };
const motionListeners = new Set();
const rafs = new Map();
const drawn = [];
let now = 1000;
let nextRaf = 1;
let resizeObserver;

const context = {
  globalAlpha: 1,
  fillStyle: '',
  font: '',
  textAlign: '',
  textBaseline: '',
  transform: [],
  setTransform(...args) { this.transform = args; },
  clearRect() {},
  fillText(text, x, y) {
    drawn.push({
      text,
      alpha: this.globalAlpha,
      fill: this.fillStyle,
      font: this.font,
      transform: [...this.transform],
    });
  },
};

const canvas = {
  width: 0,
  height: 0,
  getBoundingClientRect: () => ({ left: 0, top: 0, width: 1000, height: 600 }),
  getContext: () => context,
};
const probe = { style: { color: '' } };
const resolvedColors = {
  'var(--dsw-alias-brand-primary)': 'rgb(10, 120, 250)',
  'var(--dsw-alias-label-primary)': 'rgb(30, 40, 50)',
  'var(--dsw-alias-label-secondary)': 'rgb(100, 110, 120)',
};

const motionQuery = {
  matches: false,
  addEventListener(type, fn) { if (type === 'change') motionListeners.add(fn); },
  removeEventListener(type, fn) { if (type === 'change') motionListeners.delete(fn); },
};

function addListener(bucket) {
  return (type, fn) => {
    const map = listeners[bucket];
    if (!map.has(type)) map.set(type, new Set());
    map.get(type).add(fn);
  };
}
function removeListener(bucket) {
  return (type, fn) => listeners[bucket].get(type)?.delete(fn);
}

globalThis.window = {
  __ModuleLoader__: {
    load(entry) { globalThis.loadedEntry = entry; },
  },
  devicePixelRatio: 1,
  matchMedia: () => motionQuery,
  getComputedStyle: (element) => element === probe
    ? { color: resolvedColors[element.style.color] || '' }
    : ({
      getPropertyValue(name) {
        return {
          '--dsw-alias-brand-primary': 'var(--brand)',
          '--dsw-alias-label-primary': 'var(--primary)',
          '--dsw-alias-label-secondary': 'var(--secondary)',
          '--dsh-font-family-code': '"Cascadia Code", Consolas, monospace',
        }[name] || '';
      },
    }),
  addEventListener: addListener('window'),
  removeEventListener: removeListener('window'),
};
globalThis.document = {
  hidden: false,
  body: {},
  documentElement: {
    addEventListener: addListener('html'),
    removeEventListener: removeListener('html'),
  },
  addEventListener: addListener('document'),
  removeEventListener: removeListener('document'),
};
globalThis.requestAnimationFrame = (callback) => {
  const id = nextRaf++;
  rafs.set(id, callback);
  return id;
};
globalThis.cancelAnimationFrame = (id) => { rafs.delete(id); };
globalThis.ResizeObserver = class {
  constructor(callback) { this.callback = callback; resizeObserver = this; }
  observe() {}
  disconnect() { this.disconnected = true; }
};
Object.defineProperty(globalThis, 'performance', { value: { now: () => now }, configurable: true });

function createSyncedRef(initial) {
  let value = initial;
  const subscribers = new Set();
  return {
    get: () => value,
    getSnapshot: () => value,
    subscribe(listener) {
      subscribers.add(listener);
      return () => subscribers.delete(listener);
    },
    set(next) {
      value = next;
      for (const listener of [...subscribers]) listener();
    },
    listenerCount: () => subscribers.size,
  };
}
const sizeRef = createSyncedRef(1);
const opacityRef = createSyncedRef(0.5);

const originalRandom = Math.random;
let seed = 0x12345678;
Math.random = () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let value = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
  return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
};

let effect;
let refCalls = 0;
await import('../client.js');
const entry = globalThis.loadedEntry;
assert.equal(entry.id, pkg.name, 'client module id should equal the package name');

const fakeReact = {
  createElement: (type, props, ...children) => ({ type, props, children }),
  useRef: () => ({ current: ++refCalls === 1 ? canvas : probe }),
  useEffect: (fn) => { effect = fn; },
  useState: (initial) => [initial, () => {}],
};
const plugin = entry.factory((name) => {
  assert.equal(name, 'react');
  return fakeReact;
});
assert.deepEqual(plugin.inject, ['slots', 'locale']);

const registrations = [];
const lifecycle = [];
const disposedSlots = [];
let localeRegistration;
const fakeContext = {
  effect(fn, label) {
    const dispose = fn();
    if (typeof dispose === 'function') lifecycle.push({ dispose, label });
    return dispose;
  },
  locale: {
    register(ns, dictionaries) {
      localeRegistration = { ns, dictionaries, disposed: false };
      return () => { localeRegistration.disposed = true; };
    },
  },
  slots: {
    inject(name, callback) {
      const dispose = callback();
      return () => {
        disposedSlots.push(name);
        if (typeof dispose === 'function') dispose();
      };
    },
    register(options, component) {
      const registration = { options, component };
      registrations.push(registration);
      return () => {};
    },
  },
};
plugin.apply(fakeContext, { size: sizeRef, opacity: opacityRef });
assert.equal(registrations.length, 2, 'the trail and its settings page should both register');
const overlay = registrations.find(item => item.options.name === 'shell.overlay');
const settings = registrations.find(item => item.options.name === 'plugins.row.config');
assert.ok(overlay);
assert.ok(settings);
assert.equal(overlay.options.id, 'ascii-cursor-trail');
assert.ok(overlay.options.order < 0, 'effect should paint below the other shell overlays');
assert.equal(settings.options.key, 'dsh-ascii-cursor-trail#ascii-cursor-trail');
assert.equal(settings.options.locale, 'asciiCursorTrailSettings');
assert.equal(typeof settings.component, 'function');

assert.equal(localeRegistration.ns, 'asciiCursorTrailSettings');
for (const language of ['ru', 'en', 'zh']) {
  assert.ok(localeRegistration.dictionaries[language], `missing settings translations: ${language}`);
  for (const key of ['size', 'opacity', 'save', 'discard', 'saved', 'failed']) {
    assert.ok(localeRegistration.dictionaries[language][key], `missing ${language}.${key}`);
  }
}

const injected = overlay.options.inject();
assert.equal(injected.configSize, sizeRef);
assert.equal(injected.configOpacity, opacityRef);
const tree = overlay.component(injected);
assert.equal(tree.type, 'div');
assert.equal(tree.props['data-ascii-cursor-trail'], '');
assert.equal(tree.props['aria-hidden'], true);
assert.equal(tree.props.style.pointerEvents, 'none');
assert.equal(tree.children[0].type, 'canvas');
assert.equal(tree.children[0].props.style.pointerEvents, 'none');
assert.equal(tree.children[1].type, 'span');
assert.equal(tree.children[1].props['aria-hidden'], true);

const cleanup = effect();
assert.equal(canvas.width, 1000);
assert.equal(canvas.height, 600);
assert.equal(sizeRef.listenerCount(), 1, 'the trail should follow live size updates');
assert.equal(opacityRef.listenerCount(), 1, 'the trail should follow live opacity updates');

function fire(bucket, type, event) {
  for (const fn of [...(listeners[bucket].get(type) || [])]) fn(event);
}
function move(x, y, extra = {}) {
  fire('window', 'pointermove', { clientX: x, clientY: y, pointerType: 'mouse', isPrimary: true, ...extra });
}
function flushFrame(ms = 16) {
  now += ms;
  const pending = [...rafs.values()];
  rafs.clear();
  drawn.length = 0;
  for (const callback of pending) callback(now);
}
function fontSize(item) {
  return Number.parseFloat(item.font.match(/(\d+(?:\.\d+)?)px/)[1]);
}
function fontWeight(item) {
  return Number.parseInt(item.font, 10);
}

move(100, 100);
assert.equal(rafs.size, 1, 'first pointer move should start the animation');
flushFrame();
assert.equal(drawn.length, 6, 'first move should draw a cluster of several glyphs');
assert.equal(drawn.filter(item => fontWeight(item) >= 600).length, 4, 'a cluster should have four main glyphs');
assert.equal(drawn.filter(item => fontWeight(item) === 500).length, 2, 'normal motion should add tiny dust glyphs');
for (const item of drawn) assert.ok(item.text.charCodeAt(0) <= 127, `non-ASCII glyph: ${item.text}`);
assert.ok(drawn.every(item => fontSize(item) <= 9.5 && fontSize(item) >= 5.5), 'all glyphs should be small');
assert.ok(Math.max(...drawn.map(item => item.alpha)) <= 0.500001, 'default opacity should follow the Host default');

const initial = drawn.map(item => ({
  fontSize: fontSize(item),
  x: item.transform[4],
  y: item.transform[5],
}));
flushFrame(48);
assert.equal(drawn.length, 6, 'particles should still be alive during their flight');
const displacements = drawn.map((item, index) => ({
  dx: item.transform[4] - initial[index].x,
  dy: item.transform[5] - initial[index].y,
}));
assert.ok(displacements.some(item => Math.hypot(item.dx, item.dy) > 0.5), 'glyphs should fly away from where they appeared');
assert.ok(displacements.some(item => item.dy > 0.05), 'some glyphs should travel downward');
assert.ok(displacements.some(item => Math.abs(item.dx) > 0.05), 'some glyphs should travel to the sides');

sizeRef.set(1.5);
opacityRef.set(0.3);
flushFrame();
assert.ok(drawn.length >= 1, 'live settings should not tear down the trail');
for (let index = 0; index < drawn.length; index += 1) {
  const expected = initial[index].fontSize * 1.5;
  assert.ok(Math.abs(fontSize(drawn[index]) - expected) <= 0.16, 'size setting should scale every glyph live');
}
assert.ok(drawn.every(item => item.alpha <= 0.300001), 'opacity setting should cap glyph visibility live');

sizeRef.set(1);
opacityRef.set(0.5);
flushFrame();

for (let x = 120; x <= 340; x += 20) {
  move(x, 100);
  flushFrame();
}
assert.ok(drawn.length >= 10, 'movement should leave a trail');
assert.ok(drawn.every(item => fontSize(item) <= 9.5), 'the trail should stay small at 100%');
assert.ok(Math.max(...drawn.map(item => item.alpha)) <= 0.500001);
assert.ok(drawn.every(item => ['rgb(10, 120, 250)', 'rgb(30, 40, 50)', 'rgb(100, 110, 120)'].includes(item.fill)));
assert.ok(drawn.every(item => item.font.includes('Cascadia Code')));

let frames = 0;
while (rafs.size > 0 && frames < 140) {
  flushFrame(40);
  frames += 1;
}
assert.equal(rafs.size, 0, 'animation should stop after the trail fades');
assert.ok(frames < 140);

move(500, 300, { pointerType: 'touch' });
assert.equal(rafs.size, 0, 'touch input should not start the effect');

for (const fn of motionListeners) fn({ matches: true });
move(520, 300);
assert.equal(rafs.size, 1, 'reduced motion should still fly the glyphs');
flushFrame();
assert.equal(drawn.length, 5, 'reduced motion should draw several small glyphs at once');
assert.ok(drawn.every(item => item.text.charCodeAt(0) <= 127));
assert.ok(drawn.every(item => fontSize(item) <= 9.5 && fontSize(item) >= 5.5), 'glyphs should stay small');
const reducedStart = drawn.map(item => ({ x: item.transform[4], y: item.transform[5] }));
flushFrame(80);
assert.ok(drawn.length >= 1, 'reduced-motion glyphs should stay visible while flying');
assert.ok(drawn.some((item, index) => reducedStart[index]
  && Math.hypot(item.transform[4] - reducedStart[index].x, item.transform[5] - reducedStart[index].y) > 0.25), 'reduced motion should retain a gentler flight');

for (const fn of motionListeners) fn({ matches: false });
move(540, 300);
assert.equal(rafs.size, 1);
flushFrame();
assert.ok(drawn.length >= 1, 'normal motion should resume after the preference changes');

cleanup();
assert.equal(rafs.size, 0, 'cleanup should cancel pending animation');
assert.equal(resizeObserver.disconnected, true);
assert.equal(sizeRef.listenerCount(), 0);
assert.equal(opacityRef.listenerCount(), 0);
assert.equal((listeners.window.get('pointermove') || new Set()).size, 0);
assert.equal((listeners.window.get('resize') || new Set()).size, 0);
assert.equal((listeners.document.get('visibilitychange') || new Set()).size, 0);
assert.equal(motionListeners.size, 0);
for (const { dispose } of lifecycle) dispose();
assert.equal(localeRegistration.disposed, true, 'lifecycle disposal should withdraw the locale copies');
assert.deepEqual(disposedSlots.sort(), ['plugins.row.config', 'shell.overlay']);

Math.random = originalRandom;
console.log('ASCII cursor trail smoke test passed');
