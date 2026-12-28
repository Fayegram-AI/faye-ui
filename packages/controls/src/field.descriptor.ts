import type { ComponentDescriptor } from '@fayegram-ai/contracts';
export const fieldDescriptor = {
    "schemaVersion": 1,
    "name": "field",
    "parts": [
        "root",
        "label",
        "control",
        "description",
        "error"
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
