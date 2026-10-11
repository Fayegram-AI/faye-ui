import type { ComponentDescriptor } from '@fayegram-ai/contracts';
export const numberFieldDescriptor = {
    "schemaVersion": 1,
    "name": "number-field",
    "parts": [
        "root",
        "group",
        "input",
        "increment",
        "decrement",
        "scrub-area",
        "scrub-area-cursor"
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
