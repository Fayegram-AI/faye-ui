import assert from 'node:assert/strict';
import { glob, readFile } from 'node:fs/promises';
import test from 'node:test';
import postcss from 'postcss';

// A selection persists after focus moves. Its fill belongs to the control,
// while the focus outline and transient interaction cues belong to the policy.
function conflictsWithFocusPolicy(selector, property) {
    if (/:focus\b|:hover\b|\[data-(?:faye-ui-focus-ring|highlighted|preview)\b/.test(selector))
        return true;
    return /\[(?:data-(?:pressed|selected)|aria-(?:pressed|selected|current))(?=[\s~|^$*=\]])/.test(selector)
        && /^(?:outline|box-shadow)/.test(property);
}

test('persistent selection permits fills but cannot replace or duplicate focus cues', () => {
    for (const state of ['[aria-pressed=true]', '[data-pressed]', '[data-selected]', '[aria-selected=true]', '[aria-current=page]']) {
        assert.equal(conflictsWithFocusPolicy(state, 'background-color'), false);
        assert.equal(conflictsWithFocusPolicy(state, 'outline'), true);
        assert.equal(conflictsWithFocusPolicy(state, 'box-shadow'), true);
        for (const cue of [':focus-visible', ':hover', '[data-highlighted]', '[data-preview]', '[data-faye-ui-focus-ring]'])
            assert.equal(conflictsWithFocusPolicy(state + cue, 'background'), true);
    }
});

test('Components delegate focus and highlighted-option paint to the policy', async () => {
    const conflicts = [];
    const sources = ['packages/*/src/**/*.css'];
    for await (const file of glob(sources)) {
        // All generated entrypoints draw the same framework-owned focus cue.
        if (['packages/provider/src/_focus.css', 'packages/tokens/src/theme.css', 'packages/tokens/src/accessibility.css'].includes(file)) continue;
        const root = postcss.parse(await readFile(file, 'utf8'), { from: file });
        root.walkRules(rule => {
            rule.walkDecls(/^(?:outline(?:-.+)?|box-shadow|background(?:-color)?|border-color)$/, declaration => {
                if (declaration.value !== 'none' && declaration.value !== '0'
                    && conflictsWithFocusPolicy(rule.selector, declaration.prop))
                    conflicts.push(`${file}:${rule.source.start.line} ${rule.selector} → ${declaration.prop}`);
            });
        });
    }
    assert.deepEqual(conflicts, []);
});
