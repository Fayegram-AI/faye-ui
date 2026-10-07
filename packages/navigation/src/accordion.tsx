'use client';
import type { ComponentProps } from 'react';
import { ChevronDown } from '@lucide/icons';
import { Icon } from '@faye-ui/core/icon';
import { Accordion as Base } from '@base-ui/react/accordion';
import { styledPart } from '@faye-ui/provider/parts';
import './accordion.css';
function Trigger({ children, ...props }: ComponentProps<typeof Base.Trigger>) { return <Base.Trigger {...props}>{children}<Icon icon={ChevronDown} size="sm" className="faye-accordion-chevron"/></Base.Trigger>; }
export const Accordion = {
    Root: Base.Root,
    Item: styledPart(Base.Item, 'accordion', 'item'),
    Header: styledPart(Base.Header, 'accordion', 'header'),
    Trigger: styledPart(Trigger, 'accordion', 'trigger'),
    Panel: styledPart(Base.Panel, 'accordion', 'panel'),
} as const;
