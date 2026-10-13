import type { ComponentDescriptor } from '@fayegram-ai/contracts';
export const tabsDescriptor = {
    "schemaVersion": 1,
    "name": "tabs",
    "parts": [
        "root",
        "list",
        "tab",
        "panel",
        "indicator",
        "scrollable-list",
        "scroll-button"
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
