'use client';
import { NumberField as Base } from '@base-ui/react/number-field';
import { useEnvironment } from '@fayegram-ai/provider/context';
import { useLayoutEffect, useRef, useState, type ComponentProps } from 'react';
import { styledPart } from '@fayegram-ai/provider/parts';
import './number-field.css';
import { useFieldsetDisabled } from './_fieldset-disabled.js';
import { useNodeRef } from './_node-ref.js';
import { useHydrationInputRef } from './_hydration-input.js';
/** Explicit environment locale keeps server and browser formatting consistent. */
function Root(props: ComponentProps<typeof Base.Root>) {
    const environment = useEnvironment();
    const probe = useRef<HTMLInputElement>(null), fieldsetDisabled = useFieldsetDisabled(probe);
    return <Base.Root {...props} disabled={props.disabled || fieldsetDisabled} locale={props.locale ?? environment.locale} onValueChange={(value, details) => {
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

/** Interrupting availability must also release the gesture owner's pointer lock.
 * Remount only the scrub surface; the field value and input identity stay intact. */
function ScrubArea({ ref, ...props }: ComponentProps<typeof Base.ScrubArea>) {
    const [node, setNode] = useState<HTMLSpanElement | null>(null), [generation, setGeneration] = useState(0);
    const attach = useNodeRef(ref, setNode);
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
    return <Base.ScrubArea {...props} key={generation} ref={attach}/>;
}
export const NumberField = {
    Root: styledPart(Root, 'number-field', 'root'),
    Group: styledPart(Base.Group, 'number-field', 'group', { 'data-faye-ui-focus-part': '' }),
    Input: styledPart(Input, 'number-field', 'input'),
    Increment: styledPart(Base.Increment, 'number-field', 'increment'),
    Decrement: styledPart(Base.Decrement, 'number-field', 'decrement'),
    ScrubArea: styledPart(ScrubArea, 'number-field', 'scrub-area'),
    ScrubAreaCursor: styledPart(Base.ScrubAreaCursor, 'number-field', 'scrub-area-cursor'),
} as const;
