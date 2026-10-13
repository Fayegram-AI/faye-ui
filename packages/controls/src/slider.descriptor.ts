import type { ComponentDescriptor } from '@fayegram-ai/contracts';
export const sliderDescriptor = {
    "schemaVersion": 1,
    "name": "slider",
    "parts": [
        "root",
        "control",
        "track",
        "indicator",
        "thumb",
        "value",
        "marks"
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
