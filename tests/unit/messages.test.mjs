import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createMessageFormatter, defineMessageCatalog, createPseudoCatalog } from '../../packages/provider/dist/messages.js';
import { englishCatalog } from '../../packages/provider/dist/locale-en.js';
import { traditionalChineseCatalog } from '../../packages/provider/dist/locale-zh-hant.js';
import { simplifiedChineseCatalog } from '../../packages/provider/dist/locale-zh-hans.js';
import { koreanCatalog } from '../../packages/provider/dist/locale-ko.js';
import { japaneseCatalog } from '../../packages/provider/dist/locale-ja.js';
test('catalog language/region fallback and revisions preserve source labels', () => {
    const catalog = { schemaVersion: 1, locale: 'fr', revision: 'fr-example-1', messages: { close: 'Fermer', page: 'Page {page}' } };
    const f = createMessageFormatter('fr-CA', [catalog, { ...catalog, locale: 'fr-CA', messages: { close: 'Fermer ici' } }]);
    assert.equal(f('close'), 'Fermer ici'); assert.equal(f('page', { page: 2 }), 'Page 2'); assert.equal(f('commands'), 'Commands');
    assert.equal(createMessageFormatter('de')('close'), 'Close');
    assert.equal(defineMessageCatalog(catalog).revision, catalog.revision);
    assert.throws(() => createMessageFormatter('fr', [catalog, catalog]), /duplicate/);
});
test('catalog rejects version drift, invalid tags, markup and renamed/missing parameters', () => {
    const c = { schemaVersion: 1, locale: 'en', revision: '1', messages: {} };
    for (const patch of [{ schemaVersion: 2 }, { locale: 'invalid_tag' }, { messages: { absent: 'x' } }, { messages: { close: '<b>Close</b>' } }, { messages: { page: 'Page {count}' } }, { messages: { page: 'Page' } }]) assert.throws(() => defineMessageCatalog({ ...c, ...patch }));
    assert.throws(() => createMessageFormatter()('page'), /parameter/);
    assert.throws(() => createMessageFormatter()('page', { page: NaN }), /parameter/);
});
test('pseudo catalog expands text without changing placeholders', () => {
    const c = createPseudoCatalog(), f = createMessageFormatter('en-XA', [c]);
    assert.match(f('page', { page: 7 }), /7/); assert.match(f('moveSelected', { destination: 'Chosen' }), /Chosen/);
    assert.ok(f('close').length > 5);
});
test('bundled catalogs have complete keys, source placeholders and deterministic region fallback', () => {
    const catalogs = [englishCatalog, traditionalChineseCatalog, simplifiedChineseCatalog, koreanCatalog, japaneseCatalog];
    for (const catalog of catalogs) {
        assert.deepEqual(Object.keys(catalog.messages).sort(), Object.keys(englishCatalog.messages).sort());
        const message = createMessageFormatter(catalog.locale, [catalog]);
        assert.ok(message('page', { page: 3 }).includes('3'));
        // Transfer direction is rendered by responsive artwork, not frozen into labels.
        assert.doesNotMatch(message('add'), /[←→↑↓]/);
        assert.doesNotMatch(message('remove'), /[←→↑↓]/);
        assert.ok(message('moved', { count: 2, destination: 'Team' }).includes('Team'));
        assert.ok(message('range', { from: 1, to: 5, total: 20 }).includes('20'));
    }
    assert.equal(createMessageFormatter('zh-TW', catalogs)('close'), '關閉');
    assert.equal(createMessageFormatter('zh-CN', catalogs)('close'), '关闭');
    assert.equal(createMessageFormatter('zh-Hant-TW', catalogs)('close'), '關閉');
    assert.equal(createMessageFormatter('zh-Hans-CN', catalogs)('close'), '关闭');
    assert.equal(createMessageFormatter('ja-JP', catalogs)('close'), '閉じる');
    assert.equal(createMessageFormatter('ko-KR', catalogs)('close'), '닫기');
});
