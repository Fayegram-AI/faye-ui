import type { ComponentDescriptor } from '@fayegram-ai/contracts';
export const progressDescriptor = {
    "schemaVersion": 1,
    "name": "progress",
    "parts": [
        "root",
        "track",
        "indicator",
        "value",
        "label",
        "buffer"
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
