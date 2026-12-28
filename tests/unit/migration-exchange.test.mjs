import { test } from 'node:test';
import assert from 'node:assert/strict';
import { migrateTheme } from '../../packages/theme/dist/migration.js';
import { defineTheme, extendTheme } from '../../packages/theme/dist/index.js';
import { createDesignExchange, updateDesignExchange, applyDesignExchange, validateDesignExchange } from '../../packages/devtools/dist/design-exchange.js';
const schema = { 'space.new': { type: 'length', description: '' }, 'space.alias': { type: 'length', description: '' }, 'space.added': { type: 'length', description: '' } };
const length = value => ({ $type: 'length', $value: value });
const base = defineTheme({ schemaVersion: 1, id: 'new', tokens: { 'space.new': length('4px'), 'space.alias': length({ $ref: 'space.new' }), 'space.added': length('8px') }, schemes: { dark: { 'space.added': length('12px') } } }, schema);
test('migration completes new tokens and renames aliases in every context without mutating input', () => {
    const old = { schemaVersion: 1, id: 'old', tokens: { 'space.old': length('2px'), 'space.alias': length({ $ref: 'space.old' }), 'space.obsolete': length('3px') }, schemes: { dark: { 'space.old': length('6px') } }, axes: { contrast: { default: 'normal', values: { normal: {}, high: { 'space.alias': length({ $ref: 'space.old' }) } } } }, conditions: [{ id: 'custom', when: { density: 'compact' }, tokens: { 'space.old': length('1px') } }] };
    const before = JSON.stringify(old), r = migrateTheme(old, { base, schema, renames: { 'space.old': 'space.new' }, remove: ['space.obsolete'] });
    assert.equal(JSON.stringify(old), before); assert.deepEqual(r.added, ['space.added']); assert.deepEqual(r.removed, ['space.obsolete']); assert.equal(r.theme.tokens['space.alias'].$value.$ref, 'space.new');
    assert.equal(r.theme.axes.contrast.values.high['space.alias'].$value.$ref, 'space.new'); assert.equal(r.theme.conditions[0].tokens['space.new'].$value, '1px'); assert.equal(r.reviewRequired, true);
});
test('migration rejects silent losses, collisions, removed alias targets and unknown versions', () => {
    const old = { schemaVersion: 1, id: 'old', tokens: { 'space.old': length('2px'), 'space.alias': length({ $ref: 'space.old' }) } };
    assert.throws(() => migrateTheme(old, { base, schema }), /unknown/);
    assert.throws(() => migrateTheme({ ...old, schemaVersion: 0 }, { base, schema }), /version/);
    assert.throws(() => migrateTheme({ ...old, tokens: { ...old.tokens, 'space.new': length('1px') } }, { base, schema, renames: { 'space.old': 'space.new' } }), /collides/);
    assert.throws(() => migrateTheme(old, { base, schema, remove: ['space.old'] }), /unresolved/);
});
test('design exchange round trips exact tokens/axes/aliases and stable identities', async () => {
    const exchange = await createDesignExchange(base, 'commit1', undefined, schema);
    const changed = extendTheme(base, { tokens: { 'space.new': length('16px') } }, schema), incoming = await updateDesignExchange(exchange, changed, schema);
    assert.deepEqual(await applyDesignExchange(base, JSON.parse(JSON.stringify(incoming)), 'commit1', schema), changed);
    assert.deepEqual(incoming.stableIds, exchange.stableIds); assert.notEqual(incoming.payloadDigest, incoming.baseDigest);
});
test('design exchange rejects repository conflicts, duplicate IDs and payload corruption', async () => {
    const e = await createDesignExchange(base, 'commit1', undefined, schema);
    await assert.rejects(applyDesignExchange(base, e, 'commit2', schema), /conflict/);
    await assert.rejects(applyDesignExchange(extendTheme(base, { tokens: { 'space.new': length('7px') } }, schema), e, 'commit1', schema), /conflict/);
    await assert.rejects(validateDesignExchange({ ...e, theme: { ...base, id: 'tampered' } }, schema), /digest/);
    await assert.rejects(createDesignExchange(base, 'commit1', Object.fromEntries(Object.keys(schema).map(k => [k, 'same'])), schema), /duplicate/);
});
