import type { ComponentDescriptor } from '@fayegram-ai/contracts';
export const accordionDescriptor = {
    "schemaVersion": 1,
    "name": "accordion",
    "parts": [
        "item",
        "header",
        "trigger",
        "panel"
    ],
    "variants": {
        "size": [
            "sm",
            "md",
            "lg"
        ],
        "tone": [
            "neutral",
            "accent",
            "danger"
        ]
    },
    "defaults": {
        "size": "md",
        "tone": "neutral"
    }
} as const satisfies ComponentDescriptor;
