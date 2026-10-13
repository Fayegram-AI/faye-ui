import type { ComponentDescriptor } from '@fayegram-ai/contracts';
export const imageListDescriptor = {schemaVersion:1,name:'image-list',parts:['root','item','media','caption','actions'],variants:{variant:['standard','quilted','woven']},defaults:{variant:'standard'}} as const satisfies ComponentDescriptor;
