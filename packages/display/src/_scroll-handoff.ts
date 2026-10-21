'use client';
import {useCallback,type Ref,type RefCallback} from 'react';

/** Route an exhausted wheel gesture to the nearest usable ancestor. Native
 * inner scrolling, horizontal/zoom gestures and explicit containment keep control. */
function handoff(event:WheelEvent,viewport:HTMLElement){
 if(event.defaultPrevented||event.ctrlKey||event.shiftKey||event.deltaX||!event.deltaY)return;
 const doc=viewport.ownerDocument,view=doc.defaultView;
 if(!view||!(event.target instanceof view.Element)||event.target.closest('input,select,[role=slider],[role=spinbutton]'))return;
 let element:Element|null=event.target,boundary=false;
 while(element){
  const style=view.getComputedStyle(element),page=element===doc.scrollingElement;
  const scrollable=/^(auto|scroll|overlay)$/.test(style.overflowY)||(page&&!/^(hidden|clip)$/.test(style.overflowY));
  if(scrollable){
   const range=element.scrollHeight-element.clientHeight;
   if(page){const body=doc.body&&view.getComputedStyle(doc.body);if(body&&(/^(hidden|clip)$/.test(body.overflowY)||body.position==='fixed'))return;}
   const available=event.deltaY>0?element.scrollTop<range-1:element.scrollTop>1;
   if(range>1&&available){
    if(boundary){const unit=event.deltaMode===1?(parseFloat(style.lineHeight)||parseFloat(style.fontSize)*1.2):event.deltaMode===2?element.clientHeight:1;element.scrollTop=Math.max(0,Math.min(range,element.scrollTop+event.deltaY*unit));event.preventDefault();}
    return;
   }
   if(style.overscrollBehaviorY==='contain'||style.overscrollBehaviorY==='none'){event.preventDefault();return;}
   boundary=true;
  }
  element=element.parentElement;
 }
}

/** Listener lifetime follows the actual rendered viewport, including render overrides. */
export function useScrollHandoffRef<T extends HTMLElement>(ref:Ref<T>|undefined,enabled:boolean):RefCallback<T>{
 return useCallback(node=>{
  if(!node){if(typeof ref==='function')ref(null);else if(ref)ref.current=null;return;}
  const wheel=(event:WheelEvent)=>handoff(event,node);
  if(enabled)node.addEventListener('wheel',wheel,{passive:false});
  const cleanup=typeof ref==='function'?ref(node):undefined;if(ref&&typeof ref!=='function')ref.current=node;
  return()=>{if(enabled)node.removeEventListener('wheel',wheel);if(typeof cleanup==='function')cleanup();else if(typeof ref==='function')ref(null);else if(ref)ref.current=null;};
 },[ref,enabled]);
}
