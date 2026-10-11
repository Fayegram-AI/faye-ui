import type { ComponentDescriptor } from '@fayegram-ai/contracts';
export const badgeIndicatorDescriptor = {
    "schemaVersion": 1,
    "name": "badge-indicator",
    "parts": [
        "root",
        "indicator"
    ],
    "variants": {
        "tone": [
            "accent",
            "danger"
        ],
        "position": [
            "start",
            "end"
        ]
    },
    "defaults": {
        "tone": "accent",
        "position": "end"
    }
} as const satisfies ComponentDescriptor;
