'use client';
import { NumberField as Base } from '@base-ui/react/number-field';
import { useConfiguredProps, useComponentStyle, useEnvironment } from '@fayegram-ai/provider/provider';
import { cx, stateClass } from '@fayegram-ai/core/utils';
import type { ComponentProps } from 'react';
import { styledPart } from '@fayegram-ai/provider/parts';
import './number-field.css';
/** Explicit environment locale keeps server and browser formatting consistent. */
function Root(input: ComponentProps<typeof Base.Root>) {
    const props = useConfiguredProps('number-field', 'root', input);
    const config = useComponentStyle('number-field', 'root');
    const environment = useEnvironment();
    return <Base.Root {...config.attributes} {...props} locale={props.locale ?? environment.locale} data-faye-ui-component="number-field" data-faye-ui-part="root" className={stateClass(cx('faye-ui-number-field-root', config.className), props.className)}/>;
}
export const NumberField = {
    Root,
    Group: styledPart(Base.Group, 'number-field', 'group'),
    Input: styledPart(Base.Input, 'number-field', 'input'),
    Increment: styledPart(Base.Increment, 'number-field', 'increment'),
    Decrement: styledPart(Base.Decrement, 'number-field', 'decrement'),
    ScrubArea: styledPart(Base.ScrubArea, 'number-field', 'scrub-area'),
    ScrubAreaCursor: styledPart(Base.ScrubAreaCursor, 'number-field', 'scrub-area-cursor'),
} as const;
