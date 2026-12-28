import test from 'node:test';
import assert from 'node:assert/strict';
import { mergeInteractionOptions, resolveInteractionOptions } from '@fayegram-ai/faye-ui/contracts/interaction';
import { mergeConfiguredProps } from '@fayegram-ai/faye-ui/provider/configuration-utils';

test('partial interaction overrides retain declarations and switching presets resolves new defaults', () => {
    const base = { variant: 'soft', effects: { track: { type: 'expand', scale: 1.6, duration: 240 } } };
    const next = mergeInteractionOptions(base, { level: 'enhanced', effects: { track: { type: 'expand', scale: 1.4 } } });
    assert.deepEqual(next, { variant: 'soft', level: 'enhanced', effects: { track: { type: 'expand', scale: 1.4, duration: 240 } } });
    assert.equal(base.effects.track.scale, 1.6);
    assert.equal(resolveInteractionOptions(mergeInteractionOptions({ variant: 'minimal' }, { variant: 'classic' })).track, 'none');
});
test('changing effect type drops obsolete parameters, including through component settings', () => {
    const next = mergeConfiguredProps({ interaction: { variant: 'soft', effects: { track: { type: 'expand', scale: 2, duration: 240 } } } }, { interaction: { effects: { track: { type: 'highlight' } } } });
    assert.deepEqual(next.interaction, { variant: 'soft', effects: { track: { type: 'highlight' } } });
    assert.equal(resolveInteractionOptions(next.interaction).scale, undefined);
    assert.equal(resolveInteractionOptions(next.interaction).highlight, true);
});
test('invalid geometry and duration options fail before CSS generation', () => {
    for (const scale of [0, .5, 2.1, Infinity, NaN]) assert.throws(() => resolveInteractionOptions({ effects: { track: { type: 'expand', scale } } }), RangeError);
    for (const duration of [-1, Infinity, NaN]) assert.throws(() => resolveInteractionOptions({ effects: { track: { type: 'expand', duration } } }), RangeError);
    assert.equal(resolveInteractionOptions({ effects: { track: { type: 'expand', scale: 1, duration: 0 } } }).duration, 0);
});
