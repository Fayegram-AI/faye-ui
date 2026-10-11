import type { ComponentDescriptor } from '@fayegram-ai/contracts';
export const popoverDescriptor = {
    "schemaVersion": 1,
    "name": "popover",
    "parts": [
        "trigger",
        "positioner",
        "popup",
        "title",
        "description",
        "close",
        "arrow"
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
