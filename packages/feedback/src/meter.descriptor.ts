import type { ComponentDescriptor } from '@fayegram-ai/contracts';
export const meterDescriptor = {
    "schemaVersion": 1,
    "name": "meter",
    "parts": [
        "root",
        "track",
        "indicator",
        "value",
        "label"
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
