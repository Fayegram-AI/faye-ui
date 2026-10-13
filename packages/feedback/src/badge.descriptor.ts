import { validateDescriptor } from '@fayegram-ai/contracts';
export const badgeDescriptor = validateDescriptor({ schemaVersion: 1, name: 'badge', parts: ['root', 'label', 'dot'], variants: { tone: ['neutral', 'accent', 'success', 'warning', 'danger'], overflow: ['nowrap', 'wrap'] }, defaults: { tone: 'neutral', overflow: 'nowrap' } });
