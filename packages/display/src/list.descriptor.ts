import type { ComponentDescriptor } from '@fayegram-ai/contracts';
export const listDescriptor = { schemaVersion:1,name:'list',parts:['root','item','leading','content','trailing','button','subheader'],variants:{},states:['selected','disabled','hover','focus-visible'],defaults:{} } as const satisfies ComponentDescriptor;
