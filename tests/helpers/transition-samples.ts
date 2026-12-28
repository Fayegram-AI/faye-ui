/** Inspect real CSS transitions even if a busy browser skips the intermediate paints. */
import type { Page } from '@playwright/test';

interface TransitionTarget {
    trigger: string;
    attributes: string[];
    property: 'grid-template-columns' | 'opacity' | 'transform' | 'translate' | 'width' | `--${string}`;
    /** Move related CSS transitions to the same elapsed time as the primary property. */
    synchronize?: readonly TransitionTarget['property'][];
    animatedChild?: string;
    /** A stylesheet in head can update a registered property on its document root. */
    animatedAncestor?: string;
    measuredChild?: string;
    fractions?: readonly number[];
    /** Leave this element's transitions paused for a cancellation or queue assertion. */
    holdAtMidpoint?: boolean;
}

/** Start before the action. Read once after the expected state has settled. */
export async function observeTransitions(page: Page, target: TransitionTarget) {
    const handle = await page.evaluateHandle(options => {
        type Sample = {
            width: number; left: number; top: number;
            opacity: number; transform: string; angle: number; offsetX: number; offsetY: number; value: string;
            inert: boolean; easing: string;
        };
        const rows: { attribute: string | null; duration: number; durations: Record<string, number>; samples: Sample[] }[] = [];
        const seen = new WeakSet<Animation>();
        const properties = new Set<string>([options.property, ...(options.synchronize ?? [])]);
        // At transitionrun the element may already have finished its exit.
        // Observe its state change while the actual CSS transition is still available.
        const observer = new MutationObserver(changes => {
            for (const change of changes) {
                const node = change.target;
                if (!(node instanceof Element) || !node.matches(options.trigger)) continue;
                const animated = options.animatedAncestor ? node.closest(options.animatedAncestor)
                    : options.animatedChild ? node.querySelector(options.animatedChild) : node;
                const measured = options.measuredChild ? node.querySelector(options.measuredChild) : animated;
                if (!animated || !measured) continue;
                const tracks = animated.getAnimations().filter((a): a is CSSTransition =>
                    a instanceof CSSTransition && properties.has(a.transitionProperty));
                const animation = tracks.find(a => a.transitionProperty === options.property);
                if (tracks.length !== properties.size || !animation?.effect || seen.has(animation)) continue;
                seen.add(animation);
                const timing = animation.effect.getComputedTiming();
                const duration = Number(timing.duration);
                // Sample coupled effects on one timeline, preserving the actual delays and easing.
                const start = tracks.map(track => ({ track, time: track.currentTime, state: track.playState }));
                for (const track of tracks) track.pause();
                try {
                    const samples = (options.fractions ?? [0.2, 0.5, 0.8]).map(fraction => {
                        for (const track of tracks) track.currentTime = (timing.delay ?? 0) + duration * fraction;
                        const style = getComputedStyle(measured);
                        const { opacity, transform } = style;
                        const value = style.getPropertyValue(options.property).trim();
                        const matrix = new DOMMatrix(transform === 'none' ? undefined : transform);
                        const angle = Math.atan2(matrix.b, matrix.a) * 180 / Math.PI;
                        const { width, left, top } = measured.getBoundingClientRect();
                        return {
                            width, left, top, opacity: Number(opacity), transform, angle, offsetX: matrix.m41, offsetY: matrix.m42, value,
                            inert: measured.hasAttribute('inert'), easing: style.transitionTimingFunction,
                        };
                    });
                    const durations = Object.fromEntries(tracks.map(track => [
                        track.transitionProperty, Number(track.effect?.getComputedTiming().duration),
                    ]));
                    rows.push({ attribute: change.attributeName, duration, durations, samples });
                } finally {
                    if (options.holdAtMidpoint) {
                        // An exit can animate several properties. Keep them together
                        // so a sibling transition cannot complete the exit early.
                        for (const part of animated.getAnimations()) {
                            if (!(part instanceof CSSTransition) || !part.effect) continue;
                            const { delay, duration } = part.effect.getComputedTiming();
                            part.pause();
                            part.currentTime = (delay ?? 0) + Number(duration) / 2;
                        }
                    } else {
                        for (const { track, time, state } of start) {
                            track.currentTime = time;
                            if (state !== 'paused') track.play();
                        }
                    }
                }
            }
        });
        observer.observe(document.documentElement, { subtree: true, attributes: true, attributeFilter: options.attributes });
        return { observer, rows };
    }, target);
    return async () => {
        try {
            return await handle.evaluate(({ observer, rows }) => {
                observer.disconnect();
                return rows;
            });
        } finally {
            await handle.dispose();
        }
    };
}
