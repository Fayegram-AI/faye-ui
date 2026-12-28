import { createRef } from 'react';
import { Autocomplete } from '@fayegram-ai/faye-ui/controls/autocomplete';
import { Combobox } from '@fayegram-ai/faye-ui/controls/combobox';
import { Select } from '@fayegram-ai/faye-ui/controls/select';

const ref=createRef<HTMLDivElement>();
export const auto=<Autocomplete.Positioner ref={ref} sideOffset="auto" variants={{attachment:'attached'}} render={(props,state)=><div {...props} data-empty={state.empty}/>}/>;
export const combo=<Combobox.Positioner sideOffset={({anchor})=>anchor.height/2} variants={{attachment:'detached'}}><Combobox.Arrow ref={ref} render={(props,state)=><div {...props} data-open={state.open}/>}/></Combobox.Positioner>;
export const select=<Select.Positioner alignItemWithTrigger={false} sideOffset={0} variants={{attachment:'attached'}}><Select.Arrow ref={ref}/></Select.Positioner>;
// @ts-expect-error Only the shared named attachment values are built in.
export const invalidAttachment=<Select.Positioner variants={{attachment:'floating'}}/>;
// @ts-expect-error Automatic is the only string offset; exact distances are numbers/callbacks.
export const invalidOffset=<Combobox.Positioner sideOffset="6px"/>;
