import { createRef } from 'react';
import { Slider } from '@fayegram-ai/faye-ui/controls/slider';
import { ScrollArea } from '@fayegram-ai/faye-ui/display/scroll-area';
import { FayeUIProvider, ThemeScope } from '@fayegram-ai/faye-ui/provider/provider';
import type { InteractionOptions } from '@fayegram-ai/faye-ui/contracts/interaction';
declare module '@fayegram-ai/faye-ui/contracts/interaction' { interface InteractionVariantOverrides { brand: true } }
const options: InteractionOptions = { variant: 'soft', level: 'enhanced', effects: { track: { type: 'expand', scale: 1.6, duration: 180 } } };
const example = <FayeUIProvider interaction={options}><ThemeScope interaction={{ variant: 'brand' }}><Slider.Root interaction={options} defaultValue={[20, 70] as const} onValueChange={value => { const first: number = value[0]; void first; }}/><Slider.DiscreteRoot interaction={options} allowedValues={[0, 3, 10]} defaultValue={3} onValueChange={value => { const scalar: number = value; void scalar; }}/><ScrollArea.Root ref={createRef<HTMLDivElement>()} interaction={options}/></ThemeScope></FayeUIProvider>;
// @ts-expect-error Unsupported level.
const badLevel: InteractionOptions = { level: 'extreme' };
// @ts-expect-error Highlight does not accept expansion geometry.
const badEffect: InteractionOptions = { effects: { track: { type: 'highlight', scale: 2 } } };
// @ts-expect-error The track is the only supported effect target.
const badTarget: InteractionOptions = { effects: { ripple: { type: 'expand' } } };
void [example, badLevel, badEffect, badTarget];
