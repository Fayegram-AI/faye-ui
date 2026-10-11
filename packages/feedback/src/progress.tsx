'use client';
import { Progress as Base } from '@base-ui/react/progress';
import { styledPart } from '@fayegram-ai/provider/parts';
import './progress.css';
export const Progress = {
    Root: styledPart(Base.Root, 'progress', 'root'),
    Track: styledPart(Base.Track, 'progress', 'track'),
    Indicator: styledPart(Base.Indicator, 'progress', 'indicator'),
    Value: styledPart(Base.Value, 'progress', 'value'),
} as const;
