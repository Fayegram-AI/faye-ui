import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { validateDescriptor } from '@fayegram-ai/faye-ui/contracts';
import { compileSheet } from '@fayegram-ai/faye-ui/styles';

test('every exported descriptor compiles with its declared defaults, parts and choices', async () => {
    const manifest = JSON.parse(readFileSync(new URL('../../packages/faye-ui/package.json', import.meta.url), 'utf8'));
    const paths = Object.keys(manifest.exports).filter(path => path.endsWith('.descriptor'));
    assert.ok(paths.length);
    for (const path of paths) {
        const exports = await import(manifest.name + path.slice(1));
        const descriptors = Object.values(exports).filter(value => value?.schemaVersion === 1 && value.parts);
        assert.ok(descriptors.length, path);
        for (const descriptor of descriptors) {
            const { name, defaults, parts, variants } = descriptor;
            const targets = parts.map(part => ({ part }));
            for (const [axis, choices] of Object.entries(variants ?? {}))
                for (const value of choices) targets.push({ part: parts[0], when: { [axis]: value } });
            const rules = targets.map((target, i) => ({ ...target, id: 'check' + i, declarations: { opacity: 0.9 } }));
            const result = compileSheet({ schemaVersion: 1, id: 'choices', component: name, defaults: defaults ?? {}, rules }, descriptor);
            assert.deepEqual(Object.keys(result.profile.classes), parts, name);
            assert.equal(Object.keys(result.provenance).length, rules.length, name);
        }
    }
});

test('digit-leading variant values do not loosen names or permit unsafe selector content', () => {
    const base = { schemaVersion: 1, name: 'sample', parts: ['root'], variants: { size: ['2xl', '10'] } };
    assert.deepEqual(validateDescriptor(base), base);
    for (const patch of [{ name: '2xl' }, { parts: ['2xl'] }, { variants: { '2xl': ['large'] } }])
        assert.throws(() => validateDescriptor({ ...base, ...patch }));
    for (const choice of ['bad"choice', 'constructor', 'prototype', '-1', 'a'.repeat(101)])
        assert.throws(() => validateDescriptor({ ...base, variants: { size: [choice] } }));
});
