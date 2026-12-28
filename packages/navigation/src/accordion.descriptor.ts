import type { ComponentDescriptor } from '@fayegram-ai/contracts';
export const accordionDescriptor = {
    "schemaVersion": 1,
    "name": "accordion",
    "parts": [
        "root",
        "item",
        "header",
        "trigger",
        "panel"
    ],
    "variants": {
        "variant": ["divided", "plain", "outlined"],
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
        "variant": "divided",
        "size": "md",
        "tone": "neutral"
    }
} as const satisfies ComponentDescriptor;
