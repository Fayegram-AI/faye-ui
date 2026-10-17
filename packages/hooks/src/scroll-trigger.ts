'use client';
import { useCallback, useEffect, useState, type RefObject } from 'react';
export interface ScrollTriggerOptions {
    target?: Window | HTMLElement | null;
    targetRef?: RefObject<HTMLElement | null>;
    threshold?: number;
    /** Distance required before changing direction, to avoid jitter. */
    hysteresis?: number;
    /** Force an immediate scroll in a custom motion policy outside a Faye UI theme. */
    reducedMotion?: boolean;
}
/** Server starts at the top; subscribe to the window or a mounted, stable scroll container. */
export function useScrollTrigger({ target, targetRef, threshold = 64, hysteresis = 8, reducedMotion = false }: ScrollTriggerOptions = {}) {
    if (![threshold,hysteresis].every(value => Number.isFinite(value) && value >= 0)) throw new RangeError('Invalid scroll thresholds');
    const [state,setState] = useState({ offset:0, direction:'up' as 'up' | 'down', triggered:false, scrolled:false });
    useEffect(() => {
        const node = targetRef?.current ?? target ?? window;
        const view = 'ownerDocument' in node ? node.ownerDocument.defaultView! : node;
        const read = () => Math.max(0, 'scrollY' in node ? node.scrollY : node.scrollTop);
        let anchor = read(), previous = anchor, direction: 'up' | 'down' = 'up', frame = 0;
        const update = () => {
            frame = 0;
            const offset = read(), movement = offset - anchor;
            if (offset <= threshold) { direction = 'up'; anchor = offset; }
            else if (Math.abs(movement) >= hysteresis && offset !== previous) { direction = movement > 0 ? 'down' : 'up'; anchor = offset; }
            previous = offset;
            setState({ offset, direction, triggered:offset > threshold && direction === 'down', scrolled:offset > threshold });
        };
        const schedule = () => { if (!frame) frame = view.requestAnimationFrame(update); };
        update(); node.addEventListener('scroll',schedule,{passive:true});
        return () => { node.removeEventListener('scroll',schedule); if (frame) view.cancelAnimationFrame(frame); };
    }, [target,targetRef,threshold,hysteresis]);
    const scrollToTop = useCallback((behavior: ScrollBehavior = 'smooth') => {
        const node = targetRef?.current ?? target ?? window;
        const view = 'ownerDocument' in node ? node.ownerDocument.defaultView! : node;
        const element = 'ownerDocument' in node ? node : node.document.documentElement;
        const duration = view.getComputedStyle(element).getPropertyValue('--faye-ui-motion-normal');
        const skipMotion = reducedMotion || view.matchMedia('(prefers-reduced-motion: reduce)').matches || Number.parseFloat(duration) === 0;
        node.scrollTo({top:0,behavior:skipMotion ? 'instant' : behavior});
    }, [target,targetRef,reducedMotion]);
    return { ...state, scrollToTop };
}
