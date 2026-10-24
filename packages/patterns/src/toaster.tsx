'use client';
import { useCallback, useEffect, useId, useRef, useState, type ComponentProps, type ReactNode } from 'react';
import { useConfiguredProps, useEnvironment } from '@fayegram-ai/provider/provider';
import { Toast } from '@fayegram-ai/feedback/toast';
import { Spinner } from '@fayegram-ai/feedback/loading';
export type ToastPlacement = 'top-start' | 'top-center' | 'top-end' | 'bottom-start' | 'bottom-center' | 'bottom-end';
export type ToastTone = NonNullable<NonNullable<ComponentProps<typeof Toast.Root>['variants']>['tone']>;
/** Mount inside Toast.Provider. Timing, limits and message content remain provider/manager options. */
export interface ToasterProps {
    /** Semantic icons are supplied by default. Pass null to hide or a renderer to replace them. */
    icon?: ReactNode | ((tone: ToastTone) => ReactNode);
    /** Hide the dismiss control only when another dismissal/timing policy is appropriate. */
    dismissible?: boolean;
    dismissLabel?: string;
    placement?: ToastPlacement;
    /** Default for notifications without a recognized semantic type. */
    tone?: ToastTone;
    /** Escape dismisses one visible notification before an underlying overlay. */
    dismissOnEscape?: boolean;
    /** Opt in for passive notifications; avoid this for messages with required actions. */
    dismissOnClickAway?: boolean;
    swipeDirection?: ComponentProps<typeof Toast.Root>['swipeDirection'];
    viewportProps?: Omit<ComponentProps<typeof Toast.Viewport>, 'children' | 'ref'>;
}
function notificationTone(type: string | undefined, fallback: ToastTone): ToastTone {
    if (type === 'error') return 'danger';
    return type && ['neutral', 'accent', 'secondary', 'info', 'success', 'warning', 'danger'].includes(type) ? type as ToastTone : fallback;
}
export function Toaster(input: ToasterProps = {}) {
    const { message } = useEnvironment();
    const { icon, dismissible = true, dismissLabel = message('dismissNotification'), placement = 'bottom-end', tone = 'neutral', dismissOnEscape = true, dismissOnClickAway = false, swipeDirection, viewportProps } = useConfiguredProps('toaster', 'root', input);
    const { toasts, close } = Toast.useToastManager();
    const viewport = useRef<HTMLDivElement>(null);
    useEffect(() => {
        const document = viewport.current?.ownerDocument;
        if (!document || !dismissOnClickAway) return;
        const outside = (event: PointerEvent) => {
            if (event.defaultPrevented || event.button !== 0 || event.composedPath().includes(viewport.current!)) return;
            const toast = toasts.find(item => !item.limited && item.transitionStatus !== 'ending');
            if (toast) close(toast.id);
        };
        document.addEventListener('pointerdown', outside);
        return () => document.removeEventListener('pointerdown', outside);
    }, [toasts, close, dismissOnClickAway]);
    useEffect(() => {
        const document = viewport.current?.ownerDocument;
        if (!document || !dismissOnEscape) return;
        const keydown = (event: KeyboardEvent) => {
            if (event.key !== 'Escape' || event.defaultPrevented || event.isComposing || event.repeat) return;
            const toast = toasts.find(item => !item.limited && item.transitionStatus !== 'ending');
            if (!toast) return;
            event.preventDefault();
            event.stopPropagation();
            close(toast.id);
        };
        document.addEventListener('keydown', keydown, true);
        return () => document.removeEventListener('keydown', keydown, true);
    }, [toasts, close, dismissOnEscape]);
    return <Toast.Portal><Toast.Viewport {...viewportProps} ref={viewport} data-placement={placement}>
        {toasts.map(toast => <Toast.Root key={toast.id} toast={toast} swipeDirection={swipeDirection} variants={{ tone: notificationTone(toast.type, tone) }}>
            <Toast.Content>
                {icon !== null && icon !== false && <Toast.Icon>{typeof icon === 'function' ? icon(notificationTone(toast.type, tone)) : icon ?? (toast.type === 'loading' ? <Spinner size="sm" aria-hidden="true"/> : undefined)}</Toast.Icon>}
                <Toast.Message>
                {toast.title != null && typeof toast.title !== 'boolean' && <Toast.Title>{toast.title}</Toast.Title>}
                {toast.description != null && typeof toast.description !== 'boolean' && <Toast.Description>{toast.description}</Toast.Description>}
                </Toast.Message>
                {(toast.actionProps || dismissible) && <Toast.Actions>
                    {toast.actionProps && <Toast.Action/>}
                    {dismissible && <Toast.Close aria-label={dismissLabel}/>}
                </Toast.Actions>}
            </Toast.Content>
        </Toast.Root>)}
    </Toast.Viewport></Toast.Portal>;
}

export type ToastQueueOptions = Parameters<ReturnType<typeof Toast.useToastManager>['add']>[0];
/** FIFO admission: only one message enters the provider, and the next waits for removal after exit. */
export function useToastQueue() {
    const manager = Toast.useToastManager();
    const prefix = useId(), sequence = useRef(0);
    const pending = useRef<ToastQueueOptions[]>([]), active = useRef<{id: string; seen: boolean} | undefined>(undefined);
    const alive = useRef(true), [pendingCount, setPendingCount] = useState(0);
    const latest = useRef(manager); latest.current = manager;
    const drain = useCallback(function advance() {
        if (!alive.current || active.current || !pending.current.length) return;
        const options = pending.current.shift()!;
        setPendingCount(pending.current.length);
        const id = options.id!;
        const admission = { id, seen: false };
        active.current = admission;
        latest.current.add({ ...options, onRemove: () => {
            queueMicrotask(() => {
                if (active.current === admission) active.current = undefined;
                try { options.onRemove?.(); } finally { advance(); }
            });
        } });
    }, []);
    useEffect(() => { alive.current = true; return () => {
        alive.current = false; pending.current = [];
        if (active.current) latest.current.close(active.current.id);
        active.current = undefined;
    }; }, []);
    useEffect(() => {
        const admission = active.current;
        if (!admission) return;
        if (manager.toasts.some(toast => toast.id === admission.id)) { admission.seen = true; return; }
        if (!admission.seen) return;
        // Updates/replacements may replace onRemove. Observe actual removal too,
        // without admitting the next message before the current one has appeared.
        queueMicrotask(() => {
            if (!alive.current || active.current !== admission || latest.current.toasts.some(toast => toast.id === admission.id)) return;
            active.current = undefined;
            drain();
        });
    }, [manager.toasts, drain]);
    const enqueue = useCallback((options: ToastQueueOptions) => {
        const id = options.id || `${prefix}-queued-${++sequence.current}`;
        if (id === active.current?.id || pending.current.some(item => item.id === id)) throw new Error('Queued notification IDs must be unique');
        pending.current.push({ ...options, id }); setPendingCount(pending.current.length); drain(); return id;
    }, [prefix, drain]);
    const clear = useCallback(() => {
        pending.current = []; setPendingCount(0);
        if (active.current) latest.current.close(active.current.id);
    }, []);
    return { enqueue, clear, pendingCount };
}
