import type { ComponentDescriptor } from '@fayegram-ai/contracts';
export const dialogDescriptor = {
    "schemaVersion": 1,
    "name": "dialog",
    "parts": [
        "trigger",
        "backdrop",
        "popup",
        "title",
        "description",
        "close",
        "viewport",
        "header",
        "body",
        "actions"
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
