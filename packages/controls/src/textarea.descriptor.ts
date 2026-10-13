import { validateDescriptor } from '@fayegram-ai/contracts';
export const textareaDescriptor = validateDescriptor({
    "schemaVersion": 1,
    "name": "textarea",
    "parts": [
        "root"
    ],
    "variants": {
        "variant": [
            "outline",
            "filled",
            "plain"
        ],
        "size": [
            "sm",
            "md",
            "lg"
        ]
    },
    "defaults": {
        "variant": "outline"
    }
});
