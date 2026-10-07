'use client';
import { Check, Minus } from '@lucide/icons';
import { Icon } from '@faye-ui/core/icon';
import { Checkbox as Base } from '@base-ui/react/checkbox';
import { styledPart } from '@faye-ui/provider/parts';
import './checkbox.css';
export const Checkbox = {
    Root: styledPart(Base.Root, 'checkbox', 'root'),
    Indicator: styledPart(Base.Indicator, 'checkbox', 'indicator', { children: <><Icon icon={Check} size="xs" className="faye-checkbox-check"/><Icon icon={Minus} size="xs" className="faye-checkbox-mixed"/></> }),
} as const;
