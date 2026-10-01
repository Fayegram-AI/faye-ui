'use client';
import { Toast } from '@faye-ui/feedback/toast';
/** Mount inside Toast.Provider. Notification policy and message content belong to the application. */
export function Toaster() { const { toasts } = Toast.useToastManager(); return <Toast.Portal><Toast.Viewport>{toasts.map(toast => <Toast.Root key={toast.id} toast={toast}><Toast.Content><Toast.Title>{toast.title}</Toast.Title>{toast.description && <Toast.Description>{toast.description}</Toast.Description>}{toast.actionProps && <Toast.Action />}<Toast.Close aria-label="Dismiss notification">×</Toast.Close></Toast.Content></Toast.Root>)}</Toast.Viewport></Toast.Portal>; }
