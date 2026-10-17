'use client';
import { Check, Minus } from '@lucide/icons';
import { Icon } from '@fayegram-ai/core/icon';
import { Checkbox as Base } from '@base-ui/react/checkbox';
import { styledPart } from '@fayegram-ai/provider/parts';
import './checkbox.css';
export const Checkbox = {
    Root: styledPart(Base.Root, 'checkbox', 'root'),
    Indicator: styledPart(Base.Indicator, 'checkbox', 'indicator', { children: <><Icon icon={Check} size="xs" className="faye-ui-checkbox-check"/><Icon icon={Minus} size="xs" className="faye-ui-checkbox-mixed"/></> }),
} as const;
