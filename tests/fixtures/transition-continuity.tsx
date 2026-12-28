import {useState} from 'react';
import {TransitionGroup} from '@fayegram-ai/faye-ui/motion/transition-group';
import {TextField} from '@fayegram-ai/faye-ui/controls/text-field';
import {Button} from '@fayegram-ai/faye-ui/controls/button';
import {Card,CardHeader,CardTitle,CardBody,CardActions} from '@fayegram-ai/faye-ui/core/surface';
import {Stack,Inline} from '@fayegram-ai/faye-ui/layout/layout';

function DraftCard(){
    const[draft,setDraft]=useState('Your own note'),[saved,setSaved]=useState(0);
    return <Card><CardHeader><CardTitle>A coastal afternoon</CardTitle></CardHeader><CardBody><TextField label="Plan note" value={draft} onChange={e=>setDraft(e.target.value)} description="Keep your note while changing the animation settings."/></CardBody><CardActions><Button onClick={()=>setSaved(n=>n+1)}>Save locally</Button><output data-draft-saves>{saved} {saved === 1 ? "save" : "saves"}</output></CardActions></Card>;
}
export function TransitionContinuityFixture(){
    const[layout,setLayout]=useState(false),[overlap,setOverlap]=useState(false);
    return <><section data-transition-continuity style={{maxWidth:560,padding:16}}><Stack gap="4"><h2>Your next afternoon</h2><Inline gap="2"><Button aria-pressed={layout} onClick={()=>setLayout(v=>!v)}>Toggle layout animation</Button><Button aria-pressed={overlap} onClick={()=>setOverlap(v=>!v)}>Toggle overlap mode</Button></Inline><TransitionGroup layout={layout} mode={overlap?'overlap':'stack'}><DraftCard key="coast"/></TransitionGroup></Stack></section><LayoutCancellationFixture/></>;
}

function MovingDraft({place}:{place:string}){const[value,setValue]=useState(`${place} plans`);return <Card><CardBody><TextField label={`${place} draft`} value={value} onChange={e=>setValue(e.target.value)}/></CardBody></Card>;}
function LayoutCancellationFixture(){
    const[layout,setLayout]=useState(true),[reversed,setReversed]=useState(false);
    return <section data-layout-cancellation style={{maxWidth:560,padding:16}}><Stack gap="4"><h2>Reorder plans</h2><Inline gap="2"><Button onClick={()=>setReversed(v=>!v)}>Reverse plan order</Button><Button aria-pressed={layout} onClick={()=>setLayout(v=>!v)}>Toggle reorder motion</Button></Inline><TransitionGroup layout={layout}>{(reversed?['Garden','Coastal']:['Coastal','Garden']).map(place=><MovingDraft key={place} place={place}/>)}</TransitionGroup></Stack></section>;
}
