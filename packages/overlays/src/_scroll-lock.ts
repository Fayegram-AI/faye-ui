'use client';
import { useLayoutEffect } from 'react';

type Lock = { count: number; restore: () => void; enforce: () => void; observer?: MutationObserver; timer?: number };
const locks = new WeakMap<Document, Lock>();
/** Preserve the scrollbar track and page offset with one lease per document.
 * ContextMenu cannot disable Base UI's own lock. Its lease observes that deferred
 * lock and keeps the same geometry; final restoration follows Base UI's cleanup.
 */
export function useModalScrollLock(enabled: boolean, owner?: Document | (() => Document | undefined), observeNativeLock = false) {
    useLayoutEffect(() => {
        if (!enabled) return;
        const doc = (typeof owner === 'function' ? owner() : owner) ?? document, win = doc.defaultView;
        if (!win) return;
        let lock = locks.get(doc);
        if (!lock) {
            const html = doc.documentElement, body = doc.body;
            // Respect locks already owned by another overlay system.
            if (/hidden|clip/.test(win.getComputedStyle(html).overflowY) || /hidden|clip/.test(win.getComputedStyle(body).overflowY)) return;
            const x = win.scrollX, y = win.scrollY, bodyX = body.scrollLeft, bodyY = body.scrollTop;
            const htmlProps = ['overflow-x', 'overflow-y', 'scroll-behavior', 'scrollbar-gutter'];
            const bodyProps = ['position', 'height', 'overflow-x', 'overflow-y', 'scroll-behavior'];
            const snapshot = (node: HTMLElement, names: string[]) => names.map(name => [name, node.style.getPropertyValue(name), node.style.getPropertyPriority(name)] as [string, string, string]);
            const beforeHtml = snapshot(html, htmlProps), beforeBody = snapshot(body, bodyProps);
            const restore = (node: HTMLElement, values: [string, string, string][]) => values.forEach(([name, value, priority]) => value ? node.style.setProperty(name, value, priority) : node.style.removeProperty(name));
            const inset = win.innerWidth > html.clientWidth;
            const heightStyle = doc.createElement('div').style;
            heightStyle.height = `calc(100dvh - ${parseFloat(win.getComputedStyle(body).marginTop) + parseFloat(win.getComputedStyle(body).marginBottom)}px)`;
            const height = heightStyle.height;
            // Avoid self-triggering the style observer by writing only changed properties.
            const set = (node: HTMLElement, property: string, value: string) => { if (node.style.getPropertyValue(property) !== value) node.style.setProperty(property, value); };
            const enforce = () => {
                set(html, 'overflow-x', 'hidden'); set(html, 'overflow-y', inset ? 'scroll' : 'hidden'); set(html, 'scroll-behavior', 'auto');
                set(body, 'position', 'relative'); set(body, 'height', height);
                set(body, 'overflow-x', 'hidden'); set(body, 'overflow-y', 'hidden'); set(body, 'scroll-behavior', 'auto');
                body.scrollTop = y + bodyY; body.scrollLeft = x + bodyX;
            };
            enforce();
            win.scrollTo({left:0, top:0, behavior:'instant'});
            lock = { count: 0, enforce, restore: () => {
                restore(body, beforeBody); restore(html, beforeHtml);
                body.scrollTop = bodyY; body.scrollLeft = bodyX;
                win.scrollTo({ left: x, top: y, behavior: 'instant' });
            } };
            locks.set(doc, lock);
        }
        const lease = lock;
        win.clearTimeout(lease.timer);
        lease.count++;
        if (observeNativeLock && !lease.observer) {
            lease.observer = new win.MutationObserver(() => { if (lease.count) lease.enforce(); });
            const options = { attributes: true, attributeFilter: ['style'] };
            lease.observer.observe(doc.documentElement, options); lease.observer.observe(doc.body, options);
        }
        return () => {
            if (--lease.count !== 0) return;
            const finish = () => {
                if (lease.count) return;
                lease.observer?.disconnect(); lease.restore(); locks.delete(doc);
            };
            // Base UI releases its own lease in a zero-delay task. Allow that task
            // to restore its snapshot before restoring the application's styles.
            if (lease.observer) lease.timer = win.setTimeout(() => { lease.timer = win.setTimeout(finish, 0); }, 0);
            else finish();
        };
    }, [enabled, owner, observeNativeLock]);
}
