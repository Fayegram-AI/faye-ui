import type { ComponentDescriptor } from '@fayegram-ai/contracts';
export const timelineDescriptor = { "schemaVersion": 1, "name": "timeline", "parts": ["root"], "variants": {"position":["end","start","alternate","alternate-reverse"]}, "states": [], "defaults": {"position":"end"} } as const satisfies ComponentDescriptor;
