import type { ComponentDescriptor } from '@fayegram-ai/contracts';
export const menuDescriptor = {
    "schemaVersion": 1,
    "name": "menu",
    "parts": [
        "trigger",
        "backdrop",
        "positioner",
        "popup",
        "arrow",
        "viewport",
        "item",
        "item-indicator",
        "checkbox-item",
        "checkbox-item-indicator",
        "radio-group",
        "radio-item",
        "radio-item-indicator",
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
