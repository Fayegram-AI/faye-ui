'use client';
import type { ReactNode } from 'react';
import { Input, type InputProps } from './input.js';
import { FieldLayout } from './field-layout.js';
import { InputGroup, InputAdornment } from './input-group.js';
import './text-field.css';
export interface TextFieldProps extends InputProps {
    label: ReactNode;
    description?: ReactNode;
    error?: ReactNode;
    containerClassName?: string;
    startAdornment?: ReactNode;
    endAdornment?: ReactNode;
}
/** Convenience composition with native label/description semantics; Field remains available for advanced validation. */
export function TextField({ label, description, error, id, containerClassName, startAdornment, endAdornment, ...props }: TextFieldProps) {
    return <FieldLayout controlId={id} label={label} description={description} error={error}
        required={props.required} invalid={props.invalid} describedBy={props['aria-describedby']}
        className={['faye-ui-text-field', containerClassName].filter(Boolean).join(' ')}>
        {attributes => {
            const input = <Input {...props} {...attributes} aria-invalid={attributes['aria-invalid'] || props['aria-invalid']}/>;
            return startAdornment != null || endAdornment != null ? <InputGroup variant={props.variant} disabled={props.disabled} readOnly={props.readOnly} invalid={attributes['aria-invalid'] || props.invalid}>
                {startAdornment != null && <InputAdornment>{startAdornment}</InputAdornment>}
                {input}
                {endAdornment != null && <InputAdornment position="end">{endAdornment}</InputAdornment>}
            </InputGroup> : input;
        }}
    </FieldLayout>;
}
