'use client';
import { createContext, createElement, useCallback, useContext, useLayoutEffect, useState, type ComponentType, type Ref } from 'react';
import type { Combobox } from '@base-ui/react/combobox';
import { useComponentStyle } from '@fayegram-ai/provider/context';
import { pickerDetachedGap } from './_picker-attachment.js';

type Offset = Combobox.Positioner.Props['sideOffset'];
type PositionerProps = { sideOffset?: Offset; ref?: Ref<HTMLDivElement> };
type ArrowProps = { ref?: Ref<HTMLDivElement> };

/** Preserve both object refs and React 19 callback-ref cleanup. */
function useNodeRef(ref: Ref<HTMLDivElement> | undefined, register: (node: HTMLDivElement | null) => void) {
    return useCallback((node: HTMLDivElement | null) => {
        register(node);
        const cleanup = typeof ref === 'function' ? ref(node) : undefined;
        if (ref && typeof ref !== 'function') ref.current = node;
        return () => {
            register(null);
            if (typeof cleanup === 'function') cleanup();
            else if (typeof ref === 'function') ref(null);
            else if (ref) ref.current = null;
        };
    }, [ref, register]);
}

/** Resolve the distance between the anchor and the popup. */
export function pickerPositioning<P extends PositionerProps, A extends ArrowProps>(BasePositioner: ComponentType<P>, BaseArrow: ComponentType<A>, name: string) {
    const ArrowContext = createContext<((node: HTMLDivElement | null) => void) | null>(null);

    function Positioner({ sideOffset = 'auto', ref, ...props }: Omit<P, 'sideOffset'> & {
        /** Use automatic spacing and arrow clearance, or set the distance in CSS pixels. */
        sideOffset?: Offset | 'auto';
    }) {
        const { variants } = useComponentStyle(name, 'positioner');
        const attachment = variants.attachment ?? 'attached';
        const [positioner, setPositioner] = useState<HTMLDivElement | null>(null);
        const [arrow, setArrow] = useState<HTMLDivElement | null>(null);
        const [clearance, setClearance] = useState(0);
        const positionerRef = useNodeRef(ref, setPositioner);
        const automatic = sideOffset === 'auto';

        useLayoutEffect(() => {
            if (!automatic || !positioner || !arrow) return;
            const view = arrow.ownerDocument.defaultView;
            if (!view) return;
            const measure = () => {
                const p = positioner.getBoundingClientRect(), a = arrow.getBoundingClientRect();
                const style = view.getComputedStyle(positioner);
                const rtl = style.direction === 'rtl';
                let side = arrow.dataset.side;
                if (side === 'inline-start') side = rtl ? 'right' : 'left';
                if (side === 'inline-end') side = rtl ? 'left' : 'right';
                const projection = side === 'bottom' ? p.top - a.top : side === 'top' ? a.bottom - p.bottom : side === 'right' ? p.left - a.left : side === 'left' ? a.right - p.right : 0;
                // Client rectangles include ancestor scaling; sideOffset uses local
                // layout pixels. Prefer fractional CSS dimensions when they describe
                // the border box, falling back to the actual layout border box.
                const vertical = side === 'top' || side === 'bottom';
                const layout = vertical ? positioner.offsetHeight : positioner.offsetWidth;
                const css = parseFloat(vertical ? style.height : style.width);
                const size = Math.round(css) === layout ? css : layout;
                const scale = size > 0 ? (vertical ? p.height : p.width) / size : 1;
                const localProjection = scale > 0 ? projection / scale : 0;
                // Layout coordinates have subpixel precision; don't accumulate translation noise.
                setClearance(arrow.getClientRects().length ? Math.max(0, Math.round(localProjection * 64) / 64) : 0);
            };
            measure();
            const resize = new view.ResizeObserver(measure);
            resize.observe(arrow); resize.observe(positioner);
            const mutation = new view.MutationObserver(measure);
            for (const node of [arrow, positioner]) mutation.observe(node, { attributes: true, attributeFilter: ['data-side', 'style', 'class', 'dir', 'hidden'] });
            return () => { resize.disconnect(); mutation.disconnect(); };
        }, [automatic, positioner, arrow]);

        const offset = automatic ? (attachment === 'detached' ? pickerDetachedGap : 0) + (arrow ? clearance : 0) : sideOffset;
        // Restore the upstream prop shape after resolving our additional 'auto' value.
        const baseProps = { ...props, ref: positionerRef, sideOffset: offset, 'data-attachment': attachment } as unknown as P;
        return <ArrowContext value={setArrow}>{createElement(BasePositioner, baseProps)}</ArrowContext>;
    }

    function Arrow({ ref, ...props }: A) {
        const register = useContext(ArrowContext);
        const arrowRef = useNodeRef(ref, register ?? ignoreNode);
        return createElement(BaseArrow, { ...props, ref: arrowRef } as A);
    }
    return { Positioner, Arrow };
}
function ignoreNode() {}
