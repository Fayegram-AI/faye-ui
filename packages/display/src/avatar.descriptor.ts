import type { ComponentDescriptor } from '@fayegram-ai/contracts';
export const avatarDescriptor = {
    "schemaVersion": 1,
    "name": "avatar",
    "parts": [
        "root",
        "image",
        "fallback"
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
