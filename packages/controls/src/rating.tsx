'use client';
import { Star, X } from '@lucide/icons';
import { Icon } from '@fayegram-ai/core/icon';
import { useId, useRef, useEffect, useState, type CSSProperties } from 'react';
import { useComponentStyle, useConfiguredProps, useEnvironment } from '@fayegram-ai/provider/provider';
import { useControllableState } from '@fayegram-ai/hooks';
import { ratingValues, validRating } from './rating-model.js';
import './rating.css';
export interface RatingProps {
    label: string;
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
export function Rating(input: RatingProps) {
    const { message } = useEnvironment();
    const { label, name, form: formId, value, defaultValue = 0, onValueChange, onPreviewChange, max = 5, precision = 1, clearable = true, clearLabel = message('clearRating'), disabled, readOnly, getValueLabel = (value: number, max: number) => message('ratingValue', { value, max }) } = useConfiguredProps('rating', 'root', input);
    const root = useComponentStyle('rating', 'root'), item = useComponentStyle('rating', 'item');
    const readOnlyInput = useRef<HTMLInputElement>(null), field = useRef<HTMLFieldSetElement>(null), id = useId();
    const [current, setCurrent] = useControllableState({ value, defaultValue, onChange: onValueChange });
    const [preview, setPreview] = useState<number | null>(null);
    const previewValue = (next: number | null) => { if (preview !== next) { setPreview(next); onPreviewChange?.(next); } };
    const values = ratingValues(max, precision);
    useEffect(() => {
        const form = field.current?.form ?? readOnlyInput.current?.form;
        if (!form || value !== undefined)
            return;
        const reset = (event: Event) => queueMicrotask(() => {
            if (!event.defaultPrevented)
                setCurrent(defaultValue);
        });
        form.addEventListener('reset', reset);
        return () => form.removeEventListener('reset', reset);
    }, [value, defaultValue, setCurrent, readOnly, formId]);
    if (!validRating(current, max, values))
        throw new RangeError('Rating value must be zero or an available precision step');
    const displayed = disabled || readOnly ? current : preview ?? current;
    const visual = <span className="faye-ui-rating-stars" aria-hidden="true">{Array.from({ length: max }, (_, i) => <span key={i} className="faye-ui-rating-star"><Icon icon={Star} size="lg" fill="currentColor" stroke="none"/><span className="faye-ui-rating-fill" style={{ inlineSize: `calc(var(--faye-ui-size-icon-lg) * ${Math.min(1, Math.max(0, displayed - i))})` }}><Icon icon={Star} size="lg" fill="currentColor" stroke="none"/></span></span>)}</span>;
    if (readOnly)
        return <><input ref={readOnlyInput} form={formId} type="hidden" name={name} value={current} disabled={disabled}/><span {...root.attributes} role="img" aria-label={`${label}: ${getValueLabel(current, max)}`} className={['faye-ui-rating', root.className].filter(Boolean).join(' ')}>{visual}</span></>;
    return <fieldset {...root.attributes} ref={field} form={formId} className={['faye-ui-rating', root.className].filter(Boolean).join(' ')} disabled={disabled}><legend>{label}</legend><div className="faye-ui-rating-row"><div className="faye-ui-rating-options" onPointerLeave={() => previewValue(null)}>{visual}{values.map((step, i) => { const previous = values[i - 1] ?? 0; return <label {...item.attributes} className={['faye-ui-rating-option', item.className].filter(Boolean).join(' ')} key={step} onPointerEnter={event => { if (!disabled && event.pointerType !== 'touch') previewValue(step); }} data-selected={Math.abs(current - step) < 1e-9 || undefined} style={{ insetInlineStart: `${previous / max * 100}%`, inlineSize: `${(step - previous) / max * 100}%` } as CSSProperties}><input type="radio" name={name ?? id} form={formId} value={step} checked={Math.abs(current - step) < 1e-9} aria-label={getValueLabel(step, max)} onChange={() => setCurrent(step)}/></label>; })}</div>{clearable && <button type="button" className="faye-ui-rating-clear" aria-label={clearLabel} disabled={disabled || current === 0} onClick={() => setCurrent(0)}><Icon icon={X} size="sm"/></button>}</div></fieldset>;
}
