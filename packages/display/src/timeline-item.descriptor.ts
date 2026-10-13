import type { ComponentDescriptor } from '@fayegram-ai/contracts';
export const timelineItemDescriptor = {
    "schemaVersion": 1,
    "name": "timeline-item",
    "parts": [
        "root",
        "marker",
        "timestamp",
        "content",
        "opposite"
    ],
    "variants": {
        "tone": [
            "neutral",
            "accent",
            "success",
            "danger"
        ]
    },
    "defaults": {
        "tone": "neutral"
    }
} as const satisfies ComponentDescriptor;
