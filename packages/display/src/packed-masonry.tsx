'use client';
import { Children, useLayoutEffect, useRef, useImperativeHandle, type HTMLAttributes, type CSSProperties, type Ref } from 'react';
import type { ComponentProfile } from '@fayegram-ai/contracts';
import type { Space } from '@fayegram-ai/tokens';
import { profilePart } from '@fayegram-ai/core/profile';
import type { Responsive } from '@fayegram-ai/layout/responsive';
import './packed-masonry.css';
export interface PackedMasonryProps extends HTMLAttributes<HTMLDivElement> {
    profile?: ComponentProfile;
    columns?: Responsive<1|2|3|4|5|6>;
    gap?: Space;
    ref?: Ref<HTMLDivElement>;
}
/** Shortest-column packing with stable DOM/tab order. SSR renders a usable grid until measured. */
export function PackedMasonry({ profile, columns = 3, gap = '4', className, style, children, ref, ...props }: PackedMasonryProps) {
    const root = useRef<HTMLDivElement>(null);
    useImperativeHandle(ref, () => root.current!, []);
    const config = profilePart(profile,'packed-masonry','root');
    const responsive = typeof columns === 'number' ? { base: columns } : columns;
    const variables = Object.fromEntries(Object.entries(responsive).map(([key,value]) => [`--faye-ui-packed-${key}`,value]));
    useLayoutEffect(() => {
        const node = root.current, view = node?.ownerDocument.defaultView;
        if (!node || !view) return;
        let frame = 0;
        const items = Array.from(node.children) as HTMLElement[];
        const measure = () => {
            const computed = view.getComputedStyle(node), count = Math.max(1, Math.min(6, parseInt(computed.getPropertyValue('--faye-ui-packed-columns')) || 1));
            const spacing = parseFloat(computed.columnGap) || 0;
            const width = node.clientWidth;
            if (!width) return;
            const itemWidth = Math.max(0, (width - spacing * (count - 1)) / count);
            // Set widths before reading heights; images and late fonts are observed below.
            items.forEach(item => { item.style.inlineSize = `${itemWidth}px`; });
            const heights = Array.from({length:count}, () => 0);
            items.forEach(item => {
                const column = heights.indexOf(Math.min(...heights));
                item.style.insetInlineStart = `${column * (itemWidth + spacing)}px`;
                item.style.insetBlockStart = `${heights[column]}px`;
                heights[column] = heights[column]! + item.getBoundingClientRect().height + spacing;
            });
            node.style.blockSize = `${Math.max(0, ...heights) - (items.length ? spacing : 0)}px`;
            node.dataset.measured = '';
        };
        const schedule = () => { view.cancelAnimationFrame(frame); frame = view.requestAnimationFrame(measure); };
        measure();
        const Observer = (view as Window & typeof globalThis).ResizeObserver;
        const observer = Observer ? new Observer(schedule) : undefined;
        observer?.observe(node); items.forEach(item => observer?.observe(item));
        view.addEventListener('resize', schedule);
        node.addEventListener('load', schedule, true);
        return () => { view.cancelAnimationFrame(frame); observer?.disconnect(); view.removeEventListener('resize',schedule); node.removeEventListener('load',schedule,true); };
    }, [children, columns, gap]);
    const item = profilePart(profile,'packed-masonry','item');
    return <div {...config.attributes} {...props} ref={root} className={['faye-ui-packed-masonry',config.className,className].filter(Boolean).join(' ')} style={{...variables,'--faye-ui-packed-gap':`var(--faye-ui-space-${gap})`,...style} as CSSProperties}>{Children.toArray(children).map((child,index) => <div key={typeof child === 'object' && child !== null && 'key' in child ? child.key : index} {...item.attributes} className={['faye-ui-packed-masonry-item',item.className].filter(Boolean).join(' ')}>{child}</div>)}</div>;
}
