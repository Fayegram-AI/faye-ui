import { useSyncExternalStore } from 'react';
import { focusHost } from './_focus-host.js';

export type InputModality = 'unknown' | 'keyboard' | 'pointer';
const navigation = /^(Tab|ArrowUp|ArrowDown|ArrowLeft|ArrowRight|Home|End|PageUp|PageDown)$/;
const activation = /^(Enter|Escape| )$/;
const modifier = /^(Alt|AltGraph|Control|Meta|Shift)$/;
const serverSnapshot = (): InputModality => 'unknown';
const emptySubscribe = () => () => {};
const documents = new WeakMap<Document, ReturnType<typeof createStore>>();
const earlyInput = Symbol.for('faye-ui.early-input.v1');
const channelKey = Symbol.for('faye-ui.input-modality.v1');

interface Channel {
    value: InputModality;
    users: number;
    listeners: Set<() => void>;
}

/** A host and its embedded bundles can be separate JS realms. Use one transient channel. */
function channelFor(document: Document) {
    const host = focusHost(document) as Document & { [channelKey]?: Channel };
    return host[channelKey] ??= { value: 'unknown', users: 0, listeners: new Set() };
}

function createStore(document: Document) {
    const channel = channelFor(document);
    const view = document.defaultView;
    const listeners = new Set<() => void>();
    const notify = () => { for (const listener of listeners) listener(); };
    let connected = false;
    let commandOrigin: EventTarget | undefined;
    const commandRoots: EventTarget[] = [];
    let expiry: number | undefined;
    const clearCommand = () => {
        for (const root of commandRoots) root.removeEventListener('focusin', focusin, true);
        commandRoots.length = 0;
        commandOrigin = undefined;
        if (expiry !== undefined) view?.cancelAnimationFrame(expiry);
        expiry = undefined;
    };
    const connect = () => {
        if (connected) return;
        connected = true;
        channel.users++;
        channel.listeners.add(notify);
        notify();
    };
    const disconnect = () => {
        clearCommand();
        if (!connected) return;
        connected = false;
        channel.listeners.delete(notify);
        if (--channel.users === 0) channel.value = 'unknown';
    };
    const update = (next: InputModality) => {
        if (channel.value === next) return;
        channel.value = next;
        for (const listener of channel.listeners) listener();
    };
    const focusin = (event: Event) => {
        if (!commandOrigin || commandOrigin === event.composedPath()[0]) return;
        clearCommand();
        update('keyboard');
    };
    const keydown = (event: KeyboardEvent) => {
        clearCommand();
        if (channel.value === 'keyboard' || event.isComposing || modifier.test(event.key)) return;
        const modified = event.altKey || event.ctrlKey || event.metaKey;
        if (!modified && navigation.test(event.key)) return update('keyboard');
        // Unlike navigation keys, activation and shortcuts count only when focus moves.
        if (!modified && !activation.test(event.key)) return;
        const path = event.composedPath();
        commandOrigin = path[0];
        // A transfer inside a shadow tree is invisible outside it. Watch only the roots
        // on this command's path, including transfers back to an enclosing tree.
        for (const root of path) {
            if (root !== document && !(view && root instanceof view.ShadowRoot)) continue;
            commandRoots.push(root);
            root.addEventListener('focusin', focusin, true);
        }
    };
    const keyup = () => {
        if (!commandOrigin || expiry !== undefined) return;
        // A shortcut can reveal its target and focus it in the next animation frame.
        if (!view?.requestAnimationFrame) return clearCommand();
        expiry = view.requestAnimationFrame(clearCommand);
    };
    const pointerdown = () => {
        clearCommand();
        update('pointer');
    };
    return {
        getSnapshot: () => channel.value,
        subscribe(listener: () => void) {
            if (!listeners.size) {
                document.addEventListener('keydown', keydown, true);
                document.addEventListener('keyup', keyup, true);
                document.addEventListener('pointerdown', pointerdown, true);
                view?.addEventListener('blur', clearCommand);
                view?.addEventListener('pagehide', disconnect);
                view?.addEventListener('pageshow', connect);
                connect();
                const initial = (document as Document & { [earlyInput]?: () => unknown })[earlyInput]?.();
                if (initial === 'keyboard' || initial === 'pointer') update(initial);
            }
            listeners.add(listener);
            return () => {
                listeners.delete(listener);
                if (listeners.size) return;
                disconnect();
                document.removeEventListener('keydown', keydown, true);
                document.removeEventListener('keyup', keyup, true);
                document.removeEventListener('pointerdown', pointerdown, true);
                view?.removeEventListener('blur', clearCommand);
                view?.removeEventListener('pagehide', disconnect);
                view?.removeEventListener('pageshow', connect);
            };
        }
    };
}

export function inputModality(document: Document) {
    let store = documents.get(document);
    if (!store) {
        store = createStore(document);
        documents.set(document, store);
    }
    return store;
}
export function useDocumentInputModality(document?: Document): InputModality {
    const store = document ? inputModality(document) : undefined;
    return useSyncExternalStore(store?.subscribe ?? emptySubscribe, store?.getSnapshot ?? serverSnapshot, serverSnapshot);
}
