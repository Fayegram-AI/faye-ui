import type { ComponentDescriptor } from '@faye-ui/contracts';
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
