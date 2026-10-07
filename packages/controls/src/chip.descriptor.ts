import { validateDescriptor } from '@faye-ui/contracts';
export const chipDescriptor = validateDescriptor({ "schemaVersion": 1, "name": "chip", "parts": ["root", "label", "remove"], "variants": { "tone": ["neutral", "accent", "danger"] } });
