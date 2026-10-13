import type { ComponentDescriptor } from '@fayegram-ai/contracts';
export const badgeIndicatorDescriptor = {
    "schemaVersion": 1,
    "name": "badge-indicator",
    "parts": [
        "root",
        "indicator"
    ],
    "variants": {
        "overlap": ["rectangular","circular"],
        "tone": [
            "accent",
            "danger"
        ],
        "position": [
            "start",
            "end",
            "top-start",
            "top-end",
            "bottom-start",
            "bottom-end"
        ]
    },
    "defaults": {
        "overlap": "rectangular",
        "tone": "accent",
        "position": "end"
    }
} as const satisfies ComponentDescriptor;
