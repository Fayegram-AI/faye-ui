import type { ComponentDescriptor } from '@fayegram-ai/contracts';
export const spinnerDescriptor = { schemaVersion: 1, name: 'spinner', parts: ['root'], variants: { size: ['sm', 'md', 'lg'] }, defaults: { size: 'md' } } as const satisfies ComponentDescriptor;
export const skeletonDescriptor = { schemaVersion: 1, name: 'skeleton', parts: ['root'], variants: { shape: ['text', 'rectangle', 'circle'], animation: ['pulse', 'wave', 'none'] }, defaults: { shape: 'rectangle', animation: 'pulse' } } as const satisfies ComponentDescriptor;
