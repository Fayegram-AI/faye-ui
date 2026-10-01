'use client';
import { useId, useRef, useEffect } from 'react';
import { useControllableState } from '@faye-ui/hooks';
import './rating.css';
export interface RatingProps {
    label: string;
    name?: string;
    value?: number;
    defaultValue?: number;
    onValueChange?: (value: number) => void;
    max?: number;
    disabled?: boolean;
    readOnly?: boolean;
    getValueLabel?: (value: number, max: number) => string;
}
export function Rating({ label, name, value, defaultValue = 0, onValueChange, max = 5, disabled, readOnly, getValueLabel = (value, max) => `${value} of ${max}` }: RatingProps) {
    const id = useId();
    const [current, setCurrent] = useControllableState({ value, defaultValue, onChange: onValueChange });
    const field = useRef<HTMLFieldSetElement>(null);
    useEffect(() => {
        const form = field.current?.form;
        if (!form || value !== undefined)
            return;
        const reset = (event: Event) => queueMicrotask(() => {
            if (!event.defaultPrevented)
                setCurrent(defaultValue);
        });
        form.addEventListener('reset', reset);
        return () => form.removeEventListener('reset', reset);
    }, [value, defaultValue, setCurrent]);
    if (!Number.isInteger(max) || max < 1 || max > 20 || !Number.isInteger(current) || current < 0 || current > max)
        throw new RangeError('Rating requires integral values between 0 and max (1–20)');
    if (readOnly)
        return <span role="img" aria-label={`${label}: ${getValueLabel(current, max)}`} className="faye-rating">{Array.from({ length: max }, (_, i) => <span key={i} aria-hidden="true" data-filled={i < current || undefined}>★</span>)}</span>;
    return <fieldset ref={field} className="faye-rating" disabled={disabled}><legend>{label}</legend><div>{Array.from({ length: max }, (_, i) => <label key={i} data-filled={i < current || undefined}><input type="radio" name={name ?? id} value={i + 1} checked={current === i + 1} onChange={() => setCurrent(i + 1)}/><span aria-hidden="true">★</span><span className="faye-rating-label">{getValueLabel(i + 1, max)}</span></label>)}</div></fieldset>;
}
