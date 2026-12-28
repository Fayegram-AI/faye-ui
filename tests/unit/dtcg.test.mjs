import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resolveDTCG, resolveDTCGResolver, parseDTCG, serializeDTCG } from '../../packages/theme/dist/dtcg.js';
const dimension = value => ({ $type: 'dimension', $value: { value, unit: 'px' } });
const color = { $type: 'color', $value: { colorSpace: 'srgb', components: [0.2, 0.4, 0.6], alpha: 0.5 } };
test('DTCG type inheritance, group extension, root tokens and metadata are preserved', () => {
    const input = { base: { $type: 'dimension', $root: dimension(1), small: dimension(4), nested: { x: dimension(2) } }, copy: { $extends: '{base}', small: { $value: { value: 8, unit: 'rem' }, $description: 'local', $extensions: { 'faye-ui.dev': { stableId: 'space-small' } } }, nested: { y: dimension(3) } } };
    const before = JSON.stringify(input), result = resolveDTCG(input);
    assert.equal(result.tokens['copy.small'].$value.value, 8);
    assert.equal(result.tokens['copy.nested.x'].$value.value, 2);
    assert.equal(result.tokens['copy.nested.y'].$value.value, 3);
    assert.equal(result.tokens['copy.$root'].$value.value, 1);
    assert.equal(result.tokens['copy.small'].$extensions['faye-ui.dev'].stableId, 'space-small');
    assert.equal(JSON.stringify(result.source), before); assert.equal(JSON.stringify(input), before);
    assert.ok(Object.isFrozen(result.tokens['copy.small'].$value));
});
test('DTCG token and escaped/component JSON pointers resolve independently', () => {
    const result = resolveDTCG({ 'a/b~c': color, primary: { $type: 'color', $value: '{a/b~c}' }, red: { $type: 'number', $ref: '#/a~1b~0c/$value/components/0' }, dims: { x: dimension(4), y: { $type: 'dimension', $value: { value: { $ref: '#/dims/x/$value/value' }, unit: 'px' } } } });
    assert.equal(result.tokens.red.$value, 0.2); assert.equal(result.tokens['dims.y'].$value.value, 4);
    assert.deepEqual(result.tokens.primary.$value, color.$value);
});
test('DTCG rejects all reference cycle kinds and mismatches', () => {
    for (const value of [
        { a: { $extends: '{b}' }, b: { $extends: '{a}' } },
        { a: { $type: 'number', $value: '{b}' }, b: { $type: 'number', $value: '{a}' } },
        { a: { $type: 'number', $value: { $ref: '#/a/$value' } } },
        { a: dimension(1), b: { $type: 'number', $value: '{a}' } },
        { a: { $type: 'number', $ref: '#/missing' } },
        { a: { $type: 'number', $ref: '#/a/~2' } },
    ]) assert.throws(() => resolveDTCG(value), /cycle|mismatch|unresolved|escape/);
});
test('DTCG composites use resolved members and never flatten nested shadow arrays', () => {
    const shadow = { color: '{color}', offsetX: '{d}', offsetY: '{d}', blur: '{d}', spread: '{d}', inset: true };
    const result = resolveDTCG({ color, d: dimension(2), shadow: { $type: 'shadow', $value: shadow }, border: { $type: 'border', $value: { color: '{color}', width: '{d}', style: 'solid' } }, type: { $type: 'typography', $value: { fontFamily: ['Arial', 'sans-serif'], fontWeight: 'semi-bold', fontSize: '{d}', letterSpacing: '{d}', lineHeight: 1.5 } } });
    assert.equal(result.tokens.shadow.$value.blur.value, 2); assert.equal(result.tokens.type.$value.fontWeight, 'semi-bold');
    assert.throws(() => resolveDTCG({ a: { $type: 'shadow', $value: [shadow] }, b: { $type: 'shadow', $value: ['{a}'] }, color, d: dimension(2) }), /flatten/);
});
test('DTCG validates units, easing, weight, names, unknown types and unsafe input', () => {
    for (const value of [
        { a: { $type: 'dimension', $value: { value: 0, unit: 'em' } } },
        { a: { $type: 'fontWeight', $value: 'Bold' } },
        { a: { $type: 'cubicBezier', $value: [2, 0, 1, 1] } },
        { a: { $type: 'string', $value: 'not a DTCG type' } },
        { 'a.b': dimension(1) }, { a: { $value: 1 } },
        JSON.parse('{"__proto__":{"polluted":true}}'),
    ]) assert.throws(() => resolveDTCG(value));
});
test('DTCG resolver merges sets in order and resolves aliases after modifiers', () => {
    const doc = { version: '2025.10', sets: { base: { sources: [{ $ref: 'foundation/base.json' }] } }, modifiers: { theme: { contexts: { light: [], dark: [{ $ref: 'dark.json' }] }, default: 'light' } }, resolutionOrder: [{ $ref: '#/sets/base' }, { $ref: '#/modifiers/theme' }] };
    const files = { 'foundation/base.json': { original: dimension(4), alias: { $type: 'dimension', $value: '{original}' } }, 'dark.json': { original: dimension(12) } };
    const dark = resolveDTCGResolver(doc, { files, inputs: { theme: 'dark' } });
    assert.equal(dark.tokens.alias.$value.value, 12); assert.equal(dark.selection.theme, 'dark');
    assert.equal(resolveDTCGResolver(doc, { files }).tokens.alias.$value.value, 4);
    assert.throws(() => resolveDTCGResolver(doc, { files, inputs: { theme: true } }), /input/);
    assert.throws(() => resolveDTCGResolver(doc, { files, inputs: { Theme: 'dark' } }), /unknown/);
});
test('DTCG resolver supports inline sets, external relative set references and fails closed', () => {
    const base = { version: '2025.10', resolutionOrder: [{ name: 'base', type: 'set', sources: [{ $ref: 'dir/set.json' }] }] };
    const files = { 'dir/set.json': { sources: [{ $ref: 'tokens.json' }] }, 'dir/tokens.json': { x: dimension(3) } };
    assert.equal(resolveDTCGResolver(base, { files }).tokens.x.$value.value, 3);
    assert.throws(() => resolveDTCGResolver(base), /explicit files map/);
    assert.throws(() => resolveDTCGResolver({ ...base, resolutionOrder: [base.resolutionOrder[0], base.resolutionOrder[0]] }), /portable|repeated|duplicate/);
    assert.throws(() => resolveDTCGResolver({ version: '2025.10', sets: { a: { sources: [{ $ref: '#/sets/a' }] } }, resolutionOrder: [{ $ref: '#/sets/a' }] }), /cycle/);
});
test('DTCG resolver rejects missing selections, empty contexts and oversized products', () => {
    const item = { name: 'theme', type: 'modifier', contexts: { light: [], dark: [] } };
    assert.throws(() => resolveDTCGResolver({ version: '2025.10', resolutionOrder: [item] }), /input/);
    assert.throws(() => resolveDTCGResolver({ version: '2025.10', resolutionOrder: [{ ...item, contexts: {} }] }), /no contexts/);
    const items = Array.from({ length: 9 }, (_, i) => ({ ...structuredClone(item), name: 'm' + i, default: 'light' }));
    assert.throws(() => resolveDTCGResolver({ version: '2025.10', resolutionOrder: items }), /256/);
});
test('DTCG JSON source round trips and composite snapshots preserve declared semantics', () => {
    const doc = { color, d: dimension(2), inherited: { $type: 'number', a: { $value: 3 }, b: { $ref: '#/inherited/a/$value' } }, groupCopy: { $ref: '#/inherited', extra: { $type: 'number', $value: 4 } }, duration: { $type: 'duration', $value: { value: 1, unit: 's' } }, transition: { $type: 'transition', $value: { duration: '{duration}', delay: { value: 0, unit: 'ms' }, timingFunction: [0, 0, 1, 1] } }, stroke: { $type: 'strokeStyle', $value: { dashArray: ['{d}'], lineCap: 'round' } }, gradient: { $type: 'gradient', $value: [{ color: '{color}', position: -2 }, { color: '{color}', position: 2 }] } };
    const r = parseDTCG(serializeDTCG(doc));
    assert.deepEqual(r.source, doc); assert.equal(r.tokens['groupCopy.b'].$value, 3); assert.equal(r.tokens.gradient.$value[0].position, 0); assert.equal(r.tokens.gradient.$value[1].position, 1); assert.equal(r.source.gradient.$value[0].position, -2);
    assert.equal(r.tokens.transition.$value.duration.unit, 's');
    assert.throws(() => resolveDTCG({ color: { ...color, $value: { colorSpace: 'hsl', components: [360, 50, 50] } } }), /range/);
});
test('DTCG reference expansion is bounded independently of shallow input depth', () => {
    const document = Object.fromEntries(Array.from({ length: 180 }, (_, i) => ['t' + i, { $type: 'number', $value: i === 179 ? 1 : '{t' + (i + 1) + '}' }]));
    assert.throws(() => resolveDTCG(document), /complexity/);
});
test('inherited token types apply to arbitrary metadata property pointers', () => {
    const doc = { $extensions: { 'faye-ui.dev': { sample: 7 } }, numeric: { $type: 'number', value: { $ref: '#/$extensions/faye-ui.dev/sample' } } };
    assert.equal(resolveDTCG(doc).tokens['numeric.value'].$value, 7);
});
