import { useRef, useState, type ComponentProps } from 'react';
import { FayeUIProvider, ThemeScope } from '@fayegram-ai/faye-ui/provider/provider';
import { Autocomplete } from '@fayegram-ai/faye-ui/controls/autocomplete';
import { Combobox } from '@fayegram-ai/faye-ui/controls/combobox';
import { Select } from '@fayegram-ai/faye-ui/controls/select';
import { Menu } from '@fayegram-ai/faye-ui/overlays/menu';
import { Menubar } from '@fayegram-ai/faye-ui/navigation/menubar';
import { ContextMenu } from '@fayegram-ai/faye-ui/overlays/context-menu';
import { Dialog } from '@fayegram-ai/faye-ui/overlays/dialog';

const cities = ['Oslo', 'Berlin', 'Lima'];

/** Mount the visual part separately from the root's outside-press behavior. */
export function DropdownBackdrops() {
    const params = new URLSearchParams(location.search);
    const custom = params.has('custom'), modal = params.has('modal');
    const container = useRef<HTMLDivElement>(null);
    const [count, setCount] = useState(0);
    const portal = { keepMounted: true, container: custom ? container : undefined };
    const visual: ComponentProps<typeof Menu.Backdrop> = {
        ref: node => { if (node) node.dataset.forwarded = 'true'; },
        render: <div data-testid="visual"/>,
        coverage: custom ? 'custom' : undefined,
        className: state => state.open ? 'is-open' : undefined,
        style: state => custom && state.open ? { position: 'absolute', inset: '12px', background: 'rebeccapurple' } : {},
    };
    const menus = params.has('bar') ? <Menubar aria-label="Editor" modal={modal ? undefined : false}>
        {['File', 'Edit'].map(name => <Menu.Root key={name}>
            <Menu.Trigger>{name}</Menu.Trigger>
            <Menu.Portal><Menu.Backdrop {...visual}/><Menu.Positioner><Menu.Popup>
                <Menu.Item>{name === 'File' ? 'Open' : 'Undo'}</Menu.Item>
            </Menu.Popup></Menu.Positioner></Menu.Portal>
        </Menu.Root>)}
    </Menubar> : <>
        <Menu.Root modal={modal}>
            <Menu.Trigger>Actions</Menu.Trigger>
            <Menu.Portal {...portal}><Menu.Backdrop {...visual}/><Menu.Positioner><Menu.Popup>
                <Menu.Item>Rename</Menu.Item>
            </Menu.Popup></Menu.Positioner></Menu.Portal>
        </Menu.Root>
        <ContextMenu.Root>
            <ContextMenu.Trigger>Context</ContextMenu.Trigger>
            <ContextMenu.Portal {...portal}><ContextMenu.Backdrop {...visual}/><ContextMenu.Positioner><ContextMenu.Popup>
                <ContextMenu.Item>Move</ContextMenu.Item>
            </ContextMenu.Popup></ContextMenu.Positioner></ContextMenu.Portal>
        </ContextMenu.Root>
        <Select.Root items={cities.map(value => ({ value, label: value }))} modal={modal}>
            <Select.Trigger aria-label="Pick">Choose</Select.Trigger>
            <Select.Portal {...portal}><Select.Backdrop {...visual}/><Select.Positioner><Select.Popup>
                <Select.List>{cities.map(city => <Select.Item key={city} value={city}><Select.ItemText>{city}</Select.ItemText></Select.Item>)}</Select.List>
            </Select.Popup></Select.Positioner></Select.Portal>
        </Select.Root>
        <Combobox.Root items={cities} modal={modal}>
            <Combobox.Input aria-label="Search"/>
            <Combobox.Portal {...portal}><Combobox.Backdrop {...visual}/><Combobox.Positioner><Combobox.Popup>
                <Combobox.List>{(city: string) => <Combobox.Item key={city} value={city}>{city}</Combobox.Item>}</Combobox.List>
            </Combobox.Popup></Combobox.Positioner></Combobox.Portal>
        </Combobox.Root>
        <Autocomplete.Root items={cities} modal={modal}>
            <Autocomplete.Input aria-label="Suggest"/>
            <Autocomplete.Portal {...portal}><Autocomplete.Backdrop {...visual}/><Autocomplete.Positioner><Autocomplete.Popup>
                <Autocomplete.List>{(city: string) => <Autocomplete.Item key={city} value={city}>{city}</Autocomplete.Item>}</Autocomplete.List>
            </Autocomplete.Popup></Autocomplete.Positioner></Autocomplete.Portal>
        </Autocomplete.Root>
    </>;
    const panel = <div data-testid="panel" ref={container} style={{
        display: 'grid', gap: 12, padding: 24, width: 320, transform: custom ? 'translateZ(0)' : undefined,
    }}>
        {menus}
        <button style={{ marginTop: 180 }} onClick={() => setCount(v => v + 1)}>Outside</button>
        <output data-testid="count">{count}</output>
    </div>;
    const settings = custom ? [{ component: 'menu', parts: { positioner: { positionMethod: 'absolute' } } }] : [];
    return <FayeUIProvider settings={settings}><ThemeScope scheme="dark">
        {params.has('nested') ? <Dialog.Root defaultOpen><Dialog.Portal><Dialog.Backdrop/><Dialog.Popup>
            <Dialog.Title>Options</Dialog.Title>{panel}
        </Dialog.Popup></Dialog.Portal></Dialog.Root> : panel}
    </ThemeScope></FayeUIProvider>;
}
