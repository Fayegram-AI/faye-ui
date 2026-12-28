import type { ComponentDescriptor } from '@fayegram-ai/contracts';
import { pickerAttachment } from './_picker-attachment.js';
export const selectDescriptor = {
    "schemaVersion": 1,
    "name": "select",
    "parts": [
        "trigger",
        "value",
        "icon",
        "backdrop",
        "positioner",
        "popup",
        "arrow",
        "list",
        "item",
        "item-text",
        "item-indicator",
        "group",
        "group-label",
        "scroll-up-arrow",
        "scroll-down-arrow"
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
