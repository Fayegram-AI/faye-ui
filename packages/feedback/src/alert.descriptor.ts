import { validateDescriptor } from '@faye-ui/contracts';
export const alertDescriptor = validateDescriptor({ "schemaVersion": 1, "name": "alert", "parts": ["root", "title", "description"], "variants": { "tone": ["neutral", "accent", "success", "warning", "danger"] } });
