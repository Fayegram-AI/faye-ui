'use client';
import { Slider as Base } from '@base-ui/react/slider';
import { styledPart } from '@fayegram-ai/provider/parts';
import './slider.css';
export const Slider = {
    Root: styledPart(Base.Root, 'slider', 'root'),
    Control: styledPart(Base.Control, 'slider', 'control'),
    Track: styledPart(Base.Track, 'slider', 'track'),
    Indicator: styledPart(Base.Indicator, 'slider', 'indicator'),
    Thumb: styledPart(Base.Thumb, 'slider', 'thumb'),
    Value: styledPart(Base.Value, 'slider', 'value'),
} as const;
