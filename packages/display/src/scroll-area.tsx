'use client';
import { ScrollArea as Base } from '@base-ui/react/scroll-area';
import { styledPart } from '@fayegram-ai/provider/parts';
import './scroll-area.css';
export const ScrollArea = {
    Root: styledPart(Base.Root, 'scroll-area', 'root'),
    Viewport: styledPart(Base.Viewport, 'scroll-area', 'viewport'),
    Scrollbar: styledPart(Base.Scrollbar, 'scroll-area', 'scrollbar'),
    Thumb: styledPart(Base.Thumb, 'scroll-area', 'thumb'),
    Corner: styledPart(Base.Corner, 'scroll-area', 'corner'),
    Content: styledPart(Base.Content, 'scroll-area', 'content'),
} as const;
