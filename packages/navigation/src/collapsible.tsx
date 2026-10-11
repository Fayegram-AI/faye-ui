'use client';
import { Collapsible as Base } from '@base-ui/react/collapsible';
import { styledPart } from '@fayegram-ai/provider/parts';
import './collapsible.css';
export const Collapsible = {
    Root: styledPart(Base.Root, 'collapsible', 'root'),
    Trigger: styledPart(Base.Trigger, 'collapsible', 'trigger'),
    Panel: styledPart(Base.Panel, 'collapsible', 'panel'),
} as const;
