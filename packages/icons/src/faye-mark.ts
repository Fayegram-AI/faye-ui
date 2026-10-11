import type { IconDefinition } from '@fayegram-ai/contracts/icon';

/** The Faye letterform, rendered in the current text color. */
export const FayeMark = {
    name: 'faye-mark',
    size: 32,
    viewBox: [0, 0, 32, 32],
    defaults: { fill: 'currentColor', stroke: 'none' },
    node: [['path', { d: 'M11 25V13H8V9h3V8c0-4 2-6 6-6h6v4h-5c-2 0-3 1-3 3h6v4h-6v12z' }]],
} as const satisfies IconDefinition;
