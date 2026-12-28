import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import '@fayegram-ai/faye-ui/tokens/theme.css';
import { FayeUIProvider, ThemeScope } from '@fayegram-ai/faye-ui/provider/provider';
import { Button } from '@fayegram-ai/faye-ui/controls/button';
import { Switch } from '@fayegram-ai/faye-ui/controls/switch';
import { Slider } from '@fayegram-ai/faye-ui/controls/slider';
import { Autocomplete } from '@fayegram-ai/faye-ui/controls/autocomplete';
import { Combobox } from '@fayegram-ai/faye-ui/controls/combobox';
import { Select } from '@fayegram-ai/faye-ui/controls/select';
import { Dialog } from '@fayegram-ai/faye-ui/overlays/dialog';
import { Drawer } from '@fayegram-ai/faye-ui/overlays/drawer';
import { NavigationMenu } from '@fayegram-ai/faye-ui/navigation/navigation-menu';
import { Collapse } from '@fayegram-ai/faye-ui/motion/presence';
import { DropdownBackdrops } from './dropdown-backdrops';
import { PickerBehaviorFixture } from './picker-behavior';
import { PickerAttachmentFixture } from './picker-attachment';

/** Exercise the components in a document with native browser styles. */
function Fixture() {
    const [direction, setDirection] = useState<'ltr' | 'rtl'>('ltr');
    const [present, setPresent] = useState(true);
    return <FayeUIProvider applyToDocument={false} direction={direction}><ThemeScope direction={direction} scheme="light">
        <main style={{ padding: 24, display: 'grid', gap: 12 }}>
            <label>Direction<select aria-label="Writing direction" value={direction} onChange={e => setDirection(e.target.value as 'ltr' | 'rtl')}><option>ltr</option><option>rtl</option></select></label>
            <section id="picker-examples" aria-label="Picker attachment" style={{display:'grid',gap:12,width:280,maxWidth:'100%'}}>
                <Autocomplete.Root items={['Apple','Apricot']}><Autocomplete.Input aria-label="Attached autocomplete"/><Autocomplete.Portal><Autocomplete.Positioner><Autocomplete.Popup><Autocomplete.List>{item=><Autocomplete.Item key={item} value={item}>{item}</Autocomplete.Item>}</Autocomplete.List></Autocomplete.Popup></Autocomplete.Positioner></Autocomplete.Portal></Autocomplete.Root>
                <Combobox.Root items={['Apple','Apricot']}><Combobox.InputGroup><Combobox.Input aria-label="Attached combobox"/><Combobox.Trigger aria-label="Open attached combobox"/></Combobox.InputGroup><Combobox.Portal><Combobox.Positioner><Combobox.Popup><Combobox.List>{item=><Combobox.Item key={item} value={item}>{item}</Combobox.Item>}</Combobox.List></Combobox.Popup></Combobox.Positioner></Combobox.Portal></Combobox.Root>
                <Select.Root items={{Apple:'Apple',Apricot:'Apricot'}}><Select.Trigger aria-label="Attached select"><Select.Value placeholder="Choose fruit"/><Select.Icon/></Select.Trigger><Select.Portal><Select.Positioner><Select.Popup><Select.List>{['Apple','Apricot'].map(item=><Select.Item key={item} value={item}><Select.ItemText>{item}</Select.ItemText></Select.Item>)}</Select.List></Select.Popup></Select.Positioner></Select.Portal></Select.Root>
            </section>
            <Switch.Root defaultChecked aria-label="Directional switch"><Switch.Thumb/></Switch.Root>
            <Slider.Root orientation="vertical" defaultValue={40} style={{ height: 120 }}><Slider.Control><Slider.Track><Slider.Indicator/><Slider.Thumb aria-label="Vertical value"/></Slider.Track></Slider.Control></Slider.Root>
            <div data-collapse-stack style={{ display: 'grid', gap: 12 }}><Button onClick={() => setPresent(v => !v)}>Toggle retained collapse</Button><Collapse present={present} orientation="horizontal" keepMounted><div style={{ width: 180, height: 56 }}>Retained content</div></Collapse><div data-collapse-sibling>Following content</div></div>
            <Dialog.Root><Dialog.Trigger render={<Button/>}>Retained dialog</Dialog.Trigger><Dialog.Portal keepMounted><Dialog.Backdrop/><Dialog.Popup><Dialog.Title>Hidden means no layout</Dialog.Title><Dialog.Description>Retained state must not paint.</Dialog.Description><Dialog.Close render={<Button/>}>Close retained dialog</Dialog.Close></Dialog.Popup></Dialog.Portal></Dialog.Root>
            <NavigationMenu.Root><NavigationMenu.List><NavigationMenu.Item><NavigationMenu.Trigger>Navigation arrow</NavigationMenu.Trigger><NavigationMenu.Content><NavigationMenu.Link href="#picker-examples">Visible destination</NavigationMenu.Link></NavigationMenu.Content></NavigationMenu.Item></NavigationMenu.List><NavigationMenu.Portal><NavigationMenu.Positioner><NavigationMenu.Popup><NavigationMenu.Arrow/><NavigationMenu.Viewport/></NavigationMenu.Popup></NavigationMenu.Positioner></NavigationMenu.Portal></NavigationMenu.Root>
            <Autocomplete.Root items={['Apple','Apricot']}><Autocomplete.Input aria-label="Separated suggestions"/><Autocomplete.Portal><Autocomplete.Positioner><Autocomplete.Popup><Autocomplete.List>{item => <Autocomplete.Item key={item} value={item}>{item}</Autocomplete.Item>}</Autocomplete.List><Autocomplete.Separator/><span>Suggestions end</span></Autocomplete.Popup></Autocomplete.Positioner></Autocomplete.Portal></Autocomplete.Root>
            {(['start','end','top','bottom'] as const).map(edge => <Drawer.Root key={edge}><Drawer.Trigger render={<Button/>}>Viewport {edge}</Drawer.Trigger><Drawer.Portal><Drawer.Backdrop/><Drawer.Viewport><Drawer.Popup edge={edge}><Drawer.Header><Drawer.Title>{edge} viewport</Drawer.Title><Drawer.Close aria-label="Close viewport drawer"/></Drawer.Header><Drawer.Body><input aria-label="Drawer draft" defaultValue="Keep this"/></Drawer.Body></Drawer.Popup></Drawer.Viewport></Drawer.Portal></Drawer.Root>)}
        </main>
    </ThemeScope></FayeUIProvider>;
}
export function mountStructuralFixture(root: HTMLElement) {
    const params = new URLSearchParams(location.search);
    if (params.has('pickerBehavior') && params.has('shadow')) {
        // Keep the field, its portal and the component styles inside one focus boundary.
        const shadow = root.attachShadow({ mode: 'open' });
        const container = document.createElement('div');
        for (const style of document.querySelectorAll('style, link[rel="stylesheet"]')) shadow.append(style.cloneNode(true));
        shadow.append(container);
        createRoot(container).render(<PickerBehaviorFixture portal={shadow}/>);
        return;
    }
    const Example = params.has('backdrops') ? DropdownBackdrops
        : params.has('pickerBehavior') ? PickerBehaviorFixture
        : params.has('picker') ? PickerAttachmentFixture : Fixture;
    createRoot(root).render(<Example/>);
}

mountStructuralFixture(document.getElementById('root')!);
