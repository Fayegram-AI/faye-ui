'use client';
import { Avatar as Base } from '@base-ui/react/avatar';
import { styledPart } from '@fayegram-ai/provider/parts';
import './avatar.css';
export const Avatar = {
    Root: styledPart(Base.Root, 'avatar', 'root'),
    Image: styledPart(Base.Image, 'avatar', 'image'),
    Fallback: styledPart(Base.Fallback, 'avatar', 'fallback'),
} as const;
