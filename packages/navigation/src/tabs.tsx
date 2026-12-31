'use client';
import { Tabs as Base } from '@base-ui/react/tabs';
import { styledPart } from '@fayegram-ai/provider/parts';
import { useConfiguredProps, useComponentStyle, useEnvironment, useVisualScope } from '@fayegram-ai/provider/context';
import { useCallback, useEffect, useId, useLayoutEffect, useReducer, useState, type ComponentProps } from 'react';
import { ChevronLeft, ChevronRight } from '@fayegram-ai/icons/lucide';
import { Icon } from '@fayegram-ai/core/icon';
import { cx } from '@fayegram-ai/core/utils';
import './tabs.css';
const ScrollButton = styledPart('button', 'tabs', 'scroll-button');
const List=styledPart(Base.List, 'tabs', 'list');
const StyledIndicator=styledPart(Base.Indicator, 'tabs', 'indicator');
function Indicator(props:ComponentProps<typeof StyledIndicator>){
    const {direction}=useVisualScope(),{ownerDocument}=useEnvironment();
    const [,remeasure]=useReducer(value=>value+1,0);
    useEffect(()=>{
        // Base UI measures during render. A direction change moves tabs after that
        // render without resizing them, so its ResizeObserver cannot detect it.
        // Wait for provider document styles to commit, then ask Base UI to measure.
        const view=(ownerDocument??document).defaultView;if(!view)return;
        const frame=view.requestAnimationFrame(()=>remeasure());
        return()=>view.cancelAnimationFrame(frame);
    },[direction,ownerDocument]);
    return <StyledIndicator {...props}/>;
}
export interface ScrollableTabsListProps extends ComponentProps<typeof List> {
    previousLabel?: string;
    nextLabel?: string;
    containerClassName?: string;
}
// Resolve List settings before composing the caller's ref with measurement.
function MeasuredList({ track, ref, ...props }: ComponentProps<typeof Base.List> & {
    track: (element: HTMLDivElement | null) => void;
}) {
    const attach = useCallback((element: HTMLDivElement | null) => {
        track(element);
        const cleanup = typeof ref === 'function' ? ref(element) : undefined;
        if (ref && typeof ref !== 'function') ref.current = element;
        if (element) return () => {
            track(null);
            if (typeof cleanup === 'function') cleanup();
            else if (typeof ref === 'function') ref(null);
            else if (ref) ref.current = null;
        };
    }, [ref, track]);
    return <Base.List {...props} ref={attach}/>;
}
const ScrollableTabList = styledPart(MeasuredList, 'tabs', 'list');

/** Horizontal tab list that keeps the focused tab in view and provides scroll controls. */
function ScrollableList(input:ScrollableTabsListProps){
    const {previousLabel='Scroll to previous tabs',nextLabel='Scroll to next tabs',containerClassName,children,id,...props}=useConfiguredProps('tabs','scrollable-list',input);
    const generated=useId(),listId=id??generated;
    const [node,setNode]=useState<HTMLDivElement|null>(null);
    const [edges,setEdges]=useState({start:false,end:false});
    const root = useComponentStyle('tabs', 'scrollable-list', props.variants);
    useLayoutEffect(()=>{
        const element=node,view=element?.ownerDocument.defaultView;if(!element||!view)return;
        // Compare against the row without arrows so the controls cannot create their own overflow.
        const row = element.parentElement;
        const update = () => {
            const position = Math.abs(element.scrollLeft);
            const max = element.scrollWidth - element.clientWidth;
            const style = row && view.getComputedStyle(row);
            const available = row && style
                ? row.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight)
                    - (element.offsetWidth - element.clientWidth)
                : element.clientWidth;
            const overflow = max > 1 && element.scrollWidth > available + 1;
            if (!overflow && row && element.ownerDocument.activeElement && [element.previousElementSibling, element.nextElementSibling].includes(element.ownerDocument.activeElement)) {
                element.querySelector<HTMLElement>('[role=tab][aria-selected=true]')?.focus({ preventScroll: true });
            }
            const next = { start: overflow && position > 1, end: overflow && position < max - 1 };
            setEdges(old => old.start === next.start && old.end === next.end ? old : next);
        };
        const reveal=(event:FocusEvent)=>{const tab=(event.target as HTMLElement).closest('[role=tab]');if(tab&&element.contains(tab))tab.scrollIntoView({block:'nearest',inline:'nearest'});};
        const Observer=(view as Window & typeof globalThis).ResizeObserver,observer=Observer?new Observer(update):undefined;
        const observeChildren=()=>{observer?.disconnect();observer?.observe(element);if(row)observer?.observe(row);Array.from(element.children).forEach(child=>observer?.observe(child));update();};
        // A nested collection can add/remove tabs without rerendering this wrapper.
        const mutations=new view.MutationObserver(observeChildren);
        mutations.observe(element,{childList:true});observeChildren();
        element.addEventListener('scroll',update);element.addEventListener('focusin',reveal);view.addEventListener('resize',update);update();
        return()=>{mutations.disconnect();observer?.disconnect();element.removeEventListener('scroll',update);element.removeEventListener('focusin',reveal);view.removeEventListener('resize',update);};
    },[node,children]);
    const scroll=(towards:'start'|'end')=>{const element=node;if(!element||!edges[towards])return;const view=element.ownerDocument.defaultView!;const sign=view.getComputedStyle(element).direction==='rtl'?-1:1;element.scrollBy({left:(towards==='end'?1:-1)*sign*element.clientWidth*.75,behavior:'auto'});};
    return <div {...root.attributes} className={cx('faye-ui-tabs-scrollable-list',root.className,containerClassName)}>
        {(edges.start || edges.end) && <ScrollButton variants={props.variants} type="button" aria-label={previousLabel} aria-controls={listId} aria-disabled={!edges.start} onClick={()=>scroll('start')}><Icon icon={ChevronLeft} mirrorInRtl/></ScrollButton>}
        <ScrollableTabList {...props} id={listId} track={setNode}>{children}</ScrollableTabList>
        {(edges.start || edges.end) && <ScrollButton variants={props.variants} type="button" aria-label={nextLabel} aria-controls={listId} aria-disabled={!edges.end} onClick={()=>scroll('end')}><Icon icon={ChevronRight} mirrorInRtl/></ScrollButton>}
    </div>;
}
export const Tabs = {
    Root: styledPart(Base.Root, 'tabs', 'root'),
    List,
    ScrollableList,
    Tab: styledPart(Base.Tab, 'tabs', 'tab'),
    Panel: styledPart(Base.Panel, 'tabs', 'panel'),
    Indicator,
} as const;
