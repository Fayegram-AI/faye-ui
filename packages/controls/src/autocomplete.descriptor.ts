import { validateDescriptor } from '@fayegram-ai/contracts';
import { pickerAttachment } from './_picker-attachment.js';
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
        "list",
        "item",
        "group",
        "group-label",
        "separator"
    ],
    "variants": {
        "attachment": pickerAttachment,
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
        "attachment": "attached",
        "variant": "outline"
    }
});
