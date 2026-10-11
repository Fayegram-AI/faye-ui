'use client';
import { Radio as Base } from '@base-ui/react/radio';
import { styledPart } from '@fayegram-ai/provider/parts';
import './radio.css';
export const Radio = {
    Root: styledPart(Base.Root, 'radio', 'root'),
    Indicator: styledPart(Base.Indicator, 'radio', 'indicator'),
} as const;
