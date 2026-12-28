'use client';
import { forwardRef, type ComponentProps, type ReactNode } from 'react';
import { ChevronDown } from '@fayegram-ai/icons/lucide';
import { Icon } from '@fayegram-ai/core/icon';
import { Accordion as Base } from '@base-ui/react/accordion';
import type { VisualVariants } from '@fayegram-ai/contracts/visual-variants';
import { styledPart } from '@fayegram-ai/provider/parts';
import './accordion.css';
export interface AccordionTriggerProps extends ComponentProps<typeof Base.Trigger> {
    indicatorPosition?: 'start' | 'end';
    indicator?: ReactNode;
    hideIndicator?: boolean;
}
function Trigger({ children, indicatorPosition = 'end', indicator, hideIndicator, ...props }: AccordionTriggerProps) { return <Base.Trigger {...props} data-indicator-position={indicatorPosition}><span className="faye-ui-accordion-label" data-faye-ui-text>{children}</span>{!hideIndicator && <span className="faye-ui-accordion-chevron" aria-hidden="true">{indicator ?? <Icon icon={ChevronDown} size="sm"/>}</span>}</Base.Trigger>; }
const Panel: typeof Base.Panel = forwardRef<HTMLDivElement, Omit<ComponentProps<typeof Base.Panel>, 'ref'>>(function Panel({ children, ...props }, ref) {
    return <Base.Panel {...props} ref={ref}><div className="faye-ui-accordion-content">{children}</div></Base.Panel>;
});
// Keep the accordion value type connected to the change callback.
const Root = styledPart(Base.Root, 'accordion', 'root') as <Value = any>(
    props: Base.Root.Props<Value> & { variants?: VisualVariants<'accordion'> },
) => React.JSX.Element;
export const Accordion = {
    Root,
    Item: styledPart(Base.Item, 'accordion', 'item'),
    Header: styledPart(Base.Header, 'accordion', 'header'),
    Trigger: styledPart(Trigger, 'accordion', 'trigger'),
    Panel: styledPart(Panel, 'accordion', 'panel'),
} as const;
