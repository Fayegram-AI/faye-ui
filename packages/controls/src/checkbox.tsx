'use client';
import { Checkbox as Base } from '@base-ui/react/checkbox';
import { styledPart } from '@faye-ui/provider/parts';
import './checkbox.css';
export const Checkbox = {
    Root: styledPart(Base.Root, 'checkbox', 'root'),
    Indicator: styledPart(Base.Indicator, 'checkbox', 'indicator'),
} as const;
