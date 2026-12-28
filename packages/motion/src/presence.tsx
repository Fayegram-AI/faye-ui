'use client';
import { useConfiguredProps } from '@fayegram-ai/provider/context';
import { useEffect, useLayoutEffect, useImperativeHandle, useRef, useState, type HTMLAttributes, type Ref, type RefObject, type CSSProperties } from 'react';
import { cx } from '@fayegram-ai/core/utils';
import { maxTransitionTime } from './timing.js';
import './presence.css';
export interface PresenceProps extends HTMLAttributes<HTMLDivElement> {
    present: boolean;
    keepMounted?: boolean;
    appear?: boolean;
    effect?: 'fade' | 'slide' | 'collapse' | 'scale';
    onExitComplete?: () => void;
    /** Slide starts at this edge; start/end follow computed text direction. */
    direction?: 'up' | 'down' | 'left' | 'right' | 'start' | 'end';
    /** Optional boundary to slide fully outside instead of using the small default offset. */
    container?: HTMLElement | RefObject<HTMLElement | null> | null;
    orientation?: 'horizontal' | 'vertical';
    scaleOrigin?: CSSProperties['transformOrigin'];
    enterDuration?: number;
    exitDuration?: number;
    ref?: Ref<HTMLDivElement>;
}
/** Show and hide ordinary content. Dialogs, menus and drawers include their own transitions. */
export function Presence(input: PresenceProps) {
    const { present, keepMounted = false, appear = false, effect = 'fade', onExitComplete, direction = 'down', container, orientation = 'vertical', scaleOrigin, enterDuration, exitDuration, ref, style, children, className, ...props } = useConfiguredProps('presence', 'root', input);
    for (const duration of [enterDuration, exitDuration]) if (duration !== undefined && (!Number.isFinite(duration) || duration < 0)) throw new RangeError('Motion durations must be finite and nonnegative');
    const [rendered, setRendered] = useState(present);
    const [phase, setPhase] = useState<'entering' | 'entered' | 'exiting' | 'exited'>(present ? (appear ? 'entering' : 'entered') : 'exited');
    const [starting, setStarting] = useState(present && appear);
    const node = useRef<HTMLDivElement>(null);
    const mounted = rendered || keepMounted;
    useImperativeHandle(ref, () => node.current!, [mounted]);
    useLayoutEffect(() => {
        const element = node.current, view = element?.ownerDocument.defaultView;
        if (!element || !view) return;
        const content = element.firstElementChild as HTMLElement | null;
        let frame = 0;
        const measure = () => {
            const boundary = container && 'current' in container ? container.current : container;
            if (effect === 'slide' && boundary) {
                const computed = view.getComputedStyle(element), matrix = new view.DOMMatrix(computed.transform === 'none' ? undefined : computed.transform);
                const box = element.getBoundingClientRect(), bounds = boundary.getBoundingClientRect();
                const edge = direction === 'start' ? (computed.direction === 'rtl' ? 'right' : 'left') : direction === 'end' ? (computed.direction === 'rtl' ? 'left' : 'right') : direction;
                element.style.setProperty('--_presence-x', `${edge === 'left' ? bounds.left - (box.right - matrix.m41) : edge === 'right' ? bounds.right - (box.left - matrix.m41) : 0}px`);
                element.style.setProperty('--_presence-y', `${edge === 'up' ? bounds.top - (box.bottom - matrix.m42) : edge === 'down' ? bounds.bottom - (box.top - matrix.m42) : 0}px`);
            }
            if (effect === 'collapse' && orientation === 'horizontal' && content) element.style.setProperty('--_presence-width', `${content.scrollWidth}px`);
        };
        const schedule = () => { view.cancelAnimationFrame(frame); frame = view.requestAnimationFrame(measure); };
        measure();
        // Parent host refs can attach after a child's layout effect. Re-read the
        // boundary before starting the entrance, while initial transitions are off.
        schedule();
        const Observer = (view as Window & typeof globalThis).ResizeObserver;
        const observer = Observer ? new Observer(schedule) : undefined;
        const boundary = container && 'current' in container ? container.current : container;
        if (boundary) observer?.observe(boundary);
        if (content) observer?.observe(content);
        view.addEventListener('resize',schedule);
        return () => { view.cancelAnimationFrame(frame); observer?.disconnect(); view.removeEventListener('resize',schedule); };
    }, [mounted, effect, direction, orientation, container, children]);
    const latestPresent = useRef(present); latestPresent.current = present;
    const callback = useRef(onExitComplete);
    useEffect(() => { callback.current = onExitComplete; }, [onExitComplete]);
    // Make a new entry available to the next keyboard event before paint.
    // Waiting for a passive effect can send Tab past a still-hidden subtree.
    useLayoutEffect(() => {
        // StrictMode replays effects; already-entered content must not replay an enter.
        if (present && rendered && phase === 'entered')
            return;
        const view = node.current?.ownerDocument.defaultView ?? window;
        let firstFrame = 0, secondFrame = 0, timer = 0, finished = false;
        const element = node.current;
        const finish = () => { if (finished || latestPresent.current || !node.current?.isConnected) return; finished = true; setRendered(false); setPhase('exited'); callback.current?.(); };
        const canceled = (event: TransitionEvent) => { if (event.target === element && !present && element) { const style = view.getComputedStyle(element); if (maxTransitionTime(style.transitionDuration, style.transitionDelay, style.transitionProperty) === 0) { view.clearTimeout(timer); finish(); } } };
        if (present) {
            if (!rendered || phase === 'exited') setStarting(true);
            setRendered(true);
            setPhase('entering');
            firstFrame = view.requestAnimationFrame(() => { secondFrame = view.requestAnimationFrame(() => { setStarting(false); setPhase('entered'); }); });
        }
        else if (rendered) {
            setStarting(false);
            setPhase('exiting');
            firstFrame = view.requestAnimationFrame(() => { const style = node.current ? view.getComputedStyle(node.current) : null; const time = style ? maxTransitionTime(style.transitionDuration, style.transitionDelay, style.transitionProperty) : 0; timer = view.setTimeout(finish, time + 16); });
        }
        element?.addEventListener('transitioncancel', canceled);
        return () => { finished = true; element?.removeEventListener('transitioncancel', canceled); view.cancelAnimationFrame(firstFrame); view.cancelAnimationFrame(secondFrame); view.clearTimeout(timer); };
    }, [present, appear]);
    if (!rendered && !keepMounted)
        return null;
    return <div {...props} ref={node} className={cx('faye-ui-presence', className)} data-effect={effect} data-state={phase} data-starting={starting || undefined} data-direction={direction} data-orientation={orientation} style={{ '--_presence-enter': enterDuration === undefined ? undefined : `${enterDuration}ms`, '--_presence-exit': exitDuration === undefined ? undefined : `${exitDuration}ms`, transformOrigin: scaleOrigin, ...style } as CSSProperties} aria-hidden={present ? undefined : true} inert={!present} hidden={!rendered}><div className="faye-ui-presence-content">{children}</div></div>;
}
export function Fade(props: Omit<PresenceProps, 'effect'>) {
    const configured = useConfiguredProps('fade', 'root', props);
    return <Presence {...configured} effect="fade"/>;
}
export function Collapse(props: Omit<PresenceProps, 'effect'>) {
    const configured = useConfiguredProps('collapse', 'root', props);
    return <Presence {...configured} effect="collapse"/>;
}
export function Slide(props: Omit<PresenceProps, 'effect'>) {
    const configured = useConfiguredProps('slide', 'root', props);
    return <Presence {...configured} effect="slide"/>;
}
export function Scale(props: Omit<PresenceProps, 'effect'>) {
    const configured = useConfiguredProps('scale', 'root', props);
    return <Presence {...configured} effect="scale"/>;
}
