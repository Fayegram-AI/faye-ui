'use client';
import { Accordion as Base } from '@base-ui/react/accordion';
import { styledPart } from '@faye-ui/provider/parts';
import './accordion.css';
export const Accordion = {
    Root: Base.Root,
    Item: styledPart(Base.Item, 'accordion', 'item'),
    Header: styledPart(Base.Header, 'accordion', 'header'),
    Trigger: styledPart(Base.Trigger, 'accordion', 'trigger'),
    Panel: styledPart(Base.Panel, 'accordion', 'panel'),
} as const;
