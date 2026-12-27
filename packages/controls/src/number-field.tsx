'use client';
import { NumberField as Base } from '@base-ui/react/number-field';
import { useConfiguredProps, useComponentStyle, useEnvironment } from '@fayegram-ai/provider/context';
import { cx, stateClass } from '@fayegram-ai/core/utils';
import { useCallback, useLayoutEffect, useRef, useState, type ComponentProps } from 'react';
import { styledPart } from '@fayegram-ai/provider/parts';
import './number-field.css';
import { useFieldsetDisabled } from './_fieldset-disabled.js';
import { useHydrationInputRef } from './_hydration-input.js';
/** Explicit environment locale keeps server and browser formatting consistent. */
function Root(input: ComponentProps<typeof Base.Root>) {
    const props = useConfiguredProps('number-field', 'root', input);
    const config = useComponentStyle('number-field', 'root');
    const environment = useEnvironment();
    const probe = useRef<HTMLInputElement>(null), fieldsetDisabled = useFieldsetDisabled(probe);
    return <Base.Root {...config.attributes} {...props} disabled={props.disabled || fieldsetDisabled} locale={props.locale ?? environment.locale} data-faye-ui-component="number-field" data-faye-ui-part="root" className={stateClass(cx('faye-ui-number-field-root', config.className), props.className)} onValueChange={(value, details) => {
        if (probe.current?.matches(':disabled')) { details.cancel(); return; }
        props.onValueChange?.(value, details);
    }} onValueCommitted={(value, details) => { if (!probe.current?.matches(':disabled')) props.onValueCommitted?.(value, details); }}>
        {props.children}<input type="hidden" ref={probe}/>
    </Base.Root>;
}

/** Let the number field parse early edits with the same locale, constraints
 * and change handlers it uses for subsequent input. */
function Input({ ref, ...props }: ComponentProps<typeof Base.Input>) {
    return <Base.Input {...props} ref={useHydrationInputRef(ref)}/>;
}

const StyledScrubArea = styledPart(Base.ScrubArea, 'number-field', 'scrub-area');
/** Interrupting availability must also release the gesture owner's pointer lock.
 * Remount only the scrub surface; the field value and input identity stay intact. */
function ScrubArea({ ref, ...props }: ComponentProps<typeof StyledScrubArea>) {
    const [node, setNode] = useState<HTMLSpanElement | null>(null), [generation, setGeneration] = useState(0);
    const attach = useCallback((element: HTMLSpanElement | null) => {
        setNode(element);
        const cleanup = typeof ref === 'function' ? ref(element) : undefined;
        if (ref && typeof ref !== 'function') ref.current = element;
        if (element) return () => {
            setNode(null);
            if (typeof cleanup === 'function') cleanup();
            else if (typeof ref === 'function') ref(null);
            else if (ref) ref.current = null;
        };
    }, [ref]);
    useLayoutEffect(() => {
        const document = node?.ownerDocument, view = document?.defaultView;
        if (!node || !document || !view) return;
        let interrupted = false, ownedLock = false;
        const interrupt = () => {
            if (!interrupted && node.hasAttribute('data-scrubbing')) {
                interrupted = true;
                setGeneration(value => value + 1);
            }
        };
        const availability = () => { if (node.matches('[data-disabled],[data-readonly]')) interrupt(); };
        const lock = () => {
            if (document.pointerLockElement && node.hasAttribute('data-scrubbing')) ownedLock = true;
            else if (!document.pointerLockElement && ownedLock) interrupt();
        };
        const visibility = () => { if (document.hidden) interrupt(); };
        const observer = new view.MutationObserver(availability);
        observer.observe(node, { attributes: true, attributeFilter: ['data-disabled', 'data-readonly', 'data-scrubbing'] });
        availability();
        document.addEventListener('pointercancel', interrupt, true);
        document.addEventListener('pointerlockchange', lock);
        document.addEventListener('visibilitychange', visibility);
        view.addEventListener('blur', interrupt);
        return () => {
            observer.disconnect();
            document.removeEventListener('pointercancel', interrupt, true);
            document.removeEventListener('pointerlockchange', lock);
            document.removeEventListener('visibilitychange', visibility);
            view.removeEventListener('blur', interrupt);
        };
    }, [node]);
    return <StyledScrubArea {...props} key={generation} ref={attach}/>;
}
export const NumberField = {
    Root,
    Group: styledPart(Base.Group, 'number-field', 'group', { 'data-faye-ui-focus-part': '' }),
    Input: styledPart(Input, 'number-field', 'input'),
    Increment: styledPart(Base.Increment, 'number-field', 'increment'),
    Decrement: styledPart(Base.Decrement, 'number-field', 'decrement'),
    ScrubArea,
    ScrubAreaCursor: styledPart(Base.ScrubAreaCursor, 'number-field', 'scrub-area-cursor'),
} as const;
