'use client';
import { Meter as Base } from '@base-ui/react/meter';
import { styledPart } from '@fayegram-ai/provider/parts';
import './meter.css';
export const Meter = {
    Root: styledPart(Base.Root, 'meter', 'root'),
    Track: styledPart(Base.Track, 'meter', 'track'),
    Indicator: styledPart(Base.Indicator, 'meter', 'indicator'),
    Value: styledPart(Base.Value, 'meter', 'value'),
    Label: styledPart(Base.Label, 'meter', 'label'),
} as const;
