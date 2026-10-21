import type { ComponentDescriptor } from '@fayegram-ai/contracts';
export const toastDescriptor = {
    "schemaVersion": 1,
    "name": "toast",
    "parts": [
        "viewport",
        "positioner",
        "arrow",
        "root",
        "content",
        "icon",
        "message",
        "actions",
        "title",
        "description",
        "close",
        "action"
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
            "secondary",
            "info",
            "success",
            "warning",
            "danger"
        ]
    },
    "defaults": {
        "size": "md",
        "tone": "neutral"
    }
} as const satisfies ComponentDescriptor;
