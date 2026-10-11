import { validateDescriptor } from '@fayegram-ai/contracts';
export const chipDescriptor = validateDescriptor({ "schemaVersion": 1, "name": "chip", "parts": ["root", "label", "remove"], "variants": { "tone": ["neutral", "accent", "danger"] } });
