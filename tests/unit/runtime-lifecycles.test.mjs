import test from 'node:test';
import assert from 'node:assert/strict';
import { createDeferredStyleRegistry } from '@fayegram-ai/faye-ui/runtime-styles/registry';
import { createPreferenceStore } from '@fayegram-ai/faye-ui/provider/preferences';

test('deferred style release uses retained identity rather than later caller mutations', () => {
    const registry = createDeferredStyleRegistry(), a = { id: 'first', css: 'a{}', order: 0 };
    const releaseA = registry.retain(a), releaseB = registry.retain({ id: 'second', css: 'b{}', order: 1 });
    a.id = 'second'; a.css = 'changed{}';
    releaseA();
    assert.deepEqual(registry.inspect().map(entry => entry.id), ['second']);
    releaseB(); assert.deepEqual(registry.inspect(), []); registry.dispose();
});

test('failed deferred detach attempts every release, disposes, and can attach again', () => {
    const registry = createDeferredStyleRegistry();
    registry.retain({ id: 'a', css: 'a{}', order: 0 }); registry.retain({ id: 'b', css: 'b{}', order: 0 });
    const released = []; let disposals = 0;
    const detach = registry.attach({ retain: entry => () => { released.push(entry.id); throw Error(entry.id); }, dispose() { disposals++; }, inspect: () => [] });
    assert.throws(detach);
    assert.deepEqual(released, ['a', 'b']); assert.equal(disposals, 1);
    assert.doesNotThrow(() => { const clean = registry.attach({ retain: () => () => {}, dispose() {}, inspect: () => [] }); clean(); });
    registry.dispose();
});

test('failed deferred attachment preserves the setup error and completes rollback', () => {
    const registry = createDeferredStyleRegistry();
    registry.retain({ id: 'a', css: 'a{}', order: 0 }); registry.retain({ id: 'b', css: 'b{}', order: 0 });
    let disposed = false;
    const setup = Error('setup'), release = Error('release');
    assert.throws(() => registry.attach({ retain: entry => { if (entry.id === 'b') throw setup; return () => { throw release; }; }, dispose() { disposed = true; }, inspect: () => [] }), error => error instanceof AggregateError && error.errors.includes(setup) && error.errors.includes(release));
    assert.equal(disposed, true);
    assert.doesNotThrow(() => registry.attach({ retain: () => () => {}, dispose() {}, inspect: () => [] })); registry.dispose();
});

test('deferred release deletes its record even if downstream cleanup throws', () => {
    const registry = createDeferredStyleRegistry();
    const release = registry.retain({ id: 'a', css: 'a{}', order: 0 });
    const detach = registry.attach({ retain: () => () => { throw Error('release'); }, dispose() {}, inspect: () => [] });
    assert.throws(release, /release/); assert.deepEqual(registry.inspect(), []); assert.doesNotThrow(release);
    assert.doesNotThrow(detach); registry.dispose();
});

function browser() {
    const listeners = new Set(), mediaListeners = new Set();
    return { localStorage: { getItem: () => 'dark', setItem() {} }, matchMedia: () => ({ matches: true, addEventListener: (_type, listener) => mediaListeners.add(listener), removeEventListener: (_type, listener) => mediaListeners.delete(listener) }), addEventListener: (_type, listener) => listeners.add(listener), removeEventListener: (_type, listener) => listeners.delete(listener), listeners, mediaListeners };
}

test('preference subscription cleanup is per subscription even for the same callback', () => {
    const store = createPreferenceStore(); let calls = 0; const listener = () => calls++;
    const first = store.subscribe(listener), second = store.subscribe(listener);
    first(); store.setPreference('dark'); assert.equal(calls, 1);
    second(); store.setPreference('light'); assert.equal(calls, 1);
});

test('reentrant connect cannot corrupt counts after initialization subscriber failure', () => {
    const store = createPreferenceStore(), owner = browser(); let nested;
    const unsubscribe = store.subscribe(() => { nested = store.connect(owner); throw Error('subscriber'); });
    assert.throws(() => store.connect(owner)); unsubscribe();
    nested?.();
    const stop = store.connect(owner);
    assert.equal(owner.listeners.size, 1); assert.equal(owner.mediaListeners.size, 1);
    stop(); assert.equal(owner.listeners.size, 0); assert.equal(owner.mediaListeners.size, 0);
});

import vm from 'node:vm';
import { themeBootstrap } from '@fayegram-ai/faye-ui/integrations/bootstrap';
function runBootstrap(options, attributes = {}, browser = {}) {
    const attrs = { ...attributes };
    const root = { setAttribute: (key, value) => { attrs[key] = String(value); }, removeAttribute: key => { delete attrs[key]; }, getAttributeNames: () => Object.keys(attrs) };
    vm.runInNewContext(themeBootstrap(options), { document: { documentElement: root }, localStorage: { getItem: () => null }, ...browser });
    return attrs;
}

test('first paint honors server color fallback when media access is unavailable', () => {
    assert.equal(runBootstrap({ serverScheme: 'dark' })['data-faye-ui-scheme'], 'dark');
});

test('first paint accepts the same named axes and motion settings as theme scopes', () => {
    const attrs = runBootstrap({ axes: { contrast: 'high' }, motion: 'reduced' }, { 'data-faye-ui-axis-brand': 'old' });
    assert.equal(attrs['data-faye-ui-axis-contrast'], 'high');
    assert.equal(attrs['data-faye-ui-motion'], 'reduced');
    assert.equal(attrs['data-faye-ui-axis-brand'], undefined);
});

test('explicit empty initial axes and system motion clear stale selections', () => {
    const attrs = runBootstrap({ axes: {}, motion: 'system' }, { 'data-faye-ui-axis-contrast': 'high', 'data-faye-ui-motion': 'reduced', 'data-host': 'kept' });
    assert.equal(attrs['data-faye-ui-axis-contrast'], undefined);
    assert.equal(attrs['data-faye-ui-motion'], undefined);
    assert.equal(attrs['data-host'], 'kept');
});

test('omitted bootstrap axis and motion options preserve server-authored attributes', () => {
    const attrs = runBootstrap({}, { 'data-faye-ui-axis-contrast': 'high', 'data-faye-ui-motion': 'reduced' });
    assert.equal(attrs['data-faye-ui-axis-contrast'], 'high'); assert.equal(attrs['data-faye-ui-motion'], 'reduced');
});

for (const options of [{ serverScheme: 'sepia' }, { axes: { 'bad.axis': 'high' } }, { motion: 'fast' }, { axes: null }]) {
    test(`first-paint options reject unsupported scope values: ${JSON.stringify(options)}`, () => assert.throws(() => themeBootstrap(options)));
}


test('first paint accepts accessibility preferences and preserves server presentation when omitted', () => {
    const attrs = runBootstrap({ accessibility: { focus: 'always', contrast: 'more' } });
    assert.equal(attrs['data-faye-ui-focus'], 'always');
    assert.equal(attrs['data-faye-ui-hints'], 'auto');
    assert.equal(attrs['data-faye-ui-contrast'], 'more');
    assert.equal(runBootstrap({}, { 'data-faye-ui-focus': 'always' })['data-faye-ui-focus'], 'always');
    assert.throws(() => themeBootstrap({ accessibility: { focus: 'never' } }));
});
