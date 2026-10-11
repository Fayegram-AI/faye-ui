import type { ComponentDescriptor } from '@fayegram-ai/contracts';
export const tooltipDescriptor = {
    "schemaVersion": 1,
    "name": "tooltip",
    "parts": [
        "trigger",
        "positioner",
        "popup",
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
