'use client';
import type { ReactNode } from 'react';
import { Textarea, type TextareaProps } from './input.js';
import { AutosizeTextarea, type AutosizeTextareaProps } from './autosize-textarea.js';
import { FieldLayout } from './field-layout.js';
import { useConfiguredProps } from '@fayegram-ai/provider/provider';
export interface TextareaFieldProps extends TextareaProps {
    label: ReactNode;
    description?: ReactNode;
    error?: ReactNode;
    containerClassName?: string;
    autosize?: boolean;
    minRows?: AutosizeTextareaProps['minRows'];
    maxRows?: AutosizeTextareaProps['maxRows'];
}
/** Multiline counterpart to TextField; the ref and native form props reach the textarea. */
export function TextareaField({ label, description, error, containerClassName, autosize = false, minRows, maxRows, id, ...props }: TextareaFieldProps) {
    const configured = useConfiguredProps('textarea', 'root', props);
    return <FieldLayout controlId={id} label={label} description={description} error={error} required={configured.required}
        invalid={configured.invalid} describedBy={configured['aria-describedby']} className={containerClassName}>
        {attributes => autosize
            ? <AutosizeTextarea {...props} {...attributes} aria-invalid={attributes['aria-invalid'] || props['aria-invalid']} minRows={minRows} maxRows={maxRows}/>
            : <Textarea {...props} {...attributes} aria-invalid={attributes['aria-invalid'] || props['aria-invalid']}/>}
    </FieldLayout>;
}
