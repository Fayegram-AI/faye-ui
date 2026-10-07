'use client';
import { useLayoutEffect, useRef, useImperativeHandle, type ChangeEvent } from 'react';
import { Textarea, type TextareaProps } from './input.js';
export interface AutosizeTextareaProps extends TextareaProps {
    minRows?: number;
    maxRows?: number;
}
export function AutosizeTextarea({ minRows = 3, maxRows = 12, ref, value, defaultValue, onChange, style, ...props }: AutosizeTextareaProps) {
    if (!Number.isInteger(minRows) || !Number.isInteger(maxRows) || minRows < 1 || maxRows < minRows)
        throw new RangeError('Invalid textarea row bounds');
    const node = useRef<HTMLTextAreaElement>(null);
    useImperativeHandle(ref, () => node.current!, []);
    const resize = () => {
        const el = node.current, view = el?.ownerDocument.defaultView;
        if (!el || !view)
            return;
        const computed = view.getComputedStyle(el);
        const line = parseFloat(computed.lineHeight) || parseFloat(computed.fontSize) * 1.5;
        const padding = parseFloat(computed.paddingTop) + parseFloat(computed.paddingBottom);
        const border = parseFloat(computed.borderTopWidth) + parseFloat(computed.borderBottomWidth);
        el.style.height = '0px';
        const height = Math.min(Math.max(el.scrollHeight, minRows * line + padding), maxRows * line + padding) + border;
        el.style.height = `${height}px`;
        el.style.overflowY = el.scrollHeight > maxRows * line + padding ? 'auto' : 'hidden';
    };
    useLayoutEffect(() => { resize(); }, [value, minRows, maxRows]);
    useLayoutEffect(() => {
        const el = node.current;
        if (!el)
            return;
        const view = el.ownerDocument.defaultView;
        if (!view)
            return;
        let width = el.getBoundingClientRect().width;
        const Observer = (view as Window & typeof globalThis).ResizeObserver;
        const observer = Observer ? new Observer(() => {
            const next = el.getBoundingClientRect().width;
            if (next !== width) {
                width = next;
                resize();
            }
        }) : undefined;
        observer?.observe(el);
        if (!observer)
            view.addEventListener('resize', resize);
        const form = el.form;
        let frame = 0;
        let active = true;
        const reset = (event: Event) => queueMicrotask(() => {
            if (!active || event.defaultPrevented)
                return;
            view.cancelAnimationFrame(frame);
            frame = view.requestAnimationFrame(resize);
        });
        form?.addEventListener('reset', reset);
        return () => { active = false; view.cancelAnimationFrame(frame); observer?.disconnect(); view.removeEventListener('resize', resize); form?.removeEventListener('reset', reset); };
    }, [minRows, maxRows]);
    return <Textarea {...props} ref={node} value={value} defaultValue={defaultValue} rows={minRows} resize="none" style={{ ...style, boxSizing: 'border-box' }} onChange={(event: ChangeEvent<HTMLTextAreaElement>) => { onChange?.(event); resize(); }}/>;
}
