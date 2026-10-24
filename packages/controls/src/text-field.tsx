'use client';
import type { ReactNode } from 'react';
import { Input, type InputProps } from './input.js';
import { FieldLayout } from './field-layout.js';
import { InputGroup, InputAdornment } from './input-group.js';
import { useConfiguredProps } from '@fayegram-ai/provider/provider';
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
    // Read defaults for the field anatomy; Input still owns applying them to the
    // actual control, so configured callbacks and styles are not merged twice.
    const configured = useConfiguredProps('input', 'root', props);
    const hasStart = startAdornment != null && typeof startAdornment !== 'boolean';
    const hasEnd = endAdornment != null && typeof endAdornment !== 'boolean';
    return <FieldLayout controlId={id} label={label} description={description} error={error}
        required={configured.required} invalid={configured.invalid} describedBy={configured['aria-describedby']}
        className={['faye-ui-text-field', containerClassName].filter(Boolean).join(' ')}>
        {attributes => {
            const input = <Input {...props} {...attributes} aria-invalid={attributes['aria-invalid'] || props['aria-invalid']}/>;
            // Keep the control's parent stable when optional decoration changes,
            // preserving uncontrolled drafts, selection, focus and native refs.
            return <InputGroup frame={hasStart || hasEnd} variant={props.variant} disabled={props.disabled} readOnly={props.readOnly} invalid={attributes['aria-invalid'] || props.invalid}>
                {hasStart && <InputAdornment>{startAdornment}</InputAdornment>}
                {input}
                {hasEnd && <InputAdornment position="end">{endAdornment}</InputAdornment>}
            </InputGroup>;
        }}
    </FieldLayout>;
}
