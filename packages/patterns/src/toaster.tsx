'use client';
import { X } from '@lucide/icons';
import { Icon } from '@faye-ui/core/icon';
import { useConfiguredProps, useEnvironment } from '@faye-ui/provider/provider';
import { Toast } from '@faye-ui/feedback/toast';
/** Mount inside Toast.Provider. Notification policy and message content belong to the application. */
export interface ToasterProps {
    dismissLabel?: string;
}
export function Toaster(input: ToasterProps = {}) { const { message } = useEnvironment(); const { dismissLabel = message('dismissNotification') } = useConfiguredProps('toaster', 'root', input); const { toasts } = Toast.useToastManager(); return <Toast.Portal><Toast.Viewport>{toasts.map(toast => <Toast.Root key={toast.id} toast={toast}><Toast.Content><Toast.Title>{toast.title}</Toast.Title>{toast.description != null && typeof toast.description !== 'boolean' && <Toast.Description>{toast.description}</Toast.Description>}{toast.actionProps && <Toast.Action />}<Toast.Close aria-label={dismissLabel}><Icon icon={X} size="sm"/></Toast.Close></Toast.Content></Toast.Root>)}</Toast.Viewport></Toast.Portal>; }
