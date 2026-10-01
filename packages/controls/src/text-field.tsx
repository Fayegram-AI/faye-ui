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
export function TextField({ label, description, error, id, containerClassName, ...props }: TextFieldProps) { const generated = useId(); const inputId = id ?? `faye-input-${generated}`; const descriptionId = `${inputId}-description`; const errorId = `${inputId}-error`; const describedBy = [props['aria-describedby'], description ? descriptionId : null, error ? errorId : null].filter(Boolean).join(' ') || undefined; return <div className={['faye-text-field', containerClassName].filter(Boolean).join(' ')}><label htmlFor={inputId} className="faye-field-label">{label}{props.required && <span aria-hidden="true"> *</span>}</label><Input {...props} id={inputId} invalid={!!error || props.invalid} aria-describedby={describedBy}/>{description && <div className="faye-field-description" id={descriptionId}>{description}</div>}{error && <div className="faye-field-error" id={errorId}>{error}</div>}</div>; }
