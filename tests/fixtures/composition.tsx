import {useMemo,useState} from 'react';
import {FayeUIProvider,ThemeScope,type TokenVariables} from '@fayegram-ai/faye-ui/provider/provider';
import {Input} from '@fayegram-ai/faye-ui/controls/input';
import {InputGroup} from '@fayegram-ai/faye-ui/controls/input-group';
import {TextField} from '@fayegram-ai/faye-ui/controls/text-field';
import {TextareaField} from '@fayegram-ai/faye-ui/controls/textarea-field';
import {AutosizeTextarea} from '@fayegram-ai/faye-ui/controls/autosize-textarea';
import {NativeSelect} from '@fayegram-ai/faye-ui/controls/native-select';
import {Text} from '@fayegram-ai/faye-ui/core/text';
import {Button} from '@fayegram-ai/faye-ui/controls/button';
import {Stack,Grid} from '@fayegram-ai/faye-ui/layout/layout';

export function CompositionFixture(){
    const query=new URLSearchParams(location.search),mode=query.get('case')??'settings',variant=query.get('variant')==='plain'?'plain':'filled';
    const[defaults,setDefaults]=useState(0),[changes,setChanges]=useState(0),[submitted,setSubmitted]=useState('No submission');
    const settings=[{component:'input',parts:{root:{required:true,'aria-describedby':'shared-field-help',onChange:()=>setDefaults(n=>n+1),...(mode==='profile'?{}:{variant})}}},{component:'textarea',parts:{root:{required:true,'aria-describedby':'shared-field-help',onChange:()=>setDefaults(n=>n+1)}}}];
    const profiles=mode==='profile'?[{schemaVersion:1 as const,id:'fixture-input',component:'input',defaults:{variant},classes:{}}]:[];
    const explicit=mode==='explicit'?{variant:'outline' as const,required:false}:{};
    return <ThemeScope settings={settings} profiles={profiles}><Stack gap="4" style={{padding:24,maxWidth:760}} data-composition-fixture><h2>Plan your next visit</h2><p id="shared-field-help">Use details shared with your host.</p>
        <form aria-label="Visit details" onSubmit={event=>{event.preventDefault();setSubmitted(JSON.stringify(Object.fromEntries(new FormData(event.currentTarget))))}}><Stack gap="4">
            <Grid columns={{base:1,md:2}} gap="4"><TextField label="Your name" name="name" description="How should we greet you?" onChange={()=>setChanges(n=>n+1)} {...explicit}/><TextField label="Budget" name="budget" description="Your preferred daily budget." startAdornment={<span aria-hidden="true">$</span>} onChange={()=>setChanges(n=>n+1)} {...explicit}/></Grid>
            <TextField label="Guests" name="guests" description="How many people are coming?" endAdornment={<span aria-hidden="true">people</span>} onChange={()=>setChanges(n=>n+1)} {...explicit}/>
            <TextareaField label="Notes" name="notes" description="Anything else we should know?" rows={3} onChange={()=>setChanges(n=>n+1)}/>
            <Button type="submit" variant="solid">Continue</Button>
        </Stack></form>{mode==='explicit' && <Grid columns={{base:1,md:2}} gap="4"><InputGroup><Input aria-label="Inherited group" variant={variant}/></InputGroup><InputGroup variant="outline"><Input aria-label="Explicit group" variant={variant}/></InputGroup></Grid>}<output data-configured-changes>{defaults}</output><output data-instance-changes>{changes}</output><output data-visit-submission><Text>{submitted}</Text></output>
    </Stack><LiveTextareaFixture/></ThemeScope>;
}

function LiveTextareaFixture(){
    const[large,setLarge]=useState(false),[padded,setPadded]=useState(false),[source,setSource]=useState('settings'),[adorned,setAdorned]=useState(false);
    // Keep unrelated contexts stable so each sizing source is tested independently.
    const settings=useMemo(()=>[{component:'textarea',parts:{root:{required:false,style:{...(source==='settings'?{fontSize:large?24:12,lineHeight:large?'36px':'18px'}:{}),padding:padded?24:8}}}}],[source,source==='settings'&&large,padded]);
    const profiles=useMemo(()=>source==='profile'?[{schemaVersion:1 as const,id:'live-textarea',component:'textarea',defaults:{size:large?'lg':'sm'},classes:{}}]:[],[source,source==='profile'&&large]);
    const variables=useMemo(():TokenVariables=>source==='tokens'?{'--faye-ui-font-size-md':large?'24px':'12px','--faye-ui-line-normal':'1.5'}:{},[source,source==='tokens'&&large]);
    // A parent's settings can update without rerendering its application children.
    const fields=useMemo(()=><Stack gap="3"><AutosizeTextarea aria-label="Live notes" name="live-notes" minRows={3} maxRows={5} defaultValue={'First line\nSecond line\nThird line\nFourth line'}/><TextareaField label="Live composed notes" autosize minRows={3} maxRows={5} defaultValue={'First line\nSecond line\nThird line\nFourth line'}/></Stack>,[]);
    return <section data-live-textarea-fixture style={{padding:24,maxWidth:760}}><Stack gap="3"><h2>Live text sizing</h2><NativeSelect aria-label="Live sizing source" value={source} onChange={event=>setSource(event.target.value)}><option>settings</option><option>profile</option><option>tokens</option></NativeSelect><Button onClick={()=>setLarge(v=>!v)}>Toggle live typography</Button><Button onClick={()=>setPadded(v=>!v)}>Toggle live padding</Button><ThemeScope settings={settings} profiles={profiles} variables={variables}>{fields}</ThemeScope>
        <h2>Conditional adornments</h2><Button onClick={()=>setAdorned(v=>!v)}>Toggle conditional adornments</Button><TextField label="No adornment" required={false} defaultValue="Aligned text"/><TextField label="Conditional prefix" required={false} startAdornment={adorned&&<span>$</span>} defaultValue="Aligned text"/><TextField label="Conditional suffix" required={false} endAdornment={adorned&&<span>kg</span>} defaultValue="Aligned text"/>
    </Stack></section>;
}

/** A separate root is required: one provider owns the document theme. */
export function RootSizingFixture(){
    const[large,setLarge]=useState(false),[padded,setPadded]=useState(false),[scheme,setScheme]=useState<'light'|'dark'>('light'),[direction,setDirection]=useState<'ltr'|'rtl'>('ltr');
    const settings=useMemo(()=>[{component:'textarea',parts:{root:{style:{padding:padded?24:8}}}}],[padded]);
    const variables=useMemo(()=>({'--faye-ui-font-size-md':large?'24px':'12px','--faye-ui-line-normal':'1.5'}),[large]);
    const fields=useMemo(()=><Stack gap="3"><AutosizeTextarea aria-label="Live notes" minRows={3} maxRows={5} defaultValue={'First line\nSecond line\nThird line\nFourth line'}/><TextareaField label="Live composed notes" autosize minRows={3} maxRows={5} defaultValue={'First line\nSecond line\nThird line\nFourth line'}/></Stack>,[]);
    return <FayeUIProvider key={scheme} initialPreference={scheme} serverScheme={scheme} direction={direction} settings={settings} variables={variables}><section data-live-textarea-fixture style={{padding:24,maxWidth:760}}><Stack gap="3"><h2>Root text sizing</h2><NativeSelect aria-label="Fixture scheme" value={scheme} onChange={e=>setScheme(e.target.value as typeof scheme)}><option>light</option><option>dark</option></NativeSelect><NativeSelect aria-label="Fixture direction" value={direction} onChange={e=>setDirection(e.target.value as typeof direction)}><option>ltr</option><option>rtl</option></NativeSelect><NativeSelect aria-label="Live sizing source" defaultValue="root-tokens"><option>root-tokens</option></NativeSelect><Button onClick={()=>setLarge(v=>!v)}>Toggle live typography</Button><Button onClick={()=>setPadded(v=>!v)}>Toggle live padding</Button>{fields}</Stack></section></FayeUIProvider>;
}
