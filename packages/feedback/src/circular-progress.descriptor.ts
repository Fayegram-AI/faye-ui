import type { ComponentDescriptor } from '@fayegram-ai/contracts';
export const circularProgressDescriptor = { schemaVersion: 1, name: 'circular-progress', parts: ['root', 'track', 'indicator'], variants: { size: ['sm', 'md', 'lg'] }, defaults: { size: 'md' } } as const satisfies ComponentDescriptor;
