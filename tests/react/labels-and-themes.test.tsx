/** Label customization and document theme restoration. */
import { StrictMode, useState } from 'react';
import { it, expect } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import userEvent from '@testing-library/user-event';
import { FayeUIProvider } from '@fayegram-ai/faye-ui/provider/provider';
import { Stepper } from '@fayegram-ai/faye-ui/navigation/stepper';
import { TransferList } from '@fayegram-ai/faye-ui/patterns/transfer-list';
import { CommandPalette } from '@fayegram-ai/faye-ui/patterns/command-palette';
it('retains numeric step descriptions inside their semantic wrapper', () => {
    const markup = document.createElement('div');
    markup.innerHTML = renderToString(<Stepper steps={[{ key: 'zero', label: 'Count', description: 0 }]}/>);
    expect(markup.querySelector('li p')).toHaveTextContent(/^0$/);
});
it('document provider diffs axes and restores host values across StrictMode', () => {
    const root = document.documentElement;
    const previous = root.getAttribute('dir');
    root.setAttribute('dir', 'rtl');
    const view = render(<StrictMode><FayeUIProvider axes={{ contrast: 'high' }} direction="ltr"><span>Provider</span></FayeUIProvider></StrictMode>);
    expect(root).toHaveAttribute('data-faye-ui-axis-contrast', 'high');
    view.rerender(<StrictMode><FayeUIProvider axes={{}} direction="ltr"><span>Provider</span></FayeUIProvider></StrictMode>);
    expect(root).not.toHaveAttribute('data-faye-ui-axis-contrast');
    view.unmount();
    expect(root).toHaveAttribute('dir', 'rtl');
    if (previous === null)
        root.removeAttribute('dir');
    else
        root.setAttribute('dir', previous);
});
it('pattern settings localize labels without replacing the component implementation', async () => {
    const user = userEvent.setup();
    function Choices() {
        const [value, setValue] = useState<string[]>([]);
        return <TransferList items={[{ id: 'a', label: 'Alpha' }]} value={value} onValueChange={setValue}/>;
    }
    render(<FayeUIProvider applyToDocument={false} settings={[{ component: 'transfer-list', parts: { root: { availableLabel: 'Disponibles', chosenLabel: 'Choisis', addLabel: 'Ajouter', removeLabel: 'Retirer', emptyMessage: 'Aucun', getMoveLabel: (destination: string) => `Vers ${destination}`, formatAnnouncement: (count: number, destination: string) => `${count} vers ${destination}` } } }]}><Choices/></FayeUIProvider>);
    expect(screen.getByText('Aucun')).toBeVisible();
    await user.click(screen.getByRole('checkbox', { name: 'Alpha' }));
    await user.click(screen.getByRole('button', { name: 'Vers Choisis' }));
    expect(screen.getByRole('status')).toHaveTextContent('1 vers Choisis');
});
it('command palette exposes its close action for localization', () => {
    render(<FayeUIProvider applyToDocument={false}><CommandPalette open onOpenChange={() => { }} commands={[]} onSelect={() => { }} closeLabel="Fermer"/></FayeUIProvider>);
    expect(screen.getByRole('button', { name: 'Fermer' })).toBeVisible();
    cleanup();
});
