'use client';
import { Tabs as Base } from '@base-ui/react/tabs';
import { styledPart } from '@fayegram-ai/provider/parts';
import { useConfiguredProps, useComponentStyle, useEnvironment, useVisualScope } from '@fayegram-ai/provider/provider';
import { useEffect, useId, useImperativeHandle, useLayoutEffect, useReducer, useRef, useState, type ComponentProps } from 'react';
import { ChevronLeft, ChevronRight } from '@lucide/icons';
import { Icon } from '@fayegram-ai/core/icon';
import { cx } from '@fayegram-ai/core/utils';
import './tabs.css';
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
/** Horizontal tab list that keeps the focused tab in view and provides scroll controls. */
function ScrollableList(input:ScrollableTabsListProps){
    const {previousLabel='Scroll to previous tabs',nextLabel='Scroll to next tabs',containerClassName,children,ref,id,...props}=useConfiguredProps('tabs','scrollable-list',input);
    const generated=useId(),listId=id??generated,node=useRef<HTMLDivElement>(null);
    useImperativeHandle(ref,()=>node.current!,[]);
    const [edges,setEdges]=useState({start:false,end:false});
    const root=useComponentStyle('tabs','scrollable-list'),button=useComponentStyle('tabs','scroll-button');
    useLayoutEffect(()=>{
        const element=node.current,view=element?.ownerDocument.defaultView;if(!element||!view)return;
        const update=()=>{const position=Math.abs(element.scrollLeft),max=element.scrollWidth-element.clientWidth;const next={start:position>1,end:position<max-1};setEdges(old=>old.start===next.start&&old.end===next.end?old:next);};
        const reveal=(event:FocusEvent)=>{const tab=(event.target as HTMLElement).closest('[role=tab]');if(tab&&element.contains(tab))tab.scrollIntoView({block:'nearest',inline:'nearest'});};
        const Observer=(view as Window & typeof globalThis).ResizeObserver,observer=Observer?new Observer(update):undefined;
        observer?.observe(element);Array.from(element.children).forEach(child=>observer?.observe(child));
        element.addEventListener('scroll',update);element.addEventListener('focusin',reveal);view.addEventListener('resize',update);update();
        return()=>{observer?.disconnect();element.removeEventListener('scroll',update);element.removeEventListener('focusin',reveal);view.removeEventListener('resize',update);};
    },[children]);
    const scroll=(towards:'start'|'end')=>{const element=node.current;if(!element||!edges[towards])return;const view=element.ownerDocument.defaultView!;const sign=view.getComputedStyle(element).direction==='rtl'?-1:1;element.scrollBy({left:(towards==='end'?1:-1)*sign*element.clientWidth*.75,behavior:'auto'});};
    return <div {...root.attributes} className={cx('faye-ui-tabs-scrollable-list',root.className,containerClassName)}>
        <button {...button.attributes} type="button" className={cx('faye-ui-tabs-scroll-button',button.className)} aria-label={previousLabel} aria-controls={listId} aria-disabled={!edges.start} onClick={()=>scroll('start')}><Icon icon={ChevronLeft} mirrorInRtl/></button>
        <List {...props} id={listId} ref={node}>{children}</List>
        <button {...button.attributes} type="button" className={cx('faye-ui-tabs-scroll-button',button.className)} aria-label={nextLabel} aria-controls={listId} aria-disabled={!edges.end} onClick={()=>scroll('end')}><Icon icon={ChevronRight} mirrorInRtl/></button>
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
