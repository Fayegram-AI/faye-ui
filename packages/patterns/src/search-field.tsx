'use client';
import { useConfiguredProps } from '@fayegram-ai/provider/context';
import { useId } from 'react';
import { Input, type InputProps } from '@fayegram-ai/controls/input';
import { VisuallyHidden } from '@fayegram-ai/core/visually-hidden';
export interface SearchFieldProps extends InputProps {
    label: string;
}
export function SearchField(input: SearchFieldProps) {
    const { label, id, ...props } = useConfiguredProps('search-field', 'root', input);
    const generated = useId(); const fieldId = id ?? generated; return <div><VisuallyHidden><label htmlFor={fieldId}>{label}</label></VisuallyHidden><Input {...props} id={fieldId} type="search"/></div>;
}
