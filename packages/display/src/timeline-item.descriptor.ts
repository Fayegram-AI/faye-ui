import type { ComponentDescriptor } from '@faye-ui/contracts';
export const timelineItemDescriptor = {
    "schemaVersion": 1,
    "name": "timeline-item",
    "parts": [
        "root",
        "marker",
        "timestamp",
        "content"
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
