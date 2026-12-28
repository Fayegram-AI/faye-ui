'use client';
import { useConfiguredProps } from '@fayegram-ai/provider/context';
import { Children, Component, createRef, isValidElement, useRef, useState, type ReactElement, type HTMLAttributes } from 'react';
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
    /** Animate keyed position changes in stack mode, preserving child state and focus. */
    layout?: boolean;
}
/** Snapshot before React moves keyed DOM nodes, including an interrupted transition's visual position. */
class LayoutItem extends Component<{ children: ReactElement; enabled: boolean }> {
    private node = createRef<HTMLDivElement>();
    getSnapshotBeforeUpdate() { return this.props.enabled ? this.node.current?.parentElement?.getBoundingClientRect() ?? null : null; }
    componentDidUpdate(_props: Readonly<{ children: ReactElement; enabled: boolean }>, _state: unknown, previous: DOMRect | null) {
        // Move the clipping frame with its content; translating inside it clips reordered cards.
        const node = this.node.current?.parentElement;
        if (!node) return;
        if (!this.props.enabled) {
            if (node.style.translate) {
                node.style.transition = 'none';
                node.style.removeProperty('translate');
                // Cancel in-flight layout movement before restoring CSS timing.
                void node.offsetWidth;
                node.style.removeProperty('transition');
            }
            return;
        }
        if (!previous) return;
        node.style.transition = 'none';
        node.style.translate = 'none';
        const next = node.getBoundingClientRect(), x = previous.left - next.left, y = previous.top - next.top;
        if (Math.abs(x) > .5 || Math.abs(y) > .5) {
            node.style.translate = `${x}px ${y}px`;
            // Commit the starting position before restoring the token-driven transition.
            void node.offsetWidth;
        }
        node.style.removeProperty('transition');
        node.style.translate = '0px 0px';
    }
    render() { return <div ref={this.node} className="faye-ui-transition-group-item">{this.props.children}</div>; }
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
export function TransitionGroup(input: TransitionGroupProps) {
    const { children, mode = 'stack', effect = mode === 'stack' ? 'collapse' : 'fade', appear = false, direction, enterDuration, exitDuration, onExitComplete, layout = false, className, ...props } = useConfiguredProps('transition-group', 'root', input);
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
    // Visual settings must not change the child's parent and reset keyed state.
    return <div {...props} className={cx('faye-ui-transition-group',className)} data-mode={mode}>{items.map(item=><Presence key={item.key} present={item.present} effect={effect} appear={appear || !initial.current.has(item.key)} direction={direction} enterDuration={enterDuration} exitDuration={exitDuration} onExitComplete={()=>remove(item.key)}><LayoutItem enabled={layout && mode === 'stack'}>{item.child}</LayoutItem></Presence>)}</div>;
}
