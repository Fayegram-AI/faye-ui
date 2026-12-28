import { StrictMode, useId, useRef, useState } from 'react';
import { Button } from '@fayegram-ai/faye-ui/controls/button';
import { Card, CardHeader, CardTitle, CardDescription, CardBody } from '@fayegram-ai/faye-ui/core/surface';
import { Inline, Stack } from '@fayegram-ai/faye-ui/layout/layout';
import { Toast } from '@fayegram-ai/faye-ui/feedback/toast';
import { Toaster, useToastQueue } from '@fayegram-ai/faye-ui/patterns/toaster';

export function NotificationQueueFixture() {
    return <StrictMode><Toast.Provider timeout={0}><QueueFixture/><Toaster placement="bottom-end"/></Toast.Provider></StrictMode>;
}

function QueueFixture() {
    const queue = useToastQueue(), manager = Toast.useToastManager();
    const prefix = useId(), batch = useRef(0);
    const [originalRemoved, setOriginalRemoved] = useState(0), [updatedRemoved, setUpdatedRemoved] = useState(0);
    const [automaticId, setAutomaticId] = useState<string>();
    const active = manager.toasts.find(toast => toast.transitionStatus !== 'ending');
    const update = { title: 'Updated saved plan', onRemove: () => setUpdatedRemoved(count => count + 1) };
    return <section data-notification-queue-fixture style={{ maxWidth: 620 }}><Card><CardHeader><CardTitle>Plans for another day</CardTitle><CardDescription>Save a few ideas and review the confirmation for each one.</CardDescription></CardHeader><CardBody><Stack gap="3">
        <Inline wrap><Button onClick={() => {
            const generation = ++batch.current;
            for (const [index, title] of ['Saved: Coastal walk', 'Saved: Garden picnic', 'Saved: Weekend café'].entries()) queue.enqueue({ id: `${prefix}-${generation}-${index}`, title, type: 'success', timeout: 0, onRemove: () => setOriginalRemoved(count => count + 1) });
        }}>Queue three saved plans</Button><Button onClick={queue.clear}>Clear saved-plan notices</Button></Inline>
        <Inline wrap><Button disabled={!active} onClick={() => manager.update(active!.id, update)}>Update removal callback</Button><Button disabled={!active} onClick={() => manager.add({ id: active!.id, ...update, type: 'info', timeout: 0 })}>Replace active notice</Button><Button disabled={!active} onClick={() => manager.update(active!.id, { title: 'Updated saved plan' })}>Update message only</Button></Inline>
        <output data-queue-fixture-count><bdi>{queue.pendingCount} waiting</bdi></output>
        <output data-queue-fixture-removals><bdi>Original removals {originalRemoved} · Updated removals {updatedRemoved}</bdi></output>
        <Button onClick={() => { setAutomaticId(queue.enqueue({ id: '', title: 'Saved unnamed plan', timeout: 0 })); queue.enqueue({ title: 'Next saved plan', timeout: 0 }); }}>Queue an unnamed plan</Button>
        {automaticId !== undefined && <output data-queue-automatic-id={automaticId} data-queue-id-managed={manager.toasts.some(toast => toast.id === automaticId)}>Automatic notice ID: {automaticId || '(empty)'}</output>}
    </Stack></CardBody></Card></section>;
}
