import type { ComponentDescriptor } from '@fayegram-ai/contracts';
export const collapsibleDescriptor = {
    "schemaVersion": 1,
    "name": "collapsible",
    "parts": [
        "root",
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
