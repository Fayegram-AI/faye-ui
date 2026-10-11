import type { ComponentDescriptor } from '@fayegram-ai/contracts';
export const radioDescriptor = {
    "schemaVersion": 1,
    "name": "radio",
    "parts": [
        "root",
        "indicator"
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
