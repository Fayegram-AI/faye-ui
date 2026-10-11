import type { ComponentDescriptor } from '@fayegram-ai/contracts';
export const checkboxDescriptor = {
    "schemaVersion": 1,
    "name": "checkbox",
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
