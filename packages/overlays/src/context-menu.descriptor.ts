import type { ComponentDescriptor } from '@fayegram-ai/contracts';
export const contextMenuDescriptor = {
    "schemaVersion": 1,
    "name": "context-menu",
    "parts": [
        "trigger"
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
