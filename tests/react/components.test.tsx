import { describe, it, expect, vi } from 'vitest';
import { createRef } from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToString } from 'react-dom/server';
import { Button } from '@fayegram-ai/faye-ui/controls/button';
import { TextField } from '@fayegram-ai/faye-ui/controls/text-field';
import { Input } from '@fayegram-ai/faye-ui/controls/input';
import { Surface } from '@fayegram-ai/faye-ui/core/surface';
import { Text } from '@fayegram-ai/faye-ui/core/text';
import { Stack } from '@fayegram-ai/faye-ui/layout/layout';
import { FayeUIProvider, ThemeScope } from '@fayegram-ai/faye-ui/provider/provider';
import { componentSettings } from '@fayegram-ai/faye-ui/provider/configuration';
import { Dialog } from '@fayegram-ai/faye-ui/overlays/dialog';
import { Menubar } from '@fayegram-ai/faye-ui/navigation/menubar';
import { Menu } from '@fayegram-ai/faye-ui/overlays/menu';
import { compileSheet } from '@fayegram-ai/faye-ui/styles';
import { buttonDescriptor } from '@fayegram-ai/faye-ui/controls/button.descriptor';
describe('public component integration', () => {
    it('leaves modality to the enclosing menu bar through composed children', () => {
        const ref = createRef<HTMLDivElement>();
        const warning = vi.spyOn(console, 'warn');
        function Actions() {
            return <Menu.Root><Menu.Trigger>File</Menu.Trigger></Menu.Root>;
        }
        try {
            render(<Menubar ref={ref} aria-label="Editor" modal={false}>
                <Actions/>
                <Menu.Root><Menu.Trigger>Edit</Menu.Trigger></Menu.Root>
            </Menubar>);
            expect(ref.current).toBe(screen.getByRole('menubar', { name: 'Editor' }));
            expect(screen.getAllByRole('menuitem')).toHaveLength(2);
            expect(warning).not.toHaveBeenCalled();
        } finally {
            warning.mockRestore();
        }
    });
    it('forwards a ref to the button element', () => { const ref = createRef<HTMLButtonElement>(); render(<Button ref={ref}>Continue</Button>); expect(ref.current).toBe(screen.getByRole('button')); });
    it('pending actions cannot fire twice', async () => { const click = vi.fn(); render(<Button pending onClick={click}>Save</Button>); await userEvent.click(screen.getByRole('button')); expect(click).not.toHaveBeenCalled(); expect(screen.getByRole('button')).toHaveAttribute('aria-busy', 'true'); });
    it('keeps the progress slot and mounts the artwork only while pending', () => {
        const save = (pending: boolean) => <Button pending={pending} pendingPosition="start">Save</Button>;
        const { rerender } = render(save(false));
        const indicator = screen.getByRole('button').querySelector('[data-faye-ui-part="indicator"]')!;
        expect(indicator).toBeEmptyDOMElement();
        rerender(save(true));
        expect(indicator.querySelector('.faye-ui-button-spinner')).toBeInTheDocument();
        rerender(<Button pending pendingIndicator={<progress/>}>Save</Button>);
        expect(indicator.querySelector('progress')).toBeInTheDocument();
        rerender(<Button pending={false} pendingIndicator={<progress/>}>Save</Button>);
        expect(indicator).toBeInTheDocument();
        expect(indicator).toBeEmptyDOMElement();
    });
    it('preserves native input value and form reset', () => { render(<form data-testid="form"><TextField name="title" label="Title" defaultValue="Original"/><button type="reset">Reset</button></form>); const form = screen.getByTestId('form') as HTMLFormElement; fireEvent.change(screen.getByLabelText('Title'), { target: { value: 'Edited' } }); expect(new FormData(form).get('title')).toBe('Edited'); act(() => form.reset()); expect(new FormData(form).get('title')).toBe('Original'); });
    it('keeps accessible descriptions and errors associated', () => { render(<TextField label="Email" description="Work email" error="Required"/>); const input = screen.getByLabelText('Email'); expect(input).toHaveAttribute('aria-invalid', 'true'); expect(input).toHaveAccessibleDescription('Work email Required'); });
    it('applies modular compiled profiles', () => { const compiled = compileSheet({ schemaVersion: 1, id: 'tests.button', component: 'button', defaults: { size: 'sm' }, rules: [{ id: 'shape', part: 'root', declarations: { borderRadius: 0 } }] }, buttonDescriptor); render(<FayeUIProvider applyToDocument={false} profiles={[compiled.profile]}><Button>Profiled</Button></FayeUIProvider>); expect(screen.getByRole('button')).toHaveClass(compiled.profile.classes.root!); expect(screen.getByRole('button')).toHaveAttribute('data-size', 'sm'); });
    it('consumer handlers can cancel code-bound defaults', async () => { const inherited = vi.fn(); const settings = componentSettings('button', 'root', Button, { onClick: inherited }); render(<FayeUIProvider applyToDocument={false} settings={[settings]}><Button onClick={e => e.preventDefault()}>Cancel default</Button></FayeUIProvider>); await userEvent.click(screen.getByRole('button')); expect(inherited).not.toHaveBeenCalled(); });
    it('isolated scopes do not inherit behavioral defaults', async () => { const inherited = vi.fn(); const settings = componentSettings('button', 'root', Button, { onClick: inherited }); render(<FayeUIProvider applyToDocument={false} settings={[settings]}><ThemeScope mode="isolate"><Button>Isolated</Button></ThemeScope></FayeUIProvider>); await userEvent.click(screen.getByRole('button')); expect(inherited).not.toHaveBeenCalled(); });
    it('renders static primitives without a provider', () => { const html = renderToString(<Surface><Stack><Text>Hello</Text></Stack></Surface>); expect(html).toContain('Hello'); expect(html).toContain('faye-ui-surface'); });
    it('SSR gives fields deterministic accessible labels', () => { const html = renderToString(<TextField id="known" label="Known" defaultValue="Value"/>); expect(html).toContain('for="known"'); expect(html).toContain('id="known"'); });
    it('input refs reach the native input', () => { const ref = createRef<HTMLInputElement>(); render(<Input ref={ref} aria-label="Entry"/>); expect(ref.current).toBe(screen.getByRole('textbox')); });
    it('Escape dismisses a dialog and returns focus to its trigger', async () => { render(<FayeUIProvider applyToDocument={false}><Dialog.Root><Dialog.Trigger>Open</Dialog.Trigger><Dialog.Portal><Dialog.Backdrop /><Dialog.Popup><Dialog.Title>Details</Dialog.Title><Dialog.Description>Review before continuing.</Dialog.Description><Dialog.Close>Close</Dialog.Close></Dialog.Popup></Dialog.Portal></Dialog.Root></FayeUIProvider>); const user = userEvent.setup(); await user.click(screen.getByText('Open')); expect(screen.getByRole('dialog')).toBeInTheDocument(); await user.keyboard('{Escape}'); expect(screen.queryByRole('dialog')).not.toBeInTheDocument(); expect(screen.getByText('Open')).toHaveFocus(); });
});
