import { StrictMode, useState } from 'react';
import { Button, IconButton } from '@fayegram-ai/faye-ui/controls/button';
import { Card, CardHeader, CardTitle, CardDescription, CardBody } from '@fayegram-ai/faye-ui/core/surface';
import { Icon } from '@fayegram-ai/faye-ui/core/icon';
import { Star } from '@fayegram-ai/faye-ui/icons/lucide';
import { Inline, Stack } from '@fayegram-ai/faye-ui/layout/layout';
import { TouchTooltip } from '@fayegram-ai/faye-ui/overlays/tooltip';

export function TouchTooltipFixture() { return <StrictMode><Fixture/></StrictMode>; }

function Fixture() {
    const [open, setOpen] = useState(false), [disabled, setDisabled] = useState(false);
    const [saved, setSaved] = useState(0), [changes, setChanges] = useState<boolean[]>([]);
    return <section data-touch-tooltip-fixture style={{ maxWidth: 520 }}><Stack gap="3">
        <Card><CardHeader><CardTitle>Coastal day trip</CardTitle><CardDescription>A gentle route with time to enjoy the view.</CardDescription></CardHeader><CardBody><Inline gap="3">
            <TouchTooltip content="Keep this plan for another day. Hold to preview. Tap to save." open={open} onOpenChange={next => { setOpen(next); setChanges(previous => [...previous, next]); }} disabled={disabled} longPressDelay={180} touchCloseDelay={700}>
                <IconButton aria-label="Save coastal plan" disabled={disabled} onClick={() => setSaved(count => count + 1)}><Icon icon={Star}/></IconButton>
            </TouchTooltip>
            <output data-touch-saved>{saved} {saved === 1 ? "plan" : "plans"} saved</output>
        </Inline></CardBody></Card>
        <Inline wrap><Button onClick={() => setOpen(false)}>Close plan preview externally</Button><Button onClick={() => setOpen(true)}>Open plan preview externally</Button><Button onClick={() => setDisabled(value => !value)}>Toggle plan availability</Button></Inline>
        <output data-touch-open>Preview {open ? 'open' : 'closed'}</output>
        <output data-touch-changes>{changes.map(value => value ? 'open' : 'close').join(', ') || 'No preview requests'}</output>
    </Stack></section>;
}
