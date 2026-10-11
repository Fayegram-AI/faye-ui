import type { ComponentDescriptor } from '@fayegram-ai/contracts';
export const surfaceDescriptor = { schemaVersion: 1, name: 'surface', parts: ['root'], variants: { variant: ['plain', 'subtle', 'outlined', 'raised', 'inset', 'inverse'], padding: ['none', 'sm', 'md', 'lg'] }, defaults: { variant: 'outlined', padding: 'md' } } as const satisfies ComponentDescriptor;
