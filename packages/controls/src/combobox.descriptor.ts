import type { ComponentDescriptor } from '@fayegram-ai/contracts';
import { pickerAttachment } from './_picker-attachment.js';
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
        "backdrop",
        "positioner",
        "popup",
        "arrow",
        "list",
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
        "attachment": pickerAttachment,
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
        "attachment": "attached",
        "size": "md",
        "tone": "neutral",
        "variant": "outline"
    }
} as const satisfies ComponentDescriptor;
