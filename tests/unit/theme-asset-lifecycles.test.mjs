import test from 'node:test';
import assert from 'node:assert/strict';
import { createThemeAssetController } from '@fayegram-ai/faye-ui/theme/asset-controller';
const deferred = () => { let resolve, reject; const promise = new Promise((a, b) => { resolve = a; reject = b; }); return { promise, resolve, reject }; };
const asset = id => ({ id, href: `/${id}.css` });
const flush = () => new Promise(resolve => setImmediate(resolve));

test('theme request identity is a snapshot even when the caller mutates it while loading', async () => {
    const stage = deferred(); let staged;
    const controller = createThemeAssetController({ initialId: 'faye-ui', prepare(request) { staged = request; return stage.promise; } });
    const request = asset('brand'), loading = controller.load(request);
    request.id = 'mutated'; request.href = '/mutated.css';
    stage.resolve({ activate() {}, dispose() {} });
    assert.equal(await loading, 'brand');
    assert.equal(controller.getSnapshot(), 'brand');
    assert.deepEqual(staged, asset('brand'));
    assert.ok(Object.isFrozen(staged));
    controller.dispose();
});

test('superseding a theme rejects promptly even when its preparer ignores abort', async () => {
    const stage = deferred(); let disposed = 0;
    const controller = createThemeAssetController({ initialId: 'faye-ui', prepare(request) {
        return request.id === 'old' ? stage.promise : Promise.resolve({ activate() {}, dispose() {} });
    } });
    let error; const old = controller.load(asset('old')).catch(value => { error = value; });
    await controller.load(asset('new')); await flush();
    try { assert.equal(error?.name, 'AbortError'); }
    finally { stage.resolve({ activate() { assert.fail('canceled theme activated'); }, dispose() { disposed++; } }); await old; await flush(); controller.dispose(); }
    assert.equal(disposed, 1);
});

test('disposal rejects a pending theme without waiting for external preparation', async () => {
    const stage = deferred(); let error, disposals = 0;
    const controller = createThemeAssetController({ initialId: 'faye-ui', prepare: () => stage.promise });
    const task = controller.load(asset('pending')).catch(value => { error = value; });
    controller.dispose(); await flush();
    try { assert.equal(error?.name, 'AbortError'); }
    finally { stage.resolve({ activate() { assert.fail('disposed theme activated'); }, dispose() { disposals++; } }); await task; await flush(); }
    assert.equal(disposals, 1);
});

test('a failed invalid request does not cancel valid work already preparing', async () => {
    const stage = deferred(); let signal;
    const controller = createThemeAssetController({ initialId: 'faye-ui', prepare: (request, incoming) => {
        if (request.id === 'brand') { signal = incoming; return stage.promise; }
        return Promise.resolve({ activate() {}, dispose() {} });
    } });
    const good = controller.load(asset('brand')); good.catch(() => {});
    try {
        await assert.rejects(controller.load({ id: 'bad', href: '/bad.css', integrity: 23 }), /integrity|asset/);
        assert.equal(signal.aborted, false);
    } finally { stage.resolve({ activate() {}, dispose() {} }); await good.catch(() => {}); controller.dispose(); }
});

test('cleanup cannot dispose the controller inside an otherwise successful commit', async () => {
    let controller;
    controller = createThemeAssetController({ initialId: 'faye-ui', prepare: async request => ({
        activate() {}, dispose() { if (request.id === 'first') controller.dispose(); },
    }) });
    await controller.load(asset('first'));
    assert.equal(await controller.load(asset('second')), 'second');
    assert.equal(controller.getCleanupErrors().length, 1);
    assert.equal(await controller.load(asset('third')), 'third'); controller.dispose();
});

test('abort callbacks cannot replace the tracked request during synchronous handoff', async () => {
    const stage = deferred(); let rejected, nextSignal, cancellation;
    const controller = createThemeAssetController({ initialId: 'faye-ui', prepare(request, signal) {
        if (request.id === 'old') {
            signal.addEventListener('abort', () => { controller.load(asset('nested')).catch(error => { rejected = error; }); });
            return stage.promise;
        }
        nextSignal = signal;
        return new Promise(() => {});
    } });
    const old = controller.load(asset('old')).catch(() => {});
    controller.load(asset('next')).catch(error => { cancellation = error; });
    await flush();
    try { assert.match(String(rejected), /handoff|transition|reenter/); }
    finally {
        controller.dispose();
        stage.resolve({ activate() {}, dispose() {} });
        await old;
        await flush();
    }
    assert.equal(nextSignal.aborted, true);
    assert.equal(cancellation?.name, 'AbortError');
});

test('a rejected late preparer is consumed after cancellation', async () => {
    const stage = deferred();
    const controller = createThemeAssetController({ initialId: 'faye-ui', prepare: () => stage.promise });
    const task = controller.load(asset('brand')).catch(error => error);
    controller.dispose(); stage.reject(new Error('late network error'));
    assert.equal((await task).name, 'AbortError');
});

test('a prepared theme missing disposal is never activated', async () => {
    let activated = false;
    const controller = createThemeAssetController({ initialId: 'faye-ui', prepare: async () => ({ activate() { activated = true; } }) });
    await assert.rejects(controller.load(asset('brand')), /prepared|dispose/i);
    assert.equal(activated, false); assert.equal(controller.getSnapshot(), 'faye-ui'); controller.dispose();
});

import { createHash } from 'node:crypto';
for (const integrity of ['sha999-Zm9v', 'sha256-short', 'sha384-'+'x'.repeat(65), 'sha512-'+'A'.repeat(86), 'sha256-'+'A'.repeat(43)+'==', 'sha256-'+'A'.repeat(42)+'B=', 'sha256-evil?option', 'sha256-'+'A'.repeat(43)+'= sha999-ignored']) {
    test(`theme integrity rejects metadata the browser could ignore or cannot match: ${integrity.slice(0,45)}`, async () => {
        let called = false;
        const controller = createThemeAssetController({ initialId:'faye-ui', prepare:async()=>{called=true;return{activate(){},dispose(){}}} });
        await assert.rejects(controller.load({...asset('brand'), integrity}), /integrity/i);
        assert.equal(called, false); controller.dispose();
    });
}
for (const algorithm of ['sha256','sha384','sha512']) {
    test(`theme integrity accepts a real canonical ${algorithm} digest`, async () => {
        const integrity=algorithm+'-'+createHash(algorithm).update('body { color: red; }').digest('base64'); let received;
        const controller=createThemeAssetController({initialId:'faye-ui',prepare:async request=>{received=request.integrity;return{activate(){},dispose(){}}}});
        assert.equal(await controller.load({...asset('brand'),integrity}), 'brand'); assert.equal(received,integrity); controller.dispose();
    });
}

test('theme integrity normalizes a bounded list of recognized hashes',async()=>{
    const a='sha256-'+createHash('sha256').update('a{}').digest('base64'), b='sha384-'+createHash('sha384').update('a{}').digest('base64'); let actual;
    const controller=createThemeAssetController({initialId:'faye-ui',prepare:async request=>{actual=request.integrity;return{activate(){},dispose(){}}}});
    await controller.load({...asset('brand'),integrity:` \n${a}\t${b} `}); assert.equal(actual,`${a} ${b}`); controller.dispose();
});
