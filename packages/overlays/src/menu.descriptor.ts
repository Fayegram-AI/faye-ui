import type { ComponentDescriptor } from '@fayegram-ai/contracts';
export const menuDescriptor = {
    "schemaVersion": 1,
    "name": "menu",
    "parts": [
        "trigger",
        "positioner",
        "popup",
        "item",
        "item-indicator",
        "checkbox-item",
        "radio-item",
        "group",
        "group-label",
        "separator",
        "submenu-trigger"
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
