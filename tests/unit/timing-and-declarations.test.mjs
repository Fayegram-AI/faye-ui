import test from 'node:test';
import assert from 'node:assert/strict';
import { compileSheet, defineSheet, extendSheet } from '@fayegram-ai/faye-ui/styles';
import { buttonDescriptor } from '@fayegram-ai/faye-ui/controls/button.descriptor';
import { maxTransitionTime } from '@fayegram-ai/faye-ui/motion/timing';
import { createPreferenceStore } from '@fayegram-ai/faye-ui/provider/preferences';
const sheet = declarations => ({ schemaVersion: 1, id: 'timing', component: 'button', rules: [{ id: 'root', part: 'root', declarations }] });
test('transition durations repeat when the delay list is longer', () => {
    assert.equal(maxTransitionTime('100ms', '0ms, 250ms'), 350);
});
test('transition-property none never delays removal', () => {
    assert.equal(maxTransitionTime('500ms', '50ms', 'none'), 0);
});
test('transition-property length bounds surplus duration/delay entries', () => {
    assert.equal(maxTransitionTime('100ms, 900ms', '0ms', 'opacity'), 100);
});
test('negative transition durations cannot yield negative time', () => {
    assert.equal(maxTransitionTime('-100ms', '0ms'), 0);
});
test('portable numeric duration means milliseconds, not invalid pixels', () => {
    assert.match(compileSheet(sheet({ transitionDuration: 150, transitionDelay: -30 }), buttonDescriptor).css, /transition-duration:150ms;transition-delay:-30ms/);
});
test('numeric keyword-only declarations are rejected instead of silently invalid CSS', () => {
    assert.throws(() => compileSheet(sheet({ borderStyle: 1 }), buttonDescriptor));
});
test('a color declaration rejects a length-token reference', () => {
    assert.throws(() => compileSheet(sheet({ color: { token: 'space.4' } }), buttonDescriptor));
});
test('defineSheet rejects booleans in declarations at the authoring boundary', () => {
    assert.throws(() => defineSheet(sheet({ color: true })));
});
test('extendSheet rejects malformed visual default names atomically', () => {
    const original = sheet({ color: 'red' });
    assert.throws(() => extendSheet(original, { defaults: { 'size.invalid': 'lg' } }));
    assert.equal(original.defaults, undefined);
});
test('extendSheet rejects nonprimitive defaults before returning a new sheet', () => {
    assert.throws(() => extendSheet(sheet({}), { defaults: { size: ['sm'] } }));
});
test('print-specific component customization is expressible in a portable sheet', () => {
    const input = sheet({ boxShadow: 'none', color: 'black' });
    input.rules[0].media = 'print';
    assert.match(compileSheet(input, buttonDescriptor).css, /@media print\{/);
});
test('container query bounds must be finite', () => {
    const input = sheet({ color: 'red' });
    input.rules[0].container = { minWidth: '9'.repeat(400) + 'px' };
    assert.throws(() => compileSheet(input, buttonDescriptor));
});
test('same-unit container query ranges cannot be reversed', () => {
    const input = sheet({ color: 'red' });
    input.rules[0].container = { minWidth: '40rem', maxWidth: '20rem' };
    assert.throws(() => compileSheet(input, buttonDescriptor));
});
function fakeWindow(stored = 'dark') {
    const listeners = new Map(), mediaListeners = new Set();
    const media = { matches: false, addEventListener: (_, f) => mediaListeners.add(f), removeEventListener: (_, f) => mediaListeners.delete(f) };
    return { localStorage: { getItem: () => stored, setItem: (_, value) => { stored = value; } },
        matchMedia: () => media, addEventListener: (n, f) => listeners.set(n, f), removeEventListener: n => listeners.delete(n), listeners, mediaListeners };
}
test('failed preference connection does not retain ownership of the Window', () => {
    const store = createPreferenceStore();
    const unsubscribe = store.subscribe(() => { throw new Error('subscriber failed'); });
    const first = fakeWindow();
    assert.throws(() => store.connect(first));
    unsubscribe();
    assert.doesNotThrow(() => store.connect(fakeWindow('light'))());
    assert.equal(first.listeners.size + first.mediaListeners.size, 0);
});
test('one failing preference subscriber does not starve other subscribers', () => {
    const store = createPreferenceStore();
    let observed = '';
    store.subscribe(() => { throw new Error('subscriber failed'); });
    store.subscribe(() => { observed = store.getSnapshot().scheme; });
    assert.throws(() => store.setPreference('dark'));
    assert.equal(observed, 'dark');
});
import { createStyleCollector, styleEntryForSheet } from '@fayegram-ai/faye-ui/runtime-styles/registry';
test('different components can reuse the same authored sheet id in one registry', () => {
    const first = compileSheet(sheet({ color: 'red' }), buttonDescriptor);
    const other = compileSheet({ ...sheet({ color: 'blue' }), component: 'field' }, { schemaVersion: 1, name: 'field', parts: ['root'] });
    const collector = createStyleCollector();
    collector.add(styleEntryForSheet(first));
    collector.add(styleEntryForSheet(other));
    assert.equal(collector.entries().length, 2);
});
test('namespaced component and sheet boundaries cannot alias each other', () => {
    const make = (component, id) => ({ css: '', profile: { component, id } });
    assert.notEqual(styleEntryForSheet(make('a.b', 'c')).id, styleEntryForSheet(make('a', 'b.c')).id);
});
test('maximum contract identifiers remain legal generated style identities', () => {
    const entry = styleEntryForSheet({ css: 'a{}', profile: { component: 'a'.repeat(100), id: 'b'.repeat(100) } });
    assert.ok(entry.id.length > 200);
    assert.doesNotThrow(() => createStyleCollector().add(entry));
});
test('portable sheets reject spaced important annotations as well as compact ones', () => {
    for (const color of ['red !important', 'red ! important', 'red !\nimportant'])
        assert.throws(() => defineSheet(sheet({ color })));
});
test('length properties reject a unitless number token with unstable nonzero values', () => {
    assert.throws(() => compileSheet(sheet({ width: { token: 'opacity.disabled' } }), buttonDescriptor));
});
