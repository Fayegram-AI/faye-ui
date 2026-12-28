import { StrictMode, useState, type CSSProperties } from 'react';
import { Button } from '@fayegram-ai/faye-ui/controls/button';
import { AutosizeTextarea } from '@fayegram-ai/faye-ui/controls/autosize-textarea';
import { Presence, Fade, Slide, Scale, Collapse } from '@fayegram-ai/faye-ui/motion/presence';
import { CommandPalette } from '@fayegram-ai/faye-ui/patterns/command-palette';
import { Rating } from '@fayegram-ai/faye-ui/controls/rating';
import { Input, Textarea } from '@fayegram-ai/faye-ui/controls/input';
import { Combobox } from '@fayegram-ai/faye-ui/controls/combobox';
import { Autocomplete } from '@fayegram-ai/faye-ui/controls/autocomplete';
import { NumberField } from '@fayegram-ai/faye-ui/controls/number-field';
import { OTPField } from '@fayegram-ai/faye-ui/controls/otp-field';
import { Tabs } from '@fayegram-ai/faye-ui/navigation/tabs';
import { Toolbar } from '@fayegram-ai/faye-ui/navigation/toolbar';
import { Accordion } from '@fayegram-ai/faye-ui/navigation/accordion';
import { Collapsible } from '@fayegram-ai/faye-ui/navigation/collapsible';
import { InteractionStatesFixture } from './interaction-states';
import { MountLayoutFixture } from './mount-layout';
import { TransitionContinuityFixture } from './transition-continuity';
import { TouchTooltipFixture } from './touch-tooltip';
import { NotificationQueueFixture } from './notification-queue';

const effects = { Presence, Fade, Slide, Scale, Collapse };
export function BehaviorFixture() {
    const [present, setPresent] = useState(true), [mounted, setMounted] = useState(true);
    const [exits, setExits] = useState(0), [large, setLarge] = useState(false);
    const [form, setForm] = useState('fixture-form-a'), [cancelReset, setCancelReset] = useState(false);
    const [open, setOpen] = useState(false), [selected, setSelected] = useState('');
    return <StrictMode><div data-behavior-fixture>
        <NotificationQueueFixture/>
        <TouchTooltipFixture/>
        <section style={{ '--faye-ui-motion-enter': '180ms', '--faye-ui-motion-exit': '420ms', '--faye-ui-motion-ease-enter': 'linear', '--faye-ui-motion-ease-exit': 'ease-in' } as CSSProperties}>
            <Button onClick={() => setPresent(v => !v)}>Toggle presence</Button>
            <Button onClick={() => setMounted(v => !v)}>Toggle motion mounting</Button>
            <output data-exits>{exits}</output>
            {mounted && Object.entries(effects).map(([name, Effect]) => <Effect key={name} present={present} keepMounted={name === 'Collapse'} onExitComplete={() => setExits(v => v + 1)} data-motion={name}><div style={{ padding: 12 }}><Button>{name} content</Button><p>Content with a natural height.</p></div></Effect>)}
        </section>
        <section>
            <Button onClick={() => setLarge(v => !v)}>Change textarea typography</Button>
            <AutosizeTextarea aria-label="Typography notes" minRows={3} maxRows={6} defaultValue="First line" style={{ width: 300, fontSize: large ? 24 : 12, lineHeight: large ? '36px' : '18px' }}/>
            <Button onClick={() => setForm(v => v === 'fixture-form-a' ? 'fixture-form-b' : 'fixture-form-a')}>Move textarea to other form</Button>
            <label><input type="checkbox" checked={cancelReset} onChange={e => setCancelReset(e.target.checked)}/>Cancel reset</label>
            <AutosizeTextarea aria-label="Form notes" name="notes" form={form} minRows={2} maxRows={10} defaultValue="Initial notes" style={{ width: 300 }}/>
            <form id="fixture-form-a" onReset={e => { if (cancelReset) e.preventDefault(); }}><Button type="reset">Reset first form</Button></form>
            <form id="fixture-form-b" onReset={e => { if (cancelReset) e.preventDefault(); }}><Button type="reset">Reset second form</Button></form>
        </section>
        <section>
            <Button onClick={() => setOpen(true)}>Open commands</Button>
            <CommandPalette escapeBehavior={new URLSearchParams(location.search).has('clearFirst') ? 'clear-query-first' : undefined}
                open={open} onOpenChange={setOpen} commands={[{ id: 'create', label: 'Create project', keywords: ['new'] }, { id: 'archive', label: 'Archive project' }, { id: 'publish', label: 'Publish project', disabled: true }]} onSelect={command => setSelected(command.id)}/>
            <output data-command-selection>{selected}</output>
            {/* Simulates a router or parent controller closing a controlled overlay. */}
            <button hidden data-external-close onClick={() => setOpen(false)}>External close</button>
        </section>
        <NativeFormLifecycleFixture/>
        <TransitionContinuityFixture/>
        <ControlledRatingResetFixture/>
        <InteractionStatesFixture/>
        <MountLayoutFixture/>
        <VisualObservationFixture/>
        <DisclosureFixture/>
    </div></StrictMode>;
}

/** The first action starts below the fold. Scrolling the opening panel itself
 * would move that action under the pointer as the available height changes. */
function DisclosureFixture() {
    const [present, setPresent] = useState(false);
    const frame = {
        height: 240, maxWidth: 360, overflow: 'auto', '--faye-ui-motion-normal': '450ms', '--faye-ui-motion-enter': '450ms',
    } as CSSProperties;
    const space = <div style={{ height: 176 }}/>;
    const action = <div style={{ marginBlock: 8 }}>
        <div style={{ height: 120 }}>Details</div>
        <button onClick={event => event.currentTarget.dataset.activated = 'true'}>Open preview</button>
    </div>;
    return <>
        <section data-reveal="accordion" style={frame}>{space}
            <Accordion.Root><Accordion.Item value="details">
                <Accordion.Header><Accordion.Trigger>Show details</Accordion.Trigger></Accordion.Header>
                <Accordion.Panel keepMounted data-panel>{action}</Accordion.Panel>
            </Accordion.Item></Accordion.Root>
        </section>
        <section data-reveal="collapsible" style={frame}>{space}
            <Collapsible.Root>
                <Collapsible.Trigger>Show details</Collapsible.Trigger>
                <Collapsible.Panel keepMounted data-panel>{action}</Collapsible.Panel>
            </Collapsible.Root>
        </section>
        <section data-reveal="collapse" style={frame}>{space}
            <Button onClick={() => setPresent(value => !value)}>Show details</Button>
            <Collapse present={present} keepMounted data-panel>{action}</Collapse>
        </section>
    </>;
}

function VisualObservationFixture() {
    const [vertical, setVertical] = useState(false);
    const choices = ['Overview', 'Activity', 'Settings'];
    return <section data-visual-observation-fixture style={{ maxWidth: 560 }}>
        <h2>Tab frames and entry cues</h2>
        <Button onClick={() => setVertical(v => !v)}>Change tab orientation</Button>
        {(['sm', 'md', 'lg'] as const).map(size => <Tabs.Root key={size} defaultValue="Overview" orientation={vertical ? 'vertical' : 'horizontal'} data-fixture-tab-size={size} style={{ marginBlock: 16 }}>
            <Tabs.List aria-label={`${size} tabs`}>
                {choices.map(value => <Tabs.Tab key={value} value={value} variants={{ size }}>{value}</Tabs.Tab>)}
                <Tabs.Indicator/>
            </Tabs.List>
            {choices.map(value => <Tabs.Panel key={value} value={value}>{value} panel</Tabs.Panel>)}
        </Tabs.Root>)}
        <Tabs.Root defaultValue="Overview" data-fixture-overflow-tabs style={{ width: 180, marginBlock: 16 }}>
            <Tabs.ScrollableList aria-label="Scrollable tabs">{choices.map(value => <Tabs.Tab key={value} value={value}>{value}</Tabs.Tab>)}<Tabs.Indicator/></Tabs.ScrollableList>
        </Tabs.Root>
        <div data-fixture-placeholders style={{ display: 'grid', gap: 12, padding: 16, background: 'var(--faye-ui-color-surface)' }}>
            <Input aria-label="Fixture text" placeholder="Enter a title"/>
            <Textarea aria-label="Fixture notes" placeholder="Add a note" rows={2}/>
            <Toolbar.Root aria-label="Fixture toolbar"><Toolbar.Button>Find</Toolbar.Button><Toolbar.Input aria-label="Fixture toolbar search" placeholder="Find a document"/></Toolbar.Root>
            <Combobox.Root items={choices}><Combobox.InputGroup><Combobox.Input aria-label="Fixture search" placeholder="Find a section"/><Combobox.Trigger aria-label="Show sections"/></Combobox.InputGroup><Combobox.Portal><Combobox.Positioner><Combobox.Popup><Combobox.List>{(value: string) => <Combobox.Item key={value} value={value}>{value}</Combobox.Item>}</Combobox.List></Combobox.Popup></Combobox.Positioner></Combobox.Portal></Combobox.Root>
            <Autocomplete.Root items={choices}><Autocomplete.Input aria-label="Fixture suggestion" placeholder="Choose a section"/></Autocomplete.Root>
            <NumberField.Root><NumberField.Group><NumberField.Input aria-label="Fixture quantity" placeholder="Quantity"/></NumberField.Group></NumberField.Root>
            <OTPField.Root length={4} aria-label="Fixture code">{Array.from({ length: 4 }, (_, i) => <OTPField.Input key={i} aria-label={`Fixture code digit ${i + 1}`} placeholder="0"/>)}</OTPField.Root>
        </div>
    </section>;
}

function NativeFormLifecycleFixture() {
    const [generation, setGeneration] = useState(0), [cancel, setCancel] = useState(false), [readOnly, setReadOnly] = useState(false);
    const [rating, setRating] = useState(2), [resets, setResets] = useState(0), [rerender, setRerender] = useState(false);
    return <section data-form-lifecycle-fixture data-reset-events={resets} style={{maxWidth: 560}}>
        <h2>Form reset and availability</h2>
        <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>
            <Button onClick={() => setGeneration(n => n + 1)}>Mount or replace form</Button>
            <Button onClick={() => setReadOnly(v => !v)}>Toggle rating read-only</Button>
            <label><input type="checkbox" checked={cancel} onChange={event => setCancel(event.target.checked)}/>Cancel lifecycle reset</label>
            <label><input type="checkbox" checked={rerender} onChange={event => setRerender(event.target.checked)}/>Rerender on reset</label>
        </div>
        <Rating form="lifecycle-form" label="Resettable rating" name="score" defaultValue={2} onValueChange={rerender ? next => setRating(next) : setRating} readOnly={readOnly}/>
        <output data-lifecycle-rating>Rating state: {rating}</output>
        <AutosizeTextarea aria-label="Resettable notes" form="lifecycle-form" name="notes" defaultValue="Initial notes" minRows={2} maxRows={10} style={{width:'100%'}}/>
        {generation > 0 && <form key={generation} id="lifecycle-form" onReset={event => { if(rerender)setResets(n => n + 1); if(cancel)event.preventDefault(); }}><Button type="reset">Reset lifecycle form</Button></form>}
        <div data-disabled-rating-fixture><p>Disabled read-only rating</p><Rating label="Unavailable rating" defaultValue={3} readOnly disabled/></div>
    </section>;
}

function ControlledRatingResetFixture() {
    const [value, setValue] = useState(2), [update, setUpdate] = useState(false);
    return <form data-controlled-rating-fixture onReset={() => { if(update)setValue(3); }}>
        <Rating name="controlled-score" label="Application rating" value={value} onValueChange={setValue}/>
        <label><input type="checkbox" checked={update} onChange={event => setUpdate(event.target.checked)}/>Update application rating on reset</label>
        <Button type="reset">Reset application rating</Button>
    </form>;
}
