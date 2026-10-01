import type { ComponentDescriptor } from '@faye-ui/contracts';
export const alertDialogDescriptor = {
    "schemaVersion": 1,
    "name": "alert-dialog",
    "parts": [
        "trigger",
        "backdrop",
        "popup",
        "title",
        "description",
        "close",
        "viewport"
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
