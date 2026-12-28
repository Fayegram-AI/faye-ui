import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { runInNewContext } from 'node:vm';
import { icons } from '@lucide/icons';
import { validateIconDefinition } from '../../packages/contracts/dist/icon.js';
import * as fayeArtwork from '../../packages/icons/dist/index.js';
const {FayeMark}=fayeArtwork;

test('every pinned upstream definition conforms to the portable renderer contract', () => {
    const definitions = new Set(Object.values(icons));
    assert.ok(definitions.size > 1800);
    for (const definition of definitions) assert.equal(validateIconDefinition(definition), definition);
});
test('every public Faye definition validates without runtime dependencies',()=>{
    for(const definition of Object.values(fayeArtwork)) assert.equal(validateIconDefinition(definition),definition);
});
test('FayeMark preserves the existing favicon letterform and independent coordinate space', async () => {
    const source = await fs.readFile(new URL('../ssr/public/favicon.svg', import.meta.url), 'utf8');
    assert.ok(source.includes(FayeMark.node[0][1].d));
    assert.deepEqual(FayeMark.viewBox, [0, 0, 32, 32]);
    assert.equal(validateIconDefinition(FayeMark), FayeMark);
});
test('authoring rejects unsupported SVG execution, resources and invalid dimensions', () => {
    for (const icon of [
        {node:[['script',{}]]}, {node:[['path',{onClick:()=>{}}]]},
        {node:[['use',{href:'#elsewhere'}]]}, {node:[['path',{fill:'url(https://example.com/icon)'}]]},
        {node:[['path',{d:NaN}]]}, {node:[['path',{}]],width:16},
        {node:[['path',{}]],viewBox:[0,0,0,24]}, {node:[['path',{}]],defaults:{style:{fill:'red'}}},
    ]) assert.throws(()=>validateIconDefinition(icon),/Invalid icon definition/);
    assert.doesNotThrow(()=>validateIconDefinition({width:32,height:16,node:[['g',{transform:'translate(1 1)'},[['rect',{width:4,height:3,'fill-rule':'evenodd'}]]]]}));
});
test('portable data rejects sparse arrays, class instances and child artwork on leaf shapes', () => {
    const invalid = [
        { node: [['path', {}]], viewBox: [0, 0, , 24] },
        { node: [['path', {}]], aliases: ['search', , 'find'] },
        { node: [['path', new Date()]] },
        { node: [['path', {}, [['path', { d: 'M0 0h1' }]]]] },
        { node: Object.assign([['path', {}]], { callback: () => {} }) },
        Object.assign(new Date(), { node: [['path', {}]] }),
    ];
    for (const definition of invalid) assert.throws(() => validateIconDefinition(definition), /Invalid icon definition/);
    assert.doesNotThrow(() => validateIconDefinition({ node: [['g', {}, [['path', Object.assign(Object.create(null), { d: 'M0 0h1' })]]]] }));
});
test('portable data rejects accessors before executing them', () => {
    let calls = 0;
    const getter = { enumerable: true, get() { calls++; return 'M0 0h1'; } };
    const attributes = Object.defineProperty({}, 'd', getter);
    const definition = Object.defineProperty({}, 'node', { ...getter, get() { calls++; return [['path', {}]]; } });
    const nodes = Object.defineProperty([null], '0', { ...getter, get() { calls++; return ['path', {}]; } });
    const constructor = Object.defineProperty(() => {}, 'prototype', getter);
    const customPrototype = Object.assign(Object.create(null), { constructor });
    for (const icon of [definition, { node: [['path', attributes]] }, { node: nodes }, { node: [['path', Object.create(customPrototype)]] }])
        assert.throws(() => validateIconDefinition(icon), /Invalid icon definition/);
    assert.equal(calls, 0);
});
test('portable data accepts plain records and arrays from another realm while rejecting its instances', () => {
    const foreign = runInNewContext('({node:[["g",{},[["path",{d:"M0 0h1"}]]]],viewBox:[0,0,24,24],aliases:["cross-realm"]})');
    assert.equal(validateIconDefinition(foreign), foreign);
    const instance = runInNewContext('Object.assign(new Date(), {node:[["path",{}]]})');
    assert.throws(() => validateIconDefinition(instance), /Invalid icon definition/);
});
