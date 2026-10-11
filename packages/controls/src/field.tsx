'use client';
import { Field as Base } from '@base-ui/react/field';
import { styledPart } from '@fayegram-ai/provider/parts';
import './field.css';
export const Field = {
    Control: Base.Control,
    Validity: Base.Validity,
    Root: styledPart(Base.Root, 'field', 'root'),
    Label: styledPart(Base.Label, 'field', 'label'),
    Description: styledPart(Base.Description, 'field', 'description'),
    Error: styledPart(Base.Error, 'field', 'error'),
} as const;
