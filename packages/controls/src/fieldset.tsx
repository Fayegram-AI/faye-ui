'use client';
import { Fieldset as Base } from '@base-ui/react/fieldset';
import { styledPart } from '@fayegram-ai/provider/parts';
import './fieldset.css';
export const Fieldset = {
    Root: styledPart(Base.Root, 'fieldset', 'root'),
    Legend: styledPart(Base.Legend, 'fieldset', 'legend'),
} as const;
