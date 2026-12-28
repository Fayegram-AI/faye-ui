import { useState } from 'react';
import { Button } from '@fayegram-ai/faye-ui/controls/button';
import { Radio } from '@fayegram-ai/faye-ui/controls/radio';
import { RadioGroup } from '@fayegram-ai/faye-ui/controls/radio-group';
import { ControlLabel } from '@fayegram-ai/faye-ui/controls/field-layout';
import { Toast } from '@fayegram-ai/faye-ui/feedback/toast';
import { Checkbox } from '@fayegram-ai/faye-ui/controls/checkbox';
import { Switch } from '@fayegram-ai/faye-ui/controls/switch';
import { NumberField } from '@fayegram-ai/faye-ui/controls/number-field';
import { NativeSelect } from '@fayegram-ai/faye-ui/controls/native-select';
import { Toggle } from '@fayegram-ai/faye-ui/controls/toggle';
import { Accordion } from '@fayegram-ai/faye-ui/navigation/accordion';
import { Collapsible } from '@fayegram-ai/faye-ui/navigation/collapsible';
import { Select } from '@fayegram-ai/faye-ui/controls/select';
import { Combobox } from '@fayegram-ai/faye-ui/controls/combobox';
import { Autocomplete } from '@fayegram-ai/faye-ui/controls/autocomplete';
import { Input, Textarea } from '@fayegram-ai/faye-ui/controls/input';
import { InputGroup } from '@fayegram-ai/faye-ui/controls/input-group';

function UnavailableControlsFixture() {
    const [mode, setMode] = useState('readonly');
    const [disabledActions, setDisabledActions] = useState(true);
    const readOnly = mode === 'readonly' || mode === 'both';
    const disabled = mode === 'disabled' || mode === 'both';
    return <section data-unavailable-controls-fixture>
        <h2>Unavailable control states</h2>
        <NativeSelect aria-label="Fixture availability" value={mode} onChange={event => setMode(event.target.value)}>
            {['enabled', 'readonly', 'disabled', 'both'].map(value => <option key={value}>{value}</option>)}
        </NativeSelect>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 24, marginBlock: 16 }}>
            <ControlLabel label="Fixture checkbox" disabled={disabled}>{attrs => <Checkbox.Root {...attrs} readOnly={readOnly}><Checkbox.Indicator/></Checkbox.Root>}</ControlLabel>
            <ControlLabel label="Fixture switch" disabled={disabled}>{attrs => <Switch.Root {...attrs} readOnly={readOnly}><Switch.Thumb/></Switch.Root>}</ControlLabel>
            {['native', 'custom'].map(kind => <NumberField.Root key={kind} defaultValue={5} max={6} readOnly={readOnly} disabled={disabled}>
                <NumberField.ScrubArea data-fixture-scrub={kind}>Quantity ({kind})</NumberField.ScrubArea>
                <NumberField.Group>
                    <NumberField.Decrement aria-label={`Fixture ${kind} decrease`} nativeButton={kind === 'native'} render={kind === 'custom' ? <span/> : undefined}>−</NumberField.Decrement>
                    <NumberField.Input aria-label={`Fixture ${kind} quantity`}/>
                    <NumberField.Increment aria-label={`Fixture ${kind} increase`} nativeButton={kind === 'native'} render={kind === 'custom' ? <span/> : undefined}>+</NumberField.Increment>
                </NumberField.Group>
            </NumberField.Root>)}
        </div>
        <div data-fixture-picker-states style={{ display: 'flex', flexWrap: 'wrap', gap: 16, marginBlock: 16 }}>
            <div style={{ width: 180 }}><Select.Root defaultValue="One" readOnly={readOnly} disabled={disabled}>
                <Select.Trigger aria-label="Fixture state select"><Select.Value/><Select.Icon/></Select.Trigger>
                <Select.Portal><Select.Positioner><Select.Popup><Select.List>{['One', 'Two'].map(value => <Select.Item key={value} value={value}><Select.ItemText>{value}</Select.ItemText></Select.Item>)}</Select.List></Select.Popup></Select.Positioner></Select.Portal>
            </Select.Root></div>
            <div style={{ width: 180 }}><Combobox.Root items={['One', 'Two']} defaultValue="One" readOnly={readOnly} disabled={disabled}>
                <Combobox.InputGroup><Combobox.Input aria-label="Fixture state combobox"/><Combobox.Clear aria-label="Fixture combobox clear"/><Combobox.Trigger aria-label="Fixture combobox browse"/></Combobox.InputGroup>
                <Combobox.Portal><Combobox.Positioner><Combobox.Popup><Combobox.List>{(value: string) => <Combobox.Item key={value} value={value}>{value}</Combobox.Item>}</Combobox.List></Combobox.Popup></Combobox.Positioner></Combobox.Portal>
            </Combobox.Root></div>
            <div style={{ width: 180 }}><Autocomplete.Root items={['One', 'Two']} defaultValue="One" readOnly={readOnly} disabled={disabled}>
                <Autocomplete.InputGroup><Autocomplete.Input aria-label="Fixture state autocomplete"/><Autocomplete.Clear aria-label="Fixture autocomplete clear" nativeButton={false} render={<span/>}/><Autocomplete.Trigger aria-label="Fixture autocomplete browse"/></Autocomplete.InputGroup>
                <Autocomplete.Portal><Autocomplete.Positioner><Autocomplete.Popup><Autocomplete.List>{(value: string) => <Autocomplete.Item key={value} value={value}>{value}</Autocomplete.Item>}</Autocomplete.List></Autocomplete.Popup></Autocomplete.Positioner></Autocomplete.Portal>
            </Autocomplete.Root></div>
        </div>
        <div data-fixture-text-states style={{ display: 'flex', flexWrap: 'wrap', gap: 16, marginBlock: 16 }}>
            <Input style={{ width: 180 }} aria-label="Fixture state input" defaultValue="Readable text" readOnly={readOnly} disabled={disabled}/>
            <Textarea style={{ width: 180 }} rows={1} aria-label="Fixture state textarea" defaultValue="Readable text" readOnly={readOnly} disabled={disabled}/>
            {/* Deliberately infer disabled from the input while readOnly is explicit on the frame. */}
            <InputGroup style={{ width: 180 }} readOnly={readOnly}><Input aria-label="Fixture state framed input" defaultValue="Readable text" readOnly={readOnly} disabled={disabled}/></InputGroup>
        </div>
        <Button onClick={() => setDisabledActions(value => !value)}>Toggle action availability</Button>
        <div style={{ maxWidth: 500 }}>
            <Accordion.Root><Accordion.Item value="details" disabled={disabledActions}>
                <Accordion.Header><Accordion.Trigger>Fixture accordion</Accordion.Trigger></Accordion.Header>
                <Accordion.Panel>Fixture accordion content</Accordion.Panel>
            </Accordion.Item></Accordion.Root>
            {['native', 'custom'].map(kind => <Collapsible.Root key={kind} disabled={disabledActions}>
                <Collapsible.Trigger nativeButton={kind === 'native'} render={kind === 'custom' ? <span/> : undefined}>Fixture {kind} disclosure</Collapsible.Trigger>
                <Collapsible.Panel>Fixture {kind} disclosure content</Collapsible.Panel>
            </Collapsible.Root>)}
            <Toggle disabled={disabledActions}>Fixture unavailable toggle</Toggle>
        </div>
    </section>;
}

function Notifications() {
    const manager = Toast.useToastManager();
    const [direction, setDirection] = useState<'up' | 'down' | 'left' | 'right'>('right');
    const [actions, setActions] = useState(0);
    return <section data-notification-fixture>
        <label>Swipe direction <select aria-label="Fixture swipe direction" value={direction} onChange={event => setDirection(event.target.value as typeof direction)}>{['up', 'down', 'left', 'right'].map(value => <option key={value}>{value}</option>)}</select></label>
        <Button onClick={() => manager.add({ title: 'Draft saved', type: 'success' })}>Show notification</Button>
        <output data-fixture-actions>{actions}</output>
        <Toast.Portal><Toast.Viewport data-placement="top-center" style={{ top: '40%' }}>{manager.toasts.map(toast => <Toast.Root key={toast.id} toast={toast} swipeDirection={direction}>
            <Toast.Content><Toast.Icon/><Toast.Message><Toast.Title>{toast.title}</Toast.Title></Toast.Message><Toast.Actions>
                <Toast.Action disabled nativeButton={false} render={<span/>} onClick={() => setActions(n => n + 1)}>Unavailable</Toast.Action>
                <Toast.Close disabled nativeButton={false} render={<span/>} aria-label="Unavailable dismiss"/>
            </Toast.Actions></Toast.Content>
        </Toast.Root>)}</Toast.Viewport></Toast.Portal>
    </section>;
}

export function InteractionStatesFixture() {
    return <div data-interaction-states-fixture>
        <section><RadioGroup readOnly defaultValue="weekly" aria-label="Read-only schedule">
            {['daily', 'weekly'].map(value => <ControlLabel key={value} label={`Read-only ${value}`}>{attrs => <Radio.Root {...attrs} value={value}><Radio.Indicator/></Radio.Root>}</ControlLabel>)}
            <ControlLabel label="Unavailable read-only radio" disabled>{attrs => <Radio.Root {...attrs} value="monthly"><Radio.Indicator/></Radio.Root>}</ControlLabel>
        </RadioGroup></section>
        <Toast.Provider timeout={0}><Notifications/></Toast.Provider>
        <UnavailableControlsFixture/>
    </div>;
}
