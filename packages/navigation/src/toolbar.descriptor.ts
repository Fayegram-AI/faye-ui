import type { ComponentDescriptor } from '@fayegram-ai/contracts';
export const toolbarDescriptor = {
    "schemaVersion": 1,
    "name": "toolbar",
    "parts": [
        "root",
        "button",
        "link",
        "input",
        "separator",
        "group"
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
