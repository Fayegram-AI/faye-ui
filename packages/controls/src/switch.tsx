'use client';
import { Switch as Base } from '@base-ui/react/switch';
import type { ComponentProps } from 'react';
import { styledPart } from '@fayegram-ai/provider/parts';
import './switch.css';
function Root(props: ComponentProps<typeof Base.Root>) {
    return <Base.Root {...props} onClick={event => {
        props.onClick?.(event);
        // Keep read-only keyboard activation from forwarding through a label.
        if (props.readOnly) event.preventDefault();
    }}/>;
}
export const Switch = {
    Root: styledPart(Root, 'switch', 'root'),
    Thumb: styledPart(Base.Thumb, 'switch', 'thumb'),
} as const;
