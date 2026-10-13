import { validateDescriptor } from '@fayegram-ai/contracts';
export const nativeSelectDescriptor = validateDescriptor({
    "schemaVersion": 1,
    "name": "native-select",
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
