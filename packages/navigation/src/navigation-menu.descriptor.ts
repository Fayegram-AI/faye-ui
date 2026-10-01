import type { ComponentDescriptor } from '@faye-ui/contracts';
export const navigationMenuDescriptor = {
    "schemaVersion": 1,
    "name": "navigation-menu",
    "parts": [
        "root",
        "list",
        "item",
        "trigger",
        "content",
        "link",
        "positioner",
        "popup",
        "viewport",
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
