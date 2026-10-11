import type { ComponentDescriptor } from '@fayegram-ai/contracts';
export const fieldsetDescriptor = {
    "schemaVersion": 1,
    "name": "fieldset",
    "parts": [
        "root",
        "legend"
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
