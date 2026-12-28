import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';
import { FayeUIProvider, ThemeScope } from '@fayegram-ai/faye-ui/provider/provider';
import { componentSettings } from '@fayegram-ai/faye-ui/provider/configuration';
import { compileSheet } from '@fayegram-ai/faye-ui/styles';
import { Combobox } from '@fayegram-ai/faye-ui/controls/combobox';
import { Autocomplete } from '@fayegram-ai/faye-ui/controls/autocomplete';
import { Select, SelectField } from '@fayegram-ai/faye-ui/controls/select';
import { Button } from '@fayegram-ai/faye-ui/controls/button';
import { Checkbox } from '@fayegram-ai/faye-ui/controls/checkbox';
import { Chip } from '@fayegram-ai/faye-ui/controls/chip';
import { Input } from '@fayegram-ai/faye-ui/controls/input';
import { AutosizeTextarea } from '@fayegram-ai/faye-ui/controls/autosize-textarea';
import { TextareaField } from '@fayegram-ai/faye-ui/controls/textarea-field';
import { Accordion } from '@fayegram-ai/faye-ui/navigation/accordion';
import { Stepper } from '@fayegram-ai/faye-ui/navigation/stepper';
import { MobileStepper } from '@fayegram-ai/faye-ui/navigation/mobile-stepper';
import { Dialog } from '@fayegram-ai/faye-ui/overlays/dialog';
import { ContextMenu } from '@fayegram-ai/faye-ui/overlays/context-menu';
import { Drawer } from '@fayegram-ai/faye-ui/overlays/drawer';
import { Presence, Slide } from '@fayegram-ai/faye-ui/motion/presence';
import { ClientOnly } from '@fayegram-ai/faye-ui/hooks/client-only';
import { renderToString } from 'react-dom/server';
import { Menu } from '@fayegram-ai/faye-ui/overlays/menu';
import { menuDescriptor } from '@fayegram-ai/faye-ui/overlays/menu.descriptor';

it('shares a controlled query or seeds independent drafts with the closest initial value', async () => {
    const edit = vi.fn();
    const controlled = componentSettings('combobox', 'root', Combobox.Root, { inputValue: 'Oslo', onInputValueChange: edit });
    const initial = componentSettings('combobox', 'root', Combobox.Root, { defaultInputValue: 'Lima' });
    render(<FayeUIProvider settings={[controlled]}>
        <Combobox.Root><Combobox.Input aria-label="Shared"/></Combobox.Root>
        <ThemeScope settings={[initial]}>
            <Combobox.Root><Combobox.Input aria-label="First"/></Combobox.Root>
            <Combobox.Root><Combobox.Input aria-label="Second"/></Combobox.Root>
            <Combobox.Root inputValue=""><Combobox.Input aria-label="Local"/></Combobox.Root>
        </ThemeScope>
    </FayeUIProvider>);
    const first = screen.getByLabelText('First');
    expect(first).toHaveValue('Lima');
    fireEvent.change(first, { target: { value: 'Lisbon' } });
    await waitFor(() => expect(first).toHaveValue('Lisbon'));
    expect(screen.getByLabelText('Second')).toHaveValue('Lima');
    expect(screen.getByLabelText('Local')).toHaveValue('');
    const shared = screen.getByLabelText('Shared');
    fireEvent.change(shared, { target: { value: 'O' } });
    expect(edit).toHaveBeenCalledWith('O', expect.anything());
    expect(shared).toHaveValue('Oslo');
});

it('honors initial state and local mode choices on native and compound controls', async () => {
    const settings = [
        componentSettings('input', 'root', Input, { value: 'Shared' }),
        componentSettings('checkbox', 'root', Checkbox.Root, { checked: true }),
        componentSettings('autocomplete', 'root', Autocomplete.Root, { defaultValue: 'Free text' }),
        componentSettings('select', 'root', Select.Root, { disabled: true }),
        componentSettings('select-field', 'root', SelectField, { native: true, defaultValue: 'a' }),
    ];
    render(<FayeUIProvider settings={settings}>
        <Input aria-label="Edit" defaultValue="Local"/>
        <Checkbox.Root defaultChecked={false} aria-label="Check"/>
        <Autocomplete.Root><Autocomplete.Input aria-label="Search"/></Autocomplete.Root>
        <Select.Root><Select.Trigger>Choose</Select.Trigger></Select.Root>
        <SelectField aria-label="Fruit" items={[{ value: 'a', label: 'Apple' }]}/>
    </FayeUIProvider>);
    const user = userEvent.setup();
    const field = screen.getByLabelText('Edit');
    await user.type(field, '!');
    expect(field).toHaveValue('Local!');
    const check = screen.getByRole('checkbox');
    expect(check).not.toBeChecked();
    await user.click(check);
    expect(check).toBeChecked();
    expect(screen.getByLabelText('Search')).toHaveValue('Free text');
    expect(screen.getByText('Choose')).toBeDisabled();
    expect(screen.getByLabelText('Fruit')).toHaveValue('a');
});

it('merges variant axes across settings, instance and descendants without losing generic root behavior', async () => {
    const changed = vi.fn();
    const settings = [componentSettings('accordion', 'root', Accordion.Root, {
        defaultValue: ['one'], variants: { size: 'sm', tone: 'danger' }, onValueChange: changed,
    })];
    const scoped = componentSettings('accordion', 'root', Accordion.Root, { variants: { size: 'lg' } });
    render(<FayeUIProvider settings={settings}><ThemeScope settings={[scoped]}>
        <Accordion.Root variants={{ variant: 'outlined', tone: undefined }}>
            <Accordion.Item value="one"><Accordion.Header><Accordion.Trigger>Plan</Accordion.Trigger></Accordion.Header>
                <Accordion.Panel>Options</Accordion.Panel></Accordion.Item>
        </Accordion.Root>
    </ThemeScope></FayeUIProvider>);
    const trigger = screen.getByRole('button', { name: 'Plan' });
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    expect(trigger).toHaveAttribute('data-tone', 'danger');
    expect(trigger).toHaveAttribute('data-size', 'lg');
    expect(trigger).toHaveAttribute('data-variant', 'outlined');
    await userEvent.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(changed).toHaveBeenCalledTimes(1);
});

it('uses the active textarea settings for both the field label and its accessible description', async () => {
    const edit = vi.fn();
    render(<FayeUIProvider settings={[
        componentSettings('textarea-field', 'root', TextareaField, { autosize: true }),
        componentSettings('autosize-textarea', 'root', AutosizeTextarea, {
            required: true, 'aria-describedby': 'help', onChange: edit,
        }),
    ]}>
        <p id="help">Shared instructions</p>
        <TextareaField label="Notes" description="Write a note"/>
        <TextareaField label="Other" description="Optional" autosize={false}/>
    </FayeUIProvider>);
    const notes = screen.getByRole('textbox', { name: 'Notes' });
    expect(notes).toBeRequired();
    expect(notes).toHaveAccessibleDescription('Shared instructions Write a note');
    expect(screen.getByText('Notes')).toHaveTextContent('*');
    await userEvent.type(notes, 'x');
    expect(edit).toHaveBeenCalledTimes(1);
    const other = screen.getByRole('textbox', { name: 'Other' });
    expect(other).not.toBeRequired();
    expect(other).toHaveAccessibleDescription('Optional');
});

it('applies root and portal settings before managing dialog visibility, with local cancellation', async () => {
    const change = vi.fn();
    const host = document.createElement('div');
    document.body.append(host);
    try {
        render(<FayeUIProvider settings={[
            componentSettings('dialog', 'root', Dialog.Root, { defaultOpen: true, modal: false, onOpenChange: change }),
            componentSettings('dialog', 'portal', Dialog.Portal, { container: host }),
        ]}>
            <Dialog.Root onOpenChange={(_, event) => event.cancel()}>
                <Dialog.Portal><Dialog.Popup><Dialog.Title>Preferences</Dialog.Title>
                    <Dialog.Close>Keep open</Dialog.Close></Dialog.Popup></Dialog.Portal>
            </Dialog.Root>
        </FayeUIProvider>);
        expect(host).toContainElement(await screen.findByRole('dialog'));
        await userEvent.click(screen.getByText('Keep open'));
        expect(change).not.toHaveBeenCalled();
        expect(screen.getByRole('dialog')).toBeVisible();
    } finally {
        host.remove();
    }
});

it('applies shared Menu settings and sheet rules alongside each indicator’s own styling', async () => {
    const { profile } = compileSheet({
        schemaVersion: 1, id: 'choices', component: 'menu',
        rules: [{ id: 'both', part: 'item-indicator', declarations: { opacity: 0.75 } }],
    }, menuDescriptor);
    render(<FayeUIProvider profiles={[profile]} settings={[
        componentSettings('menu', 'root', Menu.Root, { defaultOpen: true }),
        componentSettings('menu', 'item-indicator', Menu.RadioItemIndicator, { children: 'Shared', title: 'Both' }),
        componentSettings('menu', 'checkbox-item-indicator', Menu.CheckboxItemIndicator, { title: 'Check' }),
    ]}>
        <Menu.Root><Menu.Trigger>Options</Menu.Trigger><Menu.Portal><Menu.Positioner><Menu.Popup>
            <Menu.CheckboxItem defaultChecked><Menu.CheckboxItemIndicator/>Option</Menu.CheckboxItem>
            <Menu.RadioGroup defaultValue="a"><Menu.RadioItem value="a"><Menu.RadioItemIndicator>Local</Menu.RadioItemIndicator>A</Menu.RadioItem></Menu.RadioGroup>
        </Menu.Popup></Menu.Positioner></Menu.Portal></Menu.Root>
    </FayeUIProvider>);
    const checkbox = await screen.findByTitle('Check');
    const radio = screen.getByTitle('Both');
    expect(checkbox).toHaveTextContent('Shared');
    expect(radio).toHaveTextContent('Local');
    expect(checkbox).toHaveClass(profile.classes['item-indicator']!, profile.classes['checkbox-item-indicator']!);
    expect(radio).toHaveClass(profile.classes['item-indicator']!, profile.classes['radio-item-indicator']!);
});

it('passes the resolved visual choice to static child parts, preserving each step’s own status', () => {
    const profile = { schemaVersion: 1, id: 'flow', component: 'stepper', defaults: { orientation: 'horizontal' }, classes: { indicator: 'stage' } } as const;
    const { container } = render(<>
        <Stepper profile={profile} orientation="vertical" steps={[{ key: 'a', label: 'Plan', status: 'complete' }]}/>
        <MobileStepper steps={3} activeStep={1} variant="text"/>
    </>);
    expect(container.querySelector('.stage')).toHaveAttribute('data-orientation', 'vertical');
    expect(container.querySelector('.stage')).toHaveAttribute('data-status', 'complete');
    expect(container.querySelector('.faye-ui-mobile-stepper-indicator')).toHaveAttribute('data-variant', 'text');
});

it('keeps inherited overlay defaults, applies family settings and runs each handler once', async () => {
    const base = vi.fn(), drawer = vi.fn();
    const settings = [
        componentSettings('dialog', 'trigger', Dialog.Trigger, { className: 'base-action', onClick: base }),
        componentSettings('drawer', 'trigger', Drawer.Trigger, { className: 'drawer-action', onClick: drawer }),
        componentSettings('menu', 'item', Menu.Item, { className: 'common-option' }),
        componentSettings('context-menu', 'item', ContextMenu.Item, { className: 'context-option' }),
    ];
    render(<FayeUIProvider settings={settings}>
        <Drawer.Root open={false}><Drawer.Trigger>Drawer</Drawer.Trigger></Drawer.Root>
        <Dialog.Root><Dialog.Trigger>Dialog</Dialog.Trigger></Dialog.Root>
        <ContextMenu.Root><ContextMenu.Trigger>Options</ContextMenu.Trigger><ContextMenu.Portal>
            <ContextMenu.Positioner><ContextMenu.Popup><ContextMenu.Item>Copy</ContextMenu.Item></ContextMenu.Popup></ContextMenu.Positioner>
        </ContextMenu.Portal></ContextMenu.Root>
    </FayeUIProvider>);
    const trigger = screen.getByText('Drawer');
    expect(trigger).toHaveClass('base-action', 'drawer-action');
    expect(screen.getByText('Dialog')).not.toHaveClass('drawer-action');
    await userEvent.click(trigger);
    expect(base).toHaveBeenCalledTimes(1);
    expect(drawer).toHaveBeenCalledTimes(1);
    fireEvent.contextMenu(screen.getByText('Options'));
    expect(await screen.findByText('Copy')).toHaveClass('common-option', 'context-option');
});

it('resolves client-only fallbacks on the server and motion choices before rendering', () => {
    const settings = [
        componentSettings('client-only', 'root', ClientOnly, { fallback: 'Waiting' }),
        componentSettings('presence', 'root', Presence, { direction: 'down', enterDuration: 125 }),
        componentSettings('slide', 'root', Slide, { direction: 'left' }),
    ];
    const fixture = <FayeUIProvider settings={settings}>
        <ClientOnly>Ready</ClientOnly>
        <Slide present>Panel</Slide>
    </FayeUIProvider>;
    expect(renderToString(fixture)).toContain('Waiting');
    render(fixture);
    const panel = screen.getByText('Panel').closest<HTMLElement>('[data-effect]')!;
    expect(panel).toHaveAttribute('data-direction', 'left');
    expect(panel.style.getPropertyValue('--_presence-enter')).toBe('125ms');
});

it('shares a form field name without coupling each control’s value or checked state', async () => {
    const settings = [componentSettings('checkbox', 'root', Checkbox.Root, { name: 'fruit', defaultChecked: true })];
    render(<FayeUIProvider settings={settings}>
        <form aria-label="Produce">
            <Checkbox.Root value="pear" aria-label="Pear"/>
            <Checkbox.Root value="apple" aria-label="Apple"/>
            <Checkbox.Root name="side" value="salad" aria-label="Salad"/>
        </form>
    </FayeUIProvider>);
    const read = () => new FormData(screen.getByRole('form') as HTMLFormElement);
    expect(read().getAll('fruit')).toEqual(['pear', 'apple']);
    expect(read().get('side')).toBe('salad');
    await userEvent.click(screen.getByRole('checkbox', { name: 'Pear' }));
    expect(read().getAll('fruit')).toEqual(['apple']);
});

it('registers multiple nodes through callback refs and cleans up each attachment independently', () => {
    const nodes = new Set<HTMLInputElement>();
    function register(node: HTMLInputElement | null) {
        if (!node) return;
        nodes.add(node);
        return () => { nodes.delete(node); };
    }
    const settings = [
        componentSettings('input', 'root', Input, { ref: register }),
        componentSettings('combobox', 'root', Combobox.Root, { inputRef: register }),
    ];
    const local = { current: null as HTMLInputElement | null };
    function Fields({ extra }: { extra: boolean }) {
        return <FayeUIProvider settings={settings}>
            <Input aria-label="First"/>
            <Input aria-label="Local" ref={local}/>
            {extra && <Input aria-label="Extra"/>}
            <Combobox.Root><Combobox.Input aria-label="Search"/></Combobox.Root>
        </FayeUIProvider>;
    }
    const { rerender, unmount } = render(<Fields extra/>);
    expect(local.current).toBe(screen.getByLabelText('Local'));
    expect(nodes.size).toBe(3);
    expect(nodes.has(local.current!)).toBe(false);
    rerender(<Fields extra={false}/>);
    expect(nodes.size).toBe(2);
    expect([...nodes].every(node => node.isConnected)).toBe(true);
    unmount();
    expect(nodes.size).toBe(0);
});

it('uses configured fallback artwork only while the slot is active and the caller supplies none', () => {
    const settings = [componentSettings('button', 'indicator', 'span', { children: 'Loading', title: 'Progress' })];
    render(<FayeUIProvider settings={settings}>
        <Button pending>Save</Button>
        <Button pending pendingIndicator="Working">Undo</Button>
        <Button pending={false}>Reset</Button>
    </FayeUIProvider>);
    expect(screen.getAllByTitle('Progress').map(node => node.textContent)).toEqual(['Loading', 'Working', '']);
});

it('chooses chip actions from the resolved props and keeps disabled links inert', async () => {
    const remove = vi.fn(), follow = vi.fn();
    render(<FayeUIProvider settings={[
        componentSettings('chip', 'action', 'a', { href: '/inbox', onClick: follow }),
        componentSettings('chip', 'remove', 'button', { onClick: remove, 'aria-label': 'Clear filter', children: 'Clear' }),
    ]}>
        <Chip>Inbox</Chip>
        <Chip href="/saved" removeLabel="Remove saved">Saved</Chip>
        <Chip disabled>Locked</Chip>
    </FayeUIProvider>);
    expect(screen.getByRole('link', { name: 'Inbox' })).toHaveAttribute('href', '/inbox');
    expect(screen.getByRole('link', { name: 'Saved' })).toHaveAttribute('href', '/saved');
    const locked = screen.getByRole('link', { name: 'Locked' });
    expect(locked).not.toHaveAttribute('href');
    await userEvent.click(locked);
    expect(follow).not.toHaveBeenCalled();
    const [available, disabled] = screen.getAllByRole('button', { name: 'Clear filter' });
    expect(available).toHaveTextContent('Clear');
    expect(disabled).toBeDisabled();
    await userEvent.click(screen.getByRole('button', { name: 'Remove saved' }));
    expect(remove).toHaveBeenCalledTimes(1);
});

it('inherits omitted runtime variants and preserves explicit false and zero', async () => {
    const { styled } = await import('@fayegram-ai/faye-ui/runtime-styles/styled');
    const { RuntimeStyleProvider } = await import('@fayegram-ai/faye-ui/runtime-styles/react');
    const sheet = compileSheet({
        schemaVersion: 1, id: 'defaults', component: 'menu', defaults: { size: 'sm' }, rules: [],
    }, menuDescriptor);
    const Item = styled('span', { sheet, part: 'item' });
    render(<RuntimeStyleProvider><Item $variants={{ size: undefined, flag: false, order: 0 }}>Choice</Item></RuntimeStyleProvider>);
    const item = screen.getByText('Choice');
    expect(item).toHaveAttribute('data-size', 'sm');
    expect(item).toHaveAttribute('data-flag', 'false');
    expect(item).toHaveAttribute('data-order', '0');
});
