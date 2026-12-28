import { useEffect, useState, type ComponentProps, type CSSProperties } from 'react';
import { FayeUIProvider, ThemeScope } from '@fayegram-ai/faye-ui/provider/provider';
import { Autocomplete } from '@fayegram-ai/faye-ui/controls/autocomplete';
import { Combobox } from '@fayegram-ai/faye-ui/controls/combobox';
import { Select } from '@fayegram-ai/faye-ui/controls/select';

const fruitItems=['Apple','Apricot','Banana'];
export function PickerAttachmentFixture() {
    const params=new URLSearchParams(location.search);
    const kind=params.get('picker')??'autocomplete';
    const items=params.has('longList')?[...fruitItems,...Array.from({length:30},(_,index)=>`Fruit ${index+1}`)]:fruitItems;
    const [attachment,setAttachment]=useState<'attached'|'detached'>(params.get('attachment')==='detached'?'detached':'attached');
    const [arrow,setArrow]=useState(params.has('arrow'));
    const [largeArrow,setLargeArrow]=useState(params.has('largeArrow'));
    const [direction,setDirection]=useState<'ltr'|'rtl'>(params.get('direction')==='rtl'?'rtl':'ltr');
    const [changes,setChanges]=useState<unknown[]>([]);
    const [portalContainer,setPortalContainer]=useState<HTMLElement|null>(null);
    const portalScale=Number(params.get('portalScale')??1);
    const recordChange=(value:unknown)=>setChanges(previous=>[...previous,value]);
    // Fixture shortcuts also operate when Select focuses an option in its portal.
    useEffect(()=>{
        const handle=(event:KeyboardEvent)=>{
            if(event.key==='F2'){event.preventDefault();setArrow(value=>!value);}
            if(event.key==='F3'){event.preventDefault();setAttachment(value=>value==='attached'?'detached':'attached');}
            if(event.key==='F4'){event.preventDefault();setLargeArrow(value=>!value);}
            if(event.key==='F6'){event.preventDefault();setDirection(value=>value==='ltr'?'rtl':'ltr');}
        };
        document.addEventListener('keydown',handle,true);
        return()=>document.removeEventListener('keydown',handle,true);
    },[]);
    const offset=params.get('offset');
    const sideOffset=offset===null?undefined:offset==='auto'?'auto':offset==='callback'?()=>11:Number(offset);
    const positionerProps: Pick<ComponentProps<typeof Autocomplete.Positioner>,'sideOffset'|'side'|'variants'|'positionMethod'>={
        sideOffset, side:(params.get('side')??'bottom') as 'top'|'bottom'|'left'|'right'|'inline-start'|'inline-end',
        variants:params.has('profile')?undefined:{attachment},
        positionMethod:params.get('positionMethod')==='absolute'?'absolute':undefined,
    };
    const settings=params.has('providerOffset')?[{component:kind,parts:{positioner:{sideOffset:Number(params.get('providerOffset'))}}}]:[];
    const profiles=params.has('profile')?[{schemaVersion:1 as const,id:'detached-picker',component:kind,defaults:{attachment:'detached'},classes:{}}]:undefined;
    const group=params.has('group');
    const customStyle=(side:string):CSSProperties=>({width:24,height:12,...(side==='bottom'?{top:-11}:side==='top'?{bottom:-11}:side==='inline-start'?{insetInlineEnd:-17}:side==='inline-end'?{insetInlineStart:-17}:side==='left'?{right:-17}:{left:-17})});
    const Arrow=kind==='select'?Select.Arrow:kind==='combobox'?Combobox.Arrow:Autocomplete.Arrow;
    const arrowPart=arrow?<Arrow data-testid="picker-arrow" {...(largeArrow?{style:(state:{side:string})=>customStyle(state.side),children:<svg width="24" height="12" viewBox="0 0 24 12"><path d="M0 0H24L12 12Z"/></svg>}: {})}/>:null;
    return <FayeUIProvider applyToDocument={false} settings={settings} profiles={profiles}><ThemeScope direction={direction} scheme={params.get('scheme')==='dark'?'dark':'light'} density={params.get('density')==='compact'?'compact':'comfortable'}>
        <main ref={params.has('portalScale')?setPortalContainer:undefined} style={{minHeight:'100vh',background:'var(--faye-ui-color-canvas)',color:'var(--faye-ui-color-text)',fontFamily:'var(--faye-ui-font-body)',padding:24,boxSizing:'border-box',...(params.has('portalScale')?{position:'relative',transform:`scale(${Number(params.get('portalScaleX')??portalScale)},${portalScale})`,transformOrigin:'top left'}:{})}}>
            <h1 style={{fontSize:20}}>{kind}: picker attachment</h1>
            <p>F2: arrow · F3: attachment · F4: custom arrow · F6: direction</p>
            <output data-testid="picker-state">{attachment} / {arrow?'arrow':'no arrow'} / {direction}</output>
            <output data-testid="picker-changes">{JSON.stringify(changes)}</output>
            <section style={{width:280,maxWidth:'100%',marginInline:'auto',paddingBlockStart:params.has('flip')?'calc(100vh - 250px)':120}}>
                {kind==='select'?<Select.Root items={items.map(value=>({value,label:value}))} defaultValue="Apple">
                    <Select.Trigger data-testid="picker-anchor" aria-label="Fruit"><Select.Value/><Select.Icon/></Select.Trigger>
                    <Select.Portal container={portalContainer??undefined}><Select.Positioner {...positionerProps} alignItemWithTrigger={params.has('alignItem')} data-testid="picker-positioner"><Select.Popup data-testid="picker-popup">{arrowPart}{params.has('longList')&&<Select.ScrollUpArrow/>}<Select.List>{items.map(item=><Select.Item key={item} value={item}><Select.ItemText>{item}</Select.ItemText><Select.ItemIndicator/></Select.Item>)}</Select.List>{params.has('longList')&&<Select.ScrollDownArrow/>}</Select.Popup></Select.Positioner></Select.Portal>
                </Select.Root>:kind==='combobox'?<Combobox.Root items={items} multiple={params.has('multiple')} readOnly={params.has('readOnly')} onValueChange={recordChange}>
                    {group?<Combobox.InputGroup data-testid="picker-anchor"><Combobox.Input aria-label="Fruit"/><Combobox.Clear aria-label="Clear fruit"/><Combobox.Trigger aria-label="Show fruit"/></Combobox.InputGroup>:<Combobox.Input data-testid="picker-anchor" aria-label="Fruit"/>}
                    <Combobox.Portal container={portalContainer??undefined} keepMounted={params.has('keepMounted')}><Combobox.Positioner {...positionerProps} data-testid="picker-positioner"><Combobox.Popup data-testid="picker-popup">{arrowPart}<Combobox.List>{item=><Combobox.Item key={item} value={item} disabled={params.has('disabledItem')&&item==='Apricot'}>{item}<Combobox.ItemIndicator/></Combobox.Item>}</Combobox.List></Combobox.Popup></Combobox.Positioner></Combobox.Portal>
                </Combobox.Root>:<Autocomplete.Root items={items} readOnly={params.has('readOnly')} onValueChange={recordChange}>
                    {group?<Autocomplete.InputGroup data-testid="picker-anchor"><Autocomplete.Input aria-label="Fruit"/><Autocomplete.Clear aria-label="Clear fruit"/><Autocomplete.Trigger aria-label="Show fruit"/></Autocomplete.InputGroup>:<Autocomplete.Input data-testid="picker-anchor" aria-label="Fruit"/>}
                    <Autocomplete.Portal container={portalContainer??undefined} keepMounted={params.has('keepMounted')}><Autocomplete.Positioner {...positionerProps} data-testid="picker-positioner"><Autocomplete.Popup data-testid="picker-popup">{arrowPart}<Autocomplete.List>{item=><Autocomplete.Item key={item} value={item} disabled={params.has('disabledItem')&&item==='Apricot'}>{item}</Autocomplete.Item>}</Autocomplete.List></Autocomplete.Popup></Autocomplete.Positioner></Autocomplete.Portal>
                </Autocomplete.Root>}
            </section>
        </main>
    </ThemeScope></FayeUIProvider>;
}
