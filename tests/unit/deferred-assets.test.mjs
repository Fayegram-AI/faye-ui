import test from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { loadDeferredModule } from '@fayegram-ai/faye-ui/integrations/deferred-assets';
const fixture = () => new JSDOM('<!doctype html><html><head></head><body></body></html>', { url: 'https://app.test/page' });
const links = root => [...root.querySelectorAll('link[data-faye-ui-deferred]')];
const fire = (dom, root, kind = 'load') => links(root).forEach(link => link.dispatchEvent(new dom.window.Event(kind)));

test('styles stage before import, become active together and release only owned links', async () => {
    const dom = fixture(), root = dom.window.document;
    root.head.innerHTML = '<link rel="stylesheet" href="/host.css">';
    let imported = false;
    const pending = loadDeferredModule({ root, styles: [{ href: '/a.css', order: 10 }, { href: '/b.css', order: 20 }], load: async () => { imported = true; assert.ok(links(root).every(link => link.media === 'not all')); return 'ready'; } });
    assert.equal(imported, false);
    fire(dom, root);
    const value = await pending;
    assert.equal(value.module, 'ready'); assert.equal(imported, true);
    assert.ok(links(root).every(link => link.media === 'all'));
    value.release(); value.release();
    assert.equal(links(root).length, 0); assert.equal(root.head.querySelectorAll('link').length, 1);
    dom.window.close();
});

test('independent callers share a link and cancellation does not revoke another lease', async () => {
    const dom = fixture(), root = dom.window.document, controller = new AbortController();
    const first = loadDeferredModule({ root, styles: [{ href: '/shared.css' }], signal: controller.signal, load: async () => 1 });
    const failure = assert.rejects(first, error => error.name === 'AbortError');
    const second = loadDeferredModule({ root, styles: [{ href: '/shared.css' }], load: async () => 2 });
    assert.equal(links(root).length, 1);
    controller.abort(); await failure; assert.equal(links(root).length, 1);
    fire(dom, root); const value = await second; assert.equal(value.module, 2);
    value.release(); assert.equal(links(root).length, 0); dom.window.close();
});

test('abort settles promptly while an importer ignores the signal; late module cannot reactivate CSS', async () => {
    const dom = fixture(), root = dom.window.document, controller = new AbortController();
    let resolve, called;
    const entered = new Promise(r => { called = r; });
    const pending = loadDeferredModule({ root, signal: controller.signal, styles: [{ href: '/slow.css' }], load: () => { called(); return new Promise(r => { resolve = r; }); } });
    fire(dom, root); await entered;
    const failure = assert.rejects(pending, error => error.name === 'AbortError'); controller.abort(); await failure;
    assert.equal(links(root).length, 0); resolve('late'); await Promise.resolve(); assert.equal(links(root).length, 0);
    dom.window.close();
});

test('invalid whole request allocates nothing and external base URL grants no origin permission', async () => {
    const dom = fixture(), root = dom.window.document; root.head.innerHTML = '<base href="https://other.test/">';
    await assert.rejects(loadDeferredModule({ root, styles: [{ href: '/a.css' }], load: async () => 1 }), /not allowed/);
    await assert.rejects(loadDeferredModule({ root, styles: [{ href: 'https://app.test/good.css' }, { href: 'javascript:bad' }], load: async () => 1 }), /not allowed/);
    await assert.rejects(loadDeferredModule({ root, styles: [{ href: 'https://app.test/good.css', integrity: 'sha256-bad' }], load: async () => 1 }), /canonical/);
    assert.equal(links(root).length, 0); dom.window.close();
});

test('load failure rolls back all staged links and a retry acquires fresh resources', async () => {
    const dom = fixture(), root = dom.window.document;
    const pending = loadDeferredModule({ root, styles: [{ href: '/a.css' }, { href: '/b.css' }], load: async () => { throw Error('must not import'); } });
    const failure = assert.rejects(pending, /Stylesheet failed/); fire(dom, root, 'error'); await failure;
    assert.equal(links(root).length, 0);
    const retry = loadDeferredModule({ root, styles: [{ href: '/a.css' }], load: async () => 3 }); fire(dom, root);
    const value = await retry; assert.equal(value.module, 3); value.release(); dom.window.close();
});

test('failed module import releases styles and stable precedence is independent of request arrival', async () => {
    const dom = fixture(), root = dom.window.document;
    const last = loadDeferredModule({ root, styles: [{ href: '/z.css', order: 30 }], load: async () => 'z' });
    const first = loadDeferredModule({ root, styles: [{ href: '/a.css', order: 10 }], load: async () => { throw Error('import failed'); } });
    assert.deepEqual(links(root).map(link => link.pathname ?? new URL(link.href).pathname), ['/a.css', '/z.css']);
    const failure = assert.rejects(first, /import failed/); fire(dom, root); await failure;
    const value = await last; assert.equal(links(root).length, 1); value.release(); dom.window.close();
});

test('caller mutation does not change captured URLs or precedence; conflicts do not disturb existing work', async () => {
    const dom = fixture(), root = dom.window.document, asset = { href: '/a.css', order: 10 };
    const pending = loadDeferredModule({ root, styles: [asset], load: async () => 1 }); asset.href = '/mutated.css';
    await assert.rejects(loadDeferredModule({ root, styles: [{ href: '/a.css', order: 20 }], load: async () => 2 }), /Conflicting/);
    fire(dom, root); const value = await pending; assert.ok(links(root)[0].href.endsWith('/a.css')); value.release(); dom.window.close();
});

test('shadow-root styles remain scoped; moved/detached root cannot activate', async () => {
    const dom = fixture(), document = dom.window.document, host = document.createElement('div'); document.body.append(host);
    const root = host.attachShadow({ mode: 'open' });
    const pending = loadDeferredModule({ root, styles: [{ href: '/scope.css' }], nonce: 'review', load: async () => 1 });
    assert.equal(links(document).length, 0); assert.equal(links(root)[0].nonce, 'review'); host.remove();
    const failure = assert.rejects(pending, /Style root moved/); fire(dom, root); await failure; assert.equal(links(root).length, 0); dom.window.close();
});

test('append failures, timeout and moved links clean ownership and permit reconnect', async () => {
    const dom = fixture(), root = dom.window.document, append = root.head.append;
    root.head.append = () => { throw Error('append failed'); };
    await assert.rejects(loadDeferredModule({ root, styles: [{ href: '/a.css' }], load: async () => 1 }), /append failed/);
    root.head.append = append;
    await assert.rejects(loadDeferredModule({ root, styles: [{ href: '/a.css' }], timeoutMs: 5, load: async () => 1 }), /timed out/);
    const pending = loadDeferredModule({ root, styles: [{ href: '/a.css' }], load: async () => 1 });
    root.body.append(links(root)[0]); const failure = assert.rejects(pending, /moved during staging/); fire(dom, root); await failure;
    assert.equal(links(root).length, 0); dom.window.close();
});
