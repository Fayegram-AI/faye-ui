'use client';
import { styledPart } from '@fayegram-ai/provider/parts';
import { Star, X } from '@fayegram-ai/icons/lucide';
import { Icon } from '@fayegram-ai/core/icon';
import { useId, useRef, useEffect, useLayoutEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { useComponentStyle, useConfiguredProps, useEnvironment } from '@fayegram-ai/provider/context';
import { useControllableState } from '@fayegram-ai/hooks';
import { ratingValues, validRating } from './rating-model.js';
import './rating.css';
export interface RatingProps {
    label: string;
    /** Decorative artwork. Supply matching empty/filled geometry; native rating semantics stay intact. */
    icon?: ReactNode;
    emptyIcon?: ReactNode;
    name?: string;
    form?: string;
    value?: number;
    defaultValue?: number;
    onValueChange?: (value: number) => void;
    /** Pointer preview does not change the selected or submitted value; null means no preview. */
    onPreviewChange?: (value: number | null) => void;
    max?: number;
    precision?: number;
    clearable?: boolean;
    clearLabel?: string;
    disabled?: boolean;
    readOnly?: boolean;
    getValueLabel?: (value: number, max: number) => string;
}
const RatingOption = styledPart('label', 'rating', 'item');
export function Rating(input: RatingProps) {
    const { message } = useEnvironment();
    const { label, icon = <Icon icon={Star} size="lg" fill="currentColor" stroke="currentColor"/>, emptyIcon = <Icon icon={Star} size="lg"/>, name, form: formId, value, defaultValue = 0, onValueChange, onPreviewChange, max = 5, precision = 1, clearable = true, clearLabel = message('clearRating'), disabled, readOnly, getValueLabel = (value: number, max: number) => message('ratingValue', { value, max }) } = useConfiguredProps('rating', 'root', input);
    const root = useComponentStyle('rating', 'root');
    const readOnlyInput = useRef<HTMLInputElement>(null), field = useRef<HTMLFieldSetElement>(null), id = useId();
    const [current, setCurrent] = useControllableState({ value, defaultValue, onChange: onValueChange });
    const [preview, setPreview] = useState<number | null>(null);
    const [focusedStar, setFocusedStar] = useState<number | null>(null);
    const [nativeDisabled, setNativeDisabled] = useState(false);
    // Native fieldsets can disable this control without changing its props.
    // Let the browser resolve inheritance, including the first-legend exception.
    useLayoutEffect(() => {
        const control = field.current ?? readOnlyInput.current;
        if (!control) return;
        const update = () => setNativeDisabled(control.matches(':disabled'));
        update();
        const Observer = control.ownerDocument.defaultView?.MutationObserver;
        if (!Observer) return;
        const observer = new Observer(update);
        for (let ancestor: HTMLElement | null = control; ancestor; ancestor = ancestor.parentElement)
            if (ancestor.tagName === 'FIELDSET') observer.observe(ancestor, { attributes: true, attributeFilter: ['disabled'], childList: true });
        return () => observer.disconnect();
    });
    const unavailable = disabled || nativeDisabled;
    const previewValue = (next: number | null) => { if (preview !== next) { setPreview(next); onPreviewChange?.(next); } };
    const focusStar = (control: HTMLInputElement, step: number) => {
        const star = Math.ceil(step);
        setFocusedStar(star);
        // Native focus only reveals the clipped 1px radio. Reveal the whole
        // artwork/focus frame, including when a fractional target is focused.
        control.closest('.faye-ui-rating-options')?.querySelector<HTMLElement>(`.faye-ui-rating-star:nth-child(${star})`)
            ?.scrollIntoView?.({ block: 'nearest', inline: 'nearest', behavior: 'instant' });
        if (control.matches(':focus-visible')) previewValue(null);
    };
    useEffect(() => {
        if ((unavailable || readOnly) && preview !== null) {
            setPreview(null);
            onPreviewChange?.(null);
        }
    }, [unavailable, readOnly, preview, onPreviewChange]);
    const values = ratingValues(max, precision), controlled = value !== undefined;
    const resetState = useRef({defaultValue, setCurrent});
    useLayoutEffect(() => { resetState.current = {defaultValue, setCurrent}; });
    useLayoutEffect(() => {
        // Native reset restores defaultChecked without consulting React. Keep
        // controlled radios' native defaults aligned with the application value.
        if (value !== undefined)
            field.current?.querySelectorAll<HTMLInputElement>('input[type="radio"]').forEach(input => {
                input.defaultChecked = Math.abs(Number(input.value) - value) < 1e-9;
            });
    }, [value, readOnly, max, precision]);
    useEffect(() => {
        const owner = () => field.current?.form ?? readOnlyInput.current?.form;
        const document = (field.current ?? readOnlyInput.current)?.ownerDocument;
        const view = document?.defaultView;
        if (!document || !view || controlled)
            return;
        let timer = 0;
        const reset = (event: Event) => {
            if (event.target !== owner()) return;
            view.clearTimeout(timer);
            // Microtasks can run between native event listeners, before a React
            // onReset handler cancels the event. Wait for dispatch to finish.
            timer = view.setTimeout(() => {
                if (!event.defaultPrevented && event.target === owner())
                    resetState.current.setCurrent(resetState.current.defaultValue);
            }, 0);
        };
        // The associated form can mount later or be replaced without a prop change.
        document.addEventListener('reset', reset, true);
        return () => { view.clearTimeout(timer); document.removeEventListener('reset', reset, true); };
    }, [controlled, readOnly, formId]);
    if (!validRating(current, max, values))
        throw new RangeError('Rating value must be zero or an available precision step');
    const visual = <span className="faye-ui-rating-stars" aria-hidden="true">{Array.from({ length: max }, (_, i) => <span key={i} id={`${id}-star-${i + 1}`} className="faye-ui-rating-star" data-focused={focusedStar === i + 1 || undefined} data-preview={!unavailable && !readOnly && preview !== null && i < Math.ceil(preview) || undefined}>{emptyIcon}<span className="faye-ui-rating-fill" style={{ inlineSize: `calc(var(--faye-ui-size-icon-lg) * ${Math.min(1, Math.max(0, current - i))})` }}>{icon}</span></span>)}</span>;
    // Fractional hit targets follow the centered artwork, including its side
    // padding, instead of dividing the padded row into unrelated percentages.
    const boundary = (step: number) => {
        const whole = Math.floor(step + 1e-9), fraction = step - whole;
        return fraction < 1e-9 ? `calc(${whole} * var(--faye-ui-rating-cell))` : `calc(${whole} * var(--faye-ui-rating-cell) + (var(--faye-ui-rating-cell) - var(--faye-ui-size-icon-lg)) / 2 + ${fraction} * var(--faye-ui-size-icon-lg))`;
    };
    if (readOnly)
        return <><input ref={readOnlyInput} form={formId} type="hidden" name={name} value={current} disabled={disabled}/><span {...root.attributes} role="img" data-disabled={unavailable || undefined} aria-label={`${label}: ${getValueLabel(current, max)}`} className={['faye-ui-rating', root.className].filter(Boolean).join(' ')}>{visual}</span></>;
    return <fieldset {...root.attributes} ref={field} form={formId} className={['faye-ui-rating', root.className].filter(Boolean).join(' ')} disabled={disabled} onKeyDown={event => { if (/^(Arrow|Home$|End$| )/.test(event.key)) previewValue(null); }}><legend>{label}</legend><div className="faye-ui-rating-row"><div className="faye-ui-rating-options" onPointerLeave={() => previewValue(null)}>{visual}{values.map((step, i) => { const previous = values[i - 1] ?? 0; return <RatingOption className="faye-ui-rating-option" key={step} onPointerEnter={event => { if (!unavailable && !field.current?.matches(':disabled') && event.pointerType !== 'touch') previewValue(step); }} data-selected={Math.abs(current - step) < 1e-9 || undefined} style={{ insetInlineStart: boundary(previous), inlineSize: `calc(${boundary(step)} - ${boundary(previous)})` } as CSSProperties}><input type="radio" data-faye-ui-focus-target={`${id}-star-${Math.ceil(step)}`} name={name ?? id} form={formId} value={step} checked={Math.abs(current - step) < 1e-9} aria-label={getValueLabel(step, max)} onFocus={event => focusStar(event.currentTarget, step)} onBlur={() => setFocusedStar(null)} onChange={() => { setCurrent(step); previewValue(null); }}/></RatingOption>; })}</div>{clearable && <button type="button" className="faye-ui-rating-clear" aria-label={clearLabel} disabled={disabled || current === 0} onClick={() => setCurrent(0)}><Icon icon={X} size="sm"/></button>}</div></fieldset>;
}
