import type { ComponentDescriptor } from '@fayegram-ai/contracts';
export const selectDescriptor = {
    "schemaVersion": 1,
    "name": "select",
    "parts": [
        "trigger",
        "value",
        "icon",
        "positioner",
        "popup",
        "item",
        "item-text",
        "item-indicator",
        "group",
        "group-label",
        "scroll-up-arrow",
        "scroll-down-arrow"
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
