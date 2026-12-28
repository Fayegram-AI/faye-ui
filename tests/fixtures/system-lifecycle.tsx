import { StrictMode, useCallback, useImperativeHandle, useMemo, useRef, useState, type Ref } from 'react';
import { Button } from '@fayegram-ai/faye-ui/controls/button';
import { Field } from '@fayegram-ai/faye-ui/controls/field';
import { NumberField } from '@fayegram-ai/faye-ui/controls/number-field';
import { Slider } from '@fayegram-ai/faye-ui/controls/slider';
import { Tabs } from '@fayegram-ai/faye-ui/navigation/tabs';
import { Card } from '@fayegram-ai/faye-ui/core/surface';
import { Stack, Inline } from '@fayegram-ai/faye-ui/layout/layout';

function Track({ label }: { label: string }) {
    return <Slider.Control><Slider.Track><Slider.Indicator/><Slider.Thumb aria-label={label}/></Slider.Track></Slider.Control>;
}
type CollectionActions = { toggle: () => void };
function NestedTabs({ ref }: { ref: Ref<CollectionActions> }) {
    const [count, setCount] = useState(2);
    useImperativeHandle(ref, () => ({ toggle: () => setCount(value => value === 2 ? 9 : 2) }), []);
    return <>{Array.from({ length: count }, (_, index) => <Tabs.Tab key={index} value={index}>View {index + 1}</Tabs.Tab>)}</>;
}
function Fixture() {
    const [disabled, setDisabled] = useState(false), [changes, setChanges] = useState(0), [commits, setCommits] = useState(0);
    const [numberAvailability, setNumberAvailability] = useState('enabled');
    const [section, setSection] = useState(false), [refStatus, setRefStatus] = useState('');
    const node = useRef<HTMLDivElement | null>(null), refEvents = useRef<string[]>([]);
    const collection = useRef<CollectionActions>(null);
    const listRef = useCallback((element: HTMLDivElement | null) => {
        node.current = element;
        if (!element) return;
        refEvents.current.push(`attach ${element.tagName}`);
        return () => { refEvents.current.push(`cleanup ${element.tagName}`); node.current = null; };
    }, []);
    const tabs = useMemo(() => Array.from({ length: 9 }, (_, index) => <Tabs.Tab key={index} value={index}>Destination {index + 1}</Tabs.Tab>), []);
    const change = () => setChanges(value => value + 1), commit = () => setCommits(value => value + 1);
    return <Stack gap="6" data-system-lifecycle>
        <Card><Stack gap="3"><h2>Native disabled gestures</h2>
            <Button onClick={() => setDisabled(value => !value)}>Toggle numeric fieldset</Button>
            <label>Number field availability<select aria-label="Number field availability" value={numberAvailability} onChange={event => setNumberAvailability(event.target.value)}>{['enabled','disabled','readonly','field'].map(value => <option key={value}>{value}</option>)}</select></label>
            <form data-gesture-form><fieldset disabled={disabled} data-gesture-fieldset><legend>Trip controls</legend><Stack gap="4">
                <Slider.Root defaultValue={25} name="continuous" onValueChange={change} onValueCommitted={commit}><Slider.Value/><Track label="Continuous trip pace"/></Slider.Root>
                <Slider.DiscreteRoot defaultValue={5} allowedValues={[5, 20, 40, 80]} name="discrete" onValueChange={change} onValueCommitted={commit}><Slider.Value/><Track label="Restricted trip pace"/></Slider.DiscreteRoot>
                <Field.Root disabled={numberAvailability === 'field'}><NumberField.Root disabled={numberAvailability === 'disabled'} readOnly={numberAvailability === 'readonly'} defaultValue={10} name="length" onValueChange={change} onValueCommitted={commit}><NumberField.ScrubArea>Drag trip length</NumberField.ScrubArea><NumberField.Group><NumberField.Decrement aria-label="Shorter trip">−</NumberField.Decrement><NumberField.Input aria-label="Trip length"/><NumberField.Increment aria-label="Longer trip">+</NumberField.Increment></NumberField.Group></NumberField.Root></Field.Root>
            </Stack></fieldset><Button type="reset">Reset trip controls</Button></form>
            <output data-gesture-counts>{changes} {changes === 1 ? "change" : "changes"} · {commits} {commits === 1 ? "commit" : "commits"}</output>
        </Stack></Card>
        <Card><h2>Native legend exceptions</h2><fieldset disabled data-legend-fieldset>
            <legend data-enabled-legend>First legend<Slider.Root defaultValue={25}><Track label="First legend pace"/></Slider.Root></legend>
            <legend>Second legend<Slider.Root defaultValue={25}><Track label="Second legend pace"/></Slider.Root></legend>
            <fieldset><legend>Nested legend<Slider.Root defaultValue={25}><Track label="Nested legend pace"/></Slider.Root></legend></fieldset>
        </fieldset></Card>
        <Card data-live-tab-list><Stack gap="3"><h2>Live scrollable tab element</h2><Inline gap="2">
            <Button onClick={() => setSection(value => !value)}>Replace tab list element</Button>
            <Button onClick={() => setRefStatus(`${node.current?.tagName}:${node.current?.isConnected}; ${refEvents.current.join(', ')}`)}>Inspect tab list ref</Button>
        </Inline><output data-tab-ref>{refStatus}</output>
        <Tabs.Root defaultValue={0} style={{ maxWidth: 360 }}><Tabs.ScrollableList ref={listRef} render={section ? <section/> : <div/>}>{tabs}<Tabs.Indicator/></Tabs.ScrollableList>{Array.from({ length: 9 }, (_, index) => <Tabs.Panel key={index} value={index}>Destination {index + 1} details</Tabs.Panel>)}</Tabs.Root>
        </Stack></Card>
        <Card data-nested-tab-list><h2>Nested tab collection</h2>
            <Button onClick={() => collection.current?.toggle()}>Change tab collection</Button>
            <Tabs.Root defaultValue={0} style={{ maxWidth: 360 }}><Tabs.ScrollableList aria-label="Changing views"><NestedTabs ref={collection}/></Tabs.ScrollableList></Tabs.Root>
        </Card>
    </Stack>;
}
export function SystemLifecycleFixture() { return <StrictMode><Fixture/></StrictMode>; }
