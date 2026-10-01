import { validateDescriptor } from '@faye-ui/contracts';
export const badgeDescriptor = validateDescriptor({ "schemaVersion": 1, "name": "badge", "parts": ["root"], "variants": { "tone": ["neutral", "accent", "success", "warning", "danger"] } });
