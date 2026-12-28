import { StrictMode, useLayoutEffect } from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { expect, it } from 'vitest';
import { FayeUIProvider } from '@fayegram-ai/faye-ui/provider/provider';
import { Toast } from '@fayegram-ai/faye-ui/feedback/toast';
import { Toaster, useToastQueue } from '@fayegram-ai/faye-ui/patterns/toaster';
import { NotificationQueueFixture } from '../fixtures/notification-queue';

const title = () => document.querySelector('.faye-ui-toast-title');
const dismiss = () => fireEvent.click(screen.getByRole('button', { name: 'Dismiss notification' }));
const mount = () => render(<FayeUIProvider applyToDocument={false}><NotificationQueueFixture/></FayeUIProvider>);

it.each(['Update removal callback', 'Replace active notice'])('continues queued delivery after %s', async action => {
    mount(); fireEvent.click(screen.getByRole('button', { name: 'Queue three saved plans' }));
    fireEvent.click(screen.getByRole('button', { name: action })); dismiss();
    await waitFor(() => expect(title()).toHaveTextContent('Saved: Garden picnic'));
    expect(document.querySelector('[data-queue-fixture-removals]')).toHaveTextContent('Original removals 0 · Updated removals 1');
    expect(document.querySelector('[data-queue-fixture-count]')).toHaveTextContent('1 waiting');
    expect(document.querySelectorAll('.faye-ui-toast-root')).toHaveLength(1);
});

it('clearing a notice with a replaced callback allows another batch', async () => {
    mount(); const enqueue = screen.getByRole('button', { name: 'Queue three saved plans' });
    fireEvent.click(enqueue); fireEvent.click(screen.getByRole('button', { name: 'Update removal callback' }));
    fireEvent.click(screen.getByRole('button', { name: 'Clear saved-plan notices' }));
    await waitFor(() => expect(title()).toBeNull()); fireEvent.click(enqueue);
    await waitFor(() => expect(title()).toHaveTextContent('Saved: Coastal walk'));
    expect(document.querySelector('[data-queue-fixture-count]')).toHaveTextContent('2 waiting');
});

it('an empty ID uses queue-generated identity without admitting both notices', async () => {
    mount(); fireEvent.click(screen.getByRole('button', { name: 'Queue an unnamed plan' }));
    expect(document.querySelector('[data-queue-automatic-id]')?.getAttribute('data-queue-automatic-id')).toBeTruthy();
    expect(document.querySelector('[data-queue-automatic-id]')).toHaveAttribute('data-queue-id-managed', 'true');
    expect(document.querySelectorAll('.faye-ui-toast-root')).toHaveLength(1);
    expect(document.querySelector('[data-queue-fixture-count]')).toHaveTextContent('1 waiting');
    dismiss(); await waitFor(() => expect(title()).toHaveTextContent('Next saved plan'));
});

it('retains the original callback once when only the message changes', async () => {
    mount(); fireEvent.click(screen.getByRole('button', { name: 'Queue three saved plans' }));
    fireEvent.click(screen.getByRole('button', { name: 'Update message only' })); dismiss();
    await waitFor(() => expect(title()).toHaveTextContent('Saved: Garden picnic'));
    expect(document.querySelector('[data-queue-fixture-removals]')).toHaveTextContent('Original removals 1 · Updated removals 0');
    dismiss(); await waitFor(() => expect(title()).toHaveTextContent('Saved: Weekend café'));
    expect(document.querySelector('[data-queue-fixture-removals]')).toHaveTextContent('Original removals 2 · Updated removals 0');
});

function LayoutQueue() {
    const { enqueue, pendingCount } = useToastQueue();
    useLayoutEffect(() => { for (const label of ['First plan', 'Second plan', 'Third plan']) enqueue({ title: label, timeout: 0 }); }, [enqueue]);
    return <output data-layout-pending>{pendingCount} waiting</output>;
}

it.each([false, true])('initial layout delivery waits for admission, including StrictMode: %s', async strict => {
    const content = <FayeUIProvider applyToDocument={false}><Toast.Provider><LayoutQueue/><Toaster/></Toast.Provider></FayeUIProvider>;
    render(strict ? <StrictMode>{content}</StrictMode> : content);
    await waitFor(() => expect(document.querySelector('[data-layout-pending]')).toHaveTextContent('2 waiting'));
    await waitFor(() => expect(document.querySelectorAll('.faye-ui-toast-root')).toHaveLength(1));
    expect(title()).toHaveTextContent('First plan'); dismiss();
    await waitFor(() => expect(title()).toHaveTextContent('Second plan'));
    expect(document.querySelector('[data-layout-pending]')).toHaveTextContent('1 waiting');
});

it('a removal callback can reuse an ID without letting an old completion release the new notice', async () => {
    function ReusableQueue() {
        const { enqueue, pendingCount } = useToastQueue();
        return <><button onClick={() => enqueue({ id: 'reusable', title: 'Original plan', timeout: 0, onRemove: () => { enqueue({ id: 'reusable', title: 'Reused plan', timeout: 0 }); } })}>Queue reusable plan</button><button onClick={() => enqueue({ id: 'last', title: 'Last plan', timeout: 0 })}>Queue last plan</button><output data-reuse-pending>{pendingCount} waiting</output></>;
    }
    render(<FayeUIProvider applyToDocument={false}><Toast.Provider><ReusableQueue/><Toaster/></Toast.Provider></FayeUIProvider>);
    fireEvent.click(screen.getByRole('button', { name: 'Queue reusable plan' })); dismiss();
    await waitFor(() => expect(title()).toHaveTextContent('Reused plan'));
    fireEvent.click(screen.getByRole('button', { name: 'Queue last plan' }));
    expect(document.querySelector('[data-reuse-pending]')).toHaveTextContent('1 waiting');
    expect(document.querySelectorAll('.faye-ui-toast-root')).toHaveLength(1); dismiss();
    await waitFor(() => expect(title()).toHaveTextContent('Last plan'));
});
