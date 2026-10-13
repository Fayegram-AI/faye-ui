import type { ComponentDescriptor } from '@fayegram-ai/contracts';
export const inputGroupDescriptor = {
    "schemaVersion": 1,
    "name": "input-group",
    "parts": [
        "root",
        "adornment"
    ],
    "variants": {
        "variant": [
            "outline",
            "filled",
            "plain"
        ]
    },
    "states": [
        "focus-visible",
        "disabled",
        "invalid"
    ],
    "defaults": {
        "variant": "outline"
    }
} as const satisfies ComponentDescriptor;
