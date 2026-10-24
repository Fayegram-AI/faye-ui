'use client';
import { Check, Minus } from '@fayegram-ai/icons/lucide';
import { Icon } from '@fayegram-ai/core/icon';
import { Checkbox as Base } from '@base-ui/react/checkbox';
import type { ComponentProps } from 'react';
import { styledPart } from '@fayegram-ai/provider/parts';
import './checkbox.css';
function Root(props: ComponentProps<typeof Base.Root>) {
    return <Base.Root {...props} onClick={event => {
        props.onClick?.(event);
        // A label's forwarded input click would change keyboard focus modality.
        if (props.readOnly) event.preventDefault();
    }}/>;
}
export const Checkbox = {
    Root: styledPart(Root, 'checkbox', 'root'),
    Indicator: styledPart(Base.Indicator, 'checkbox', 'indicator', { children: <><Icon icon={Check} size="xs" className="faye-ui-checkbox-check"/><Icon icon={Minus} size="xs" className="faye-ui-checkbox-mixed"/></> }),
} as const;
