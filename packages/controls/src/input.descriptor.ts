import { validateDescriptor } from '@fayegram-ai/contracts';
export const inputDescriptor = validateDescriptor({
    "schemaVersion": 1,
    "name": "input",
    "parts": [
        "root"
    ],
    "variants": {
        "size": [
            "sm",
            "md",
            "lg"
        ],
        "variant": [
            "outline",
            "filled",
            "plain"
        ]
    },
    "defaults": {
        "variant": "outline"
    }
});
