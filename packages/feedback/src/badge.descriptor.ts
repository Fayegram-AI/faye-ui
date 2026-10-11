import { validateDescriptor } from '@fayegram-ai/contracts';
export const badgeDescriptor = validateDescriptor({ "schemaVersion": 1, "name": "badge", "parts": ["root"], "variants": { "tone": ["neutral", "accent", "success", "warning", "danger"] } });
