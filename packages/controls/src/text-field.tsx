'use client';
import { useId, type ReactNode } from 'react';
import { Input, type InputProps } from './input.js';
import './text-field.css';
export interface TextFieldProps extends InputProps {
    label: ReactNode;
    description?: ReactNode;
    error?: ReactNode;
    containerClassName?: string;
}
/** Convenience composition with native label/description semantics; Field remains available for advanced validation. */
export function TextField({ label, description, error, id, containerClassName, ...props }: TextFieldProps) {
    const generated = useId();
    const inputId = id ?? `faye-input-${generated}`;
    const descriptionId = `${inputId}-description`;
    const errorId = `${inputId}-error`;
    const hasDescription = description !== undefined && description !== null && typeof description !== 'boolean';
    const hasError = error !== undefined && error !== null && typeof error !== 'boolean';
    const describedBy = [props['aria-describedby'], hasDescription ? descriptionId : null, hasError ? errorId : null].filter(Boolean).join(' ') || undefined;
    return <div className={['faye-text-field', containerClassName].filter(Boolean).join(' ')}>
        <label htmlFor={inputId} className="faye-field-label">{label}{props.required && <span aria-hidden="true"> *</span>}</label>
        <Input {...props} id={inputId} invalid={hasError || props.invalid} aria-describedby={describedBy}/>
        {hasDescription && <div className="faye-field-description" id={descriptionId}>{description}</div>}
        {hasError && <div className="faye-field-error" id={errorId}>{error}</div>}
    </div>;
}
