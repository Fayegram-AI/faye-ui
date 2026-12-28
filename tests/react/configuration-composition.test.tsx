/** Check inherited settings at the point of use, including internally managed parts. */
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';
import { componentSettings } from '@fayegram-ai/faye-ui/provider/configuration';
import { FayeUIProvider, ThemeScope } from '@fayegram-ai/faye-ui/provider/provider';
import { Button, IconButton } from '@fayegram-ai/faye-ui/controls/button';
import { NumberField } from '@fayegram-ai/faye-ui/controls/number-field';
import { Tabs } from '@fayegram-ai/faye-ui/navigation/tabs';
import { Modal } from '@fayegram-ai/faye-ui/overlays/modal';
import { Dialog } from '@fayegram-ai/faye-ui/overlays/dialog';
import { CommandPalette } from '@fayegram-ai/faye-ui/patterns/command-palette';
import { AccessibilityPreferences } from '@fayegram-ai/faye-ui/patterns/accessibility-preferences';

it('keeps nested part defaults and composes cancelable handlers across all three layers', async () => {
    const calls: string[] = [];
    const global = componentSettings('modal', 'root', Modal, { closeProps: {
        title: 'Close details', className: 'global', style: { padding: 9 }, onClick: () => calls.push('global'),
    } });
    const scope = componentSettings('modal', 'root', Modal, { closeProps: {
        className: 'scoped', style: { margin: 2 }, onClick: event => { calls.push('scope'); event.preventDefault(); },
    } });
    render(<FayeUIProvider settings={[global]}><ThemeScope settings={[scope]}>
        <Modal open onOpenChange={() => {}} title="Details" closeProps={{
            className: 'local', style: { padding: 4 }, onClick: () => calls.push('local'),
        }}>Information</Modal>
    </ThemeScope></FayeUIProvider>);
    const close = await screen.findByRole('button');
    expect(close).toHaveAttribute('title', 'Close details');
    expect(close).toHaveClass('global', 'scoped', 'local');
    expect(close.style.margin).toBe('2px');
    expect(close.style.padding).toBe('4px');
    await userEvent.click(close);
    expect(calls).toEqual(['local', 'scope']);
});

it('inherits translated labels individually while local choices stay explicit', () => {
    const labels = componentSettings('accessibility-preferences', 'root', AccessibilityPreferences, {
        labels: { title: 'Preferences', reset: 'Restore', hints: 'Guidance' },
    });
    render(<FayeUIProvider settings={[labels]}>
        <AccessibilityPreferences labels={{ reset: 'Start over', hints: undefined }}
            value={{ motion: 'system', hints: 'auto', contrast: 'system', focus: 'auto' }} onValueChange={() => {}}/>
    </FayeUIProvider>);
    expect(screen.getByRole('group')).toHaveAccessibleName('Preferences');
    expect(screen.getByLabelText('Guidance')).toHaveValue('auto');
    expect(screen.getByRole('button')).toHaveAccessibleName('Start over');
});

it('lets shared button choices reach icon actions before falling back to built-in values', () => {
    const setting = componentSettings('button', 'root', Button, { pending: true, pendingPosition: 'end' });
    render(<FayeUIProvider settings={[setting]}>
        <IconButton aria-label="Refresh">R</IconButton>
        <IconButton aria-label="Save" pendingPosition="start">S</IconButton>
    </FayeUIProvider>);
    expect(screen.getByLabelText('Refresh')).toHaveAttribute('data-pending-position', 'end');
    expect(screen.getByLabelText('Save')).toHaveAttribute('data-pending-position', 'start');
});

it('preserves configured close labels through dialog compositions', async () => {
    const settings = [componentSettings('dialog', 'close', Dialog.Close, { 'aria-label': 'Dismiss panel' })];
    const view = render(<FayeUIProvider settings={settings}>
        <Modal open onOpenChange={() => {}} title="Preferences">Options</Modal>
    </FayeUIProvider>);
    expect(await screen.findByRole('button')).toHaveAccessibleName('Dismiss panel');
    view.rerender(<FayeUIProvider settings={settings}>
        <CommandPalette open onOpenChange={() => {}} commands={[]} onSelect={() => {}}/>
    </FayeUIProvider>);
    expect(await screen.findByRole('button', { name: 'Dismiss panel' })).toBeVisible();
});

it('attaches and cleans up a configured scrub reference alongside drag tracking', () => {
    const detach = vi.fn(), attach = vi.fn(() => detach);
    const setting = componentSettings('number-field', 'scrub-area', NumberField.ScrubArea, { ref: attach });
    const { unmount } = render(<FayeUIProvider settings={[setting]}>
        <NumberField.Root><NumberField.ScrubArea>Amount</NumberField.ScrubArea><NumberField.Input/></NumberField.Root>
    </FayeUIProvider>);
    expect(attach).toHaveBeenCalledWith(screen.getByText('Amount'));
    unmount();
    expect(detach).toHaveBeenCalledTimes(1);
});

it('resolves the shared list reference before attaching scrollable tab measurements', () => {
    const ref = vi.fn();
    const setting = componentSettings('tabs', 'list', Tabs.List, { ref });
    render(<FayeUIProvider settings={[setting]}>
        <Tabs.Root defaultValue="a"><Tabs.ScrollableList><Tabs.Tab value="a">A</Tabs.Tab></Tabs.ScrollableList></Tabs.Root>
    </FayeUIProvider>);
    expect(ref).toHaveBeenCalledWith(screen.getByRole('tablist'));
});
