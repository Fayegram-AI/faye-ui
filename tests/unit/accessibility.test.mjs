import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resolveAccessibility, defaultAccessibility } from '../../packages/contracts/dist/accessibility.js';
import { themeScopeAttributes } from '../../packages/contracts/dist/scope.js';

test('accessibility defaults preserve automatic presentation and explicit values override per property', () => {
    assert.deepEqual(resolveAccessibility(), { focus: 'auto', hints: 'auto', contrast: 'system' });
    const parent = { focus: 'always', hints: 'always', contrast: 'more' };
    assert.deepEqual(resolveAccessibility(parent, { focus: 'auto', hints: undefined }), { focus: 'auto', hints: 'always', contrast: 'more' });
    assert.deepEqual(parent, { focus: 'always', hints: 'always', contrast: 'more' });
    assert.ok(Object.isFrozen(defaultAccessibility));
});
test('invalid accessibility options fail before a portable scope is emitted', () => {
    for (const value of [null, [], false, { focus: 'never' }, { hints: false }, { contrast: 'normal' }, { motion: 'reduce' }, { focus: null }]) assert.throws(() => resolveAccessibility(value));
    assert.throws(() => themeScopeAttributes({ themeId: 'faye-ui', scheme: 'light', accessibility: { focus: 'never' } }));
});
test('portable theme scopes include automatic resets and optional explicit presentation', () => {
    const normal = themeScopeAttributes({ themeId: 'faye-ui', scheme: 'light' });
    assert.equal(normal['data-faye-ui-focus'], 'auto');
    assert.equal(normal['data-faye-ui-hints'], 'auto');
    assert.equal(normal['data-faye-ui-contrast'], 'system');
    const explicit = themeScopeAttributes({ themeId: 'faye-ui', scheme: 'dark', accessibility: { focus: 'always', contrast: 'more' }, motion: 'reduced' });
    assert.equal(explicit['data-faye-ui-focus'], 'always');
    assert.equal(explicit['data-faye-ui-motion'], 'reduced');
});
