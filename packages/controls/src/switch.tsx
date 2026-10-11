'use client';
import { Switch as Base } from '@base-ui/react/switch';
import { styledPart } from '@fayegram-ai/provider/parts';
import './switch.css';
export const Switch = {
    Root: styledPart(Base.Root, 'switch', 'root'),
    Thumb: styledPart(Base.Thumb, 'switch', 'thumb'),
} as const;
