import type { ComponentDescriptor } from '@fayegram-ai/contracts';
export const scrollAreaDescriptor = {
    "schemaVersion": 1,
    "name": "scroll-area",
    "parts": [
        "root",
        "viewport",
        "scrollbar",
        "thumb",
        "corner",
        "content"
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
