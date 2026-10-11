import type { ComponentDescriptor } from '@fayegram-ai/contracts';
export const textDescriptor = {
    "schemaVersion": 1,
    "name": "text",
    "parts": [
        "root"
    ],
    "variants": {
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
        ],
        "size": [
            "xs",
            "sm",
            "md",
            "lg",
            "xl",
            "2xl",
            "3xl",
            "4xl"
        ],
        "tone": [
            "default",
            "muted",
            "faint",
            "accent",
            "secondary",
            "danger",
            "success",
            "warning",
            "info"
        ],
        "weight": [
            "light",
            "normal",
            "medium",
            "semibold",
            "bold"
        ]
    },
    "defaults": {
        "variant": "body",
        "tone": "default"
    }
} as const satisfies ComponentDescriptor;
