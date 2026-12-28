import { createRef } from 'react';
import { SelectField } from '@fayegram-ai/faye-ui/controls/select';
import { Accordion } from '@fayegram-ai/faye-ui/navigation/accordion';

const ref=createRef<HTMLButtonElement|HTMLSelectElement>();
export const adaptive=<SelectField ref={ref} nativeOnMobile native={false} name="place" required value="coast" onValueChange={value=>value?.toUpperCase()} variant="plain" size="sm" tone="accent" items={[{value:'coast',label:'Coast'},{value:'garden',label:'Garden',disabled:true}]}/>;
export const disclosure=<Accordion.Item value="details" variants={{variant:'outlined'}}><Accordion.Header><Accordion.Trigger indicatorPosition="end" indicator={<span>⌄</span>}>Details</Accordion.Trigger></Accordion.Header><Accordion.Panel>Details content</Accordion.Panel></Accordion.Item>;
// @ts-expect-error Native adaptive fields use string values; compound Select supports object values.
export const objectValue=<SelectField value={{id:1}} items={[]}/>;
// @ts-expect-error Native option labels must be strings.
export const richLabel=<SelectField items={[{value:'coast',label:<b>Coast</b>}]}/>;
