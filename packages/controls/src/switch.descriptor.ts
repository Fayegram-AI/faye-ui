import type { ComponentDescriptor } from '@fayegram-ai/contracts';
export const switchDescriptor = {
    "schemaVersion": 1,
    "name": "switch",
    "parts": [
        "root",
        "thumb"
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
