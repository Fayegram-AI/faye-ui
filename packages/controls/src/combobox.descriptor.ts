import type { ComponentDescriptor } from '@fayegram-ai/contracts';
export const comboboxDescriptor = {
    "schemaVersion": 1,
    "name": "combobox",
    "parts": [
        "label",
        "input",
        "input-group",
        "trigger",
        "clear",
        "icon",
        "positioner",
        "popup",
        "item",
        "item-indicator",
        "group",
        "group-label",
        "chips",
        "chip",
        "chip-remove",
        "empty",
        "status",
        "row"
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
        ],
        "variant": [
            "outline",
            "filled",
            "plain"
        ]
    },
    "defaults": {
        "size": "md",
        "tone": "neutral",
        "variant": "outline"
    }
} as const satisfies ComponentDescriptor;
