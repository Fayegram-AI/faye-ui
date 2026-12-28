import test from 'node:test';import assert from 'node:assert/strict';import {maxTransitionTime} from '@fayegram-ai/faye-ui/motion/timing';
test('transition unit conversion',()=>assert.equal(maxTransitionTime('0.2s, 150ms','0s'),200));
test('negative delay reduces remaining duration',()=>assert.equal(maxTransitionTime('200ms','-50ms'),150));
test('transition lists repeat delays',()=>assert.equal(maxTransitionTime('100ms,300ms,200ms','50ms,0ms'),300));
test('zero duration reduced motion',()=>assert.equal(maxTransitionTime('0s','0s'),0));
