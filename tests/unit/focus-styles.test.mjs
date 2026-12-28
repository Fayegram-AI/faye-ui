import assert from 'node:assert/strict';
import { glob, readFile } from 'node:fs/promises';
import test from 'node:test';
import postcss from 'postcss';

test('Components delegate focus and highlighted-option paint to the policy', async () => {
    const conflicts = [];
    const sources = ['packages/*/src/**/*.css'];
    for await (const file of glob(sources)) {
        // All generated entrypoints draw the same framework-owned focus cue.
        if (['packages/provider/src/_focus.css', 'packages/tokens/src/theme.css', 'packages/tokens/src/accessibility.css'].includes(file)) continue;
        const root = postcss.parse(await readFile(file, 'utf8'), { from: file });
        root.walkRules(rule => {
            if (!/:focus\b|:hover\b|\[(?:data-faye-ui-focus-ring|data-(?:highlighted|preview|pressed|selected)|aria-(?:pressed|selected|current))\b/.test(rule.selector)) return;
            rule.walkDecls(/^(?:outline(?:-.+)?|box-shadow|background(?:-color)?|border-color)$/, declaration => {
                if (declaration.value !== 'none' && declaration.value !== '0')
                    conflicts.push(`${file}:${rule.source.start.line} ${rule.selector} → ${declaration.prop}`);
            });
        });
    }
    assert.deepEqual(conflicts, []);
});
