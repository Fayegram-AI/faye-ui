'use client';
import { useId } from 'react';
import { Input, type InputProps } from '@faye-ui/controls/input';
import { VisuallyHidden } from '@faye-ui/core/visually-hidden';
export interface SearchFieldProps extends InputProps {
    label: string;
}
export function SearchField({ label, id, ...props }: SearchFieldProps) { const generated = useId(); const fieldId = id ?? generated; return <div><VisuallyHidden><label htmlFor={fieldId}>{label}</label></VisuallyHidden><Input {...props} id={fieldId} type="search"/></div>; }
