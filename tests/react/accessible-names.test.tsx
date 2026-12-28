/** Accessible labels and descriptions for modal, avatar and transfer controls. */
import { it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { FayeUIProvider } from '@fayegram-ai/faye-ui/provider/provider';
import { Modal } from '@fayegram-ai/faye-ui/overlays/modal';
import { AvatarGroup } from '@fayegram-ai/faye-ui/display/avatar-group';
import { TransferList } from '@fayegram-ai/faye-ui/patterns/transfer-list';

it('modal localizes its close control and retains zero-valued semantic content', () => {
    const view = render(<FayeUIProvider applyToDocument={false} settings={[{ component: 'modal', parts: { root: { closeLabel: 'Dismiss review' } } }]}>
        <Modal open onOpenChange={() => { }} title="Review" description={0} footer={0}><p>Review content</p></Modal>
    </FayeUIProvider>);
    expect(screen.getByRole('button', { name: 'Dismiss review' })).toBeVisible();
    const dialog = screen.getByRole('dialog', { name: 'Review' });
    expect(dialog.querySelector('.faye-ui-dialog-description')).toHaveTextContent('0');
    expect(dialog.querySelector('.faye-ui-modal-footer')).toHaveTextContent('0');
    view.unmount();
});
it('avatar remainder exposes real accessible text, not a name on a generic span', () => {
    const html = renderToString(<AvatarGroup max={1} total={3} remainderLabel={count => `${count} more collaborators`}><span>Ada</span></AvatarGroup>);
    expect(html).toContain('3 more collaborators');
    expect(html).toContain('aria-hidden="true"');
    expect(html).not.toContain('aria-label="3 more collaborators"');
});
it('transfer destination focus targets have a nameable group role', () => {
    render(<TransferList items={[{ id: 'a', label: 'Alpha' }]} value={[]} onValueChange={() => { }} availableLabel="Available people" chosenLabel="Chosen people"/>);
    const targets = screen.getAllByRole('group').filter(node => node.getAttribute('tabindex') === '-1');
    expect(targets).toHaveLength(2);
    expect(targets[0]).toHaveAccessibleName('Available people');
    expect(targets[1]).toHaveAccessibleName('Chosen people');
});
