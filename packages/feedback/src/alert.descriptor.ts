import { validateDescriptor } from '@fayegram-ai/contracts';
export const alertDescriptor = validateDescriptor({ "schemaVersion": 1, "name": "alert", "parts": ["root", "title", "description"], "variants": { "tone": ["neutral", "info", "success", "warning", "danger"] } });
