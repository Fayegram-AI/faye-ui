import type { ComponentDescriptor } from '@fayegram-ai/contracts';
export const headingDescriptor = {
    "schemaVersion": 1,
    "name": "heading",
    "parts": [
        "root"
    ],
    "variants": {
        "size": [
            "sm",
            "md",
            "lg",
            "xl"
        ],
        "variant": [
            "display",
            "heading-1",
            "heading-2",
            "heading-3",
            "heading-4",
            "heading-5",
            "heading-6",
            "body",
            "body-large",
            "caption",
            "label",
            "overline",
            "code"
        ]
    },
    "defaults": {
        "variant": "heading-2"
    }
} as const satisfies ComponentDescriptor;
