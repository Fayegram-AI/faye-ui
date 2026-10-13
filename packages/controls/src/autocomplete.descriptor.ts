import { validateDescriptor } from '@fayegram-ai/contracts';
export const autocompleteDescriptor = validateDescriptor({
    "schemaVersion": 1,
    "name": "autocomplete",
    "parts": [
        "input",
        "input-group",
        "trigger",
        "icon",
        "clear",
        "backdrop",
        "positioner",
        "popup",
        "arrow",
        "status",
        "empty",
        "row",
        "item",
        "group",
        "group-label",
        "separator"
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
