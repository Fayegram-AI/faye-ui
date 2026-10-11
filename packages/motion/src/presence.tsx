'use client';
import { useEffect, useRef, useState, type HTMLAttributes } from 'react';
import { cx } from '@fayegram-ai/core/utils';
import { maxTransitionTime } from './timing.js';
import './presence.css';
export interface PresenceProps extends HTMLAttributes<HTMLDivElement> {
    present: boolean;
    keepMounted?: boolean;
    appear?: boolean;
    effect?: 'fade' | 'slide' | 'collapse' | 'scale';
    onExitComplete?: () => void;
}
/** Show and hide ordinary content. Dialogs, menus and drawers include their own transitions. */
export function Presence({ present, keepMounted = false, appear = false, effect = 'fade', onExitComplete, children, className, ...props }: PresenceProps) {
    const [rendered, setRendered] = useState(present);
    const [phase, setPhase] = useState<'entering' | 'entered' | 'exiting' | 'exited'>(present ? (appear ? 'entering' : 'entered') : 'exited');
    const node = useRef<HTMLDivElement>(null);
    const callback = useRef(onExitComplete);
    useEffect(() => { callback.current = onExitComplete; }, [onExitComplete]);
    useEffect(() => {
        // StrictMode replays effects; already-entered content must not replay an enter.
        if (present && rendered && phase === 'entered')
            return;
        const view = node.current?.ownerDocument.defaultView ?? window;
        let firstFrame = 0, secondFrame = 0, timer = 0;
        if (present) {
            setRendered(true);
            setPhase('entering');
            firstFrame = view.requestAnimationFrame(() => { secondFrame = view.requestAnimationFrame(() => setPhase('entered')); });
        }
        else if (rendered) {
            setPhase('exiting');
            firstFrame = view.requestAnimationFrame(() => { const style = node.current ? view.getComputedStyle(node.current) : null; const time = style ? maxTransitionTime(style.transitionDuration, style.transitionDelay, style.transitionProperty) : 0; timer = view.setTimeout(() => { setRendered(false); setPhase('exited'); callback.current?.(); }, time + 16); });
        }
        return () => { view.cancelAnimationFrame(firstFrame); view.cancelAnimationFrame(secondFrame); view.clearTimeout(timer); };
    }, [present, appear]);
    if (!rendered && !keepMounted)
        return null;
    return <div {...props} ref={node} className={cx('faye-presence', className)} data-effect={effect} data-state={phase} aria-hidden={present ? undefined : true} inert={!present} hidden={!rendered}><div className="faye-presence-content">{children}</div></div>;
}
export function Fade(props: Omit<PresenceProps, 'effect'>) { return <Presence {...props} effect="fade"/>; }
export function Collapse(props: Omit<PresenceProps, 'effect'>) { return <Presence {...props} effect="collapse"/>; }
export function Slide(props: Omit<PresenceProps, 'effect'>) { return <Presence {...props} effect="slide"/>; }
export function Scale(props: Omit<PresenceProps, 'effect'>) { return <Presence {...props} effect="scale"/>; }
