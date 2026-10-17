'use client';
import { Children, isValidElement, useRef, useState, type ReactElement, type HTMLAttributes } from 'react';
import { Presence, type PresenceProps } from './presence.js';
import { cx } from '@fayegram-ai/core/utils';
interface Entry { key: string; child: ReactElement; present: boolean }
export interface TransitionGroupProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
    children: ReactElement | readonly ReactElement[];
    mode?: 'stack' | 'overlap';
    effect?: PresenceProps['effect'];
    appear?: boolean;
    direction?: PresenceProps['direction'];
    enterDuration?: number;
    exitDuration?: number;
    onExitComplete?: (key: string) => void;
}
function entries(children: TransitionGroupProps['children']): Entry[] {
    const result: Entry[] = [], keys = new Set<string>();
    Children.forEach(children, child => {
        if (!isValidElement(child) || child.key == null) throw new Error('TransitionGroup children require explicit stable keys');
        const key=String(child.key);
        if(keys.has(key))throw new Error(`Duplicate transition key: ${key}`);
        keys.add(key);result.push({key,child,present:true});
    });
    return result;
}
/** Retains removed keys for their exit; re-entry cancels removal and preserves child state. */
export function TransitionGroup({ children, mode = 'stack', effect = mode === 'stack' ? 'collapse' : 'fade', appear = false, direction, enterDuration, exitDuration, onExitComplete, className, ...props }: TransitionGroupProps) {
    const [previous,setPrevious]=useState(children),[items,setItems]=useState(()=>entries(children));
    if(previous!==children){
        const next=entries(children), keys=new Set(next.map(item=>item.key));
        items.forEach((item,index)=>{if(!keys.has(item.key))next.splice(Math.min(index,next.length),0,{...item,present:false});});
        setPrevious(children);setItems(next);
    }
    const latest=useRef(items);latest.current=items;
    const initial=useRef(new Set(items.map(item=>item.key)));
    const remove=(key:string)=>{
        if(latest.current.some(item=>item.key===key&&item.present))return;
        initial.current.delete(key);
        setItems(current=>current.filter(item=>item.key!==key||item.present));onExitComplete?.(key);
    };
    return <div {...props} className={cx('faye-ui-transition-group',className)} data-mode={mode}>{items.map(item=><Presence key={item.key} present={item.present} effect={effect} appear={appear || !initial.current.has(item.key)} direction={direction} enterDuration={enterDuration} exitDuration={exitDuration} onExitComplete={()=>remove(item.key)}>{item.child}</Presence>)}</div>;
}
