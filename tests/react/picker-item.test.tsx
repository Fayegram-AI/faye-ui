import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { Combobox } from '@fayegram-ai/faye-ui/controls/combobox';
import { createRef } from 'react';

it.each(['unmount','blur','cancel','next-pointer'])('pending picker touch releases its document listener on %s',async end=>{
    const view=render(<Combobox.Root items={['Apple']} open multiple><Combobox.Input aria-label="Fruit"/><Combobox.Portal><Combobox.Positioner><Combobox.Popup><Combobox.List>{item=><Combobox.Item value={item} key={item}>{item}</Combobox.Item>}</Combobox.List></Combobox.Popup></Combobox.Positioner></Combobox.Portal></Combobox.Root>);
    const item=await screen.findByRole('option',{name:'Apple'});
    const add=vi.spyOn(document,'addEventListener'),remove=vi.spyOn(document,'removeEventListener');
    try {
        fireEvent.pointerDown(item,{pointerType:'touch',pointerId:1,isPrimary:true});
        const registration=add.mock.calls.find(([type,,capture])=>type==='pointerdown'&&capture===true);
        expect(registration).toBeDefined();
        if(end==='unmount')view.unmount();
        else if(end==='blur')fireEvent(window,new Event('blur'));
        else if(end==='cancel')fireEvent.pointerCancel(item,{pointerType:'touch',pointerId:1,isPrimary:true});
        else fireEvent.pointerDown(document.body,{pointerType:'mouse',pointerId:2,isPrimary:true});
        expect(remove).toHaveBeenCalledWith('pointerdown',registration![1],true);
    }finally{view.unmount();add.mockRestore();remove.mockRestore();}
});

it('picker touch adaptation preserves caller cancellation, custom rendering and item refs',async()=>{
    const ref=createRef<HTMLDivElement>(),change=vi.fn(),pointer=vi.fn(),mouse=vi.fn(),click=vi.fn();
    const fixture=(cancel:boolean)=><Combobox.Root items={['Apple']} open multiple onValueChange={change}><Combobox.Input aria-label="Fruit"/><Combobox.Portal><Combobox.Positioner><Combobox.Popup><Combobox.List>{item=><Combobox.Item value={item} key={item} ref={ref} onPointerDownCapture={pointer} onMouseUp={mouse} onClick={event=>{click();if(cancel)event.preventBaseUIHandler();}} render={(props,state)=><div {...props} data-selected-state={String(state.selected)}/>}>{item}</Combobox.Item>}</Combobox.List></Combobox.Popup></Combobox.Positioner></Combobox.Portal></Combobox.Root>;
    const view=render(fixture(true)),item=await screen.findByRole('option',{name:'Apple'});
    const tap=()=>{
        fireEvent.pointerDown(item,{pointerType:'touch',pointerId:1,isPrimary:true});
        fireEvent.pointerUp(item,{pointerType:'touch',pointerId:1,isPrimary:true});
        fireEvent.mouseUp(item,{button:0});fireEvent.click(item,{button:0,detail:1});
    };
    expect(ref.current).toBe(item);tap();expect(change).not.toHaveBeenCalled();
    view.rerender(fixture(false));tap();expect(change).toHaveBeenCalledTimes(1);
    for(const handler of [pointer,mouse,click])expect(handler).toHaveBeenCalledTimes(2);
    expect(item).toHaveAttribute('data-selected-state','true');
    view.unmount();expect(ref.current).toBeNull();
});
