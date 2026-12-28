import { fireEvent, render, screen, within, waitFor } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { FayeUIProvider } from '@fayegram-ai/faye-ui/provider/provider';
import { Dialog } from '@fayegram-ai/faye-ui/overlays/dialog';
import { Slider } from '@fayegram-ai/faye-ui/controls/slider';
import { useState } from 'react';
import { NavigationDrawer } from '@fayegram-ai/faye-ui/patterns/navigation-drawer';
import { Checkbox } from '@fayegram-ai/faye-ui/controls/checkbox';

it('default dismiss artwork preserves render labels, explicit text, refs and canceled actions', () => {
    const ref=vi.fn(),clicked=vi.fn();
    render(<FayeUIProvider applyToDocument={false}><Dialog.Root><Dialog.Close ref={ref} render={<button aria-label="Dismiss the map"/>} onClick={event => {event.preventDefault();clicked();}}/><Dialog.Close>Return to the route</Dialog.Close></Dialog.Root></FayeUIProvider>);
    const icon=screen.getByRole('button',{name:'Dismiss the map'}),text=screen.getByRole('button',{name:'Return to the route'});
    expect(icon.querySelector('svg[data-icon=x]')).not.toBeNull(); expect(text.querySelector('svg')).toBeNull();
    expect(ref).toHaveBeenCalledWith(icon); fireEvent.click(icon); expect(clicked).toHaveBeenCalledOnce();
});

it('configured dismiss labels and instance text take precedence over icon defaults', () => {
    render(<FayeUIProvider applyToDocument={false} settings={[{component:'dialog',parts:{close:{'aria-label':'Return to saved places'}}}]}><Dialog.Root><Dialog.Close>Go back</Dialog.Close></Dialog.Root></FayeUIProvider>);
    const button=screen.getByRole('button',{name:'Return to saved places'}); expect(button).toHaveTextContent('Go back'); expect(button.querySelector('svg')).toBeNull();
});

it('restricted disabled sliders preserve their native form exclusion and cannot change by keyboard', () => {
    const change=vi.fn(); render(<FayeUIProvider applyToDocument={false}><form aria-label="Walk preferences"><Slider.DiscreteRoot disabled name="duration" allowedValues={[5,15,60]} defaultValue={15} onValueChange={change}><Slider.Control><Slider.Track><Slider.Thumb aria-label="Walking duration"/></Slider.Track></Slider.Control></Slider.DiscreteRoot></form></FayeUIProvider>);
    const input=screen.getByRole('slider',{name:'Walking duration'}); fireEvent.keyDown(input,{key:'ArrowRight'}); expect(change).not.toHaveBeenCalled(); expect(new FormData(screen.getByRole('form') as HTMLFormElement).get('duration')).toBeNull();
});

it('slider display scaling retains explicit accessible text and a custom empty value renderer', () => {
    render(<FayeUIProvider applyToDocument={false}><Slider.Root defaultValue={5} scale={value => 2**value}><Slider.Value data-testid="empty-value">{() => null}</Slider.Value><Slider.Control><Slider.Track><Slider.Thumb aria-label="Storage choice" aria-valuetext="Comfortable offline storage"/></Slider.Track></Slider.Control></Slider.Root></FayeUIProvider>);
    expect(screen.getByRole('slider',{name:'Storage choice'})).toHaveAttribute('aria-valuetext','Comfortable offline storage'); expect(screen.getByTestId('empty-value')).toBeEmptyDOMElement();
});

it('a configurable navigation trigger ref retains focus return when desktop navigation closes', () => {
    const ref=vi.fn();
    function Example(){const [open,setOpen]=useState(true);return <NavigationDrawer open={open} onOpenChange={setOpen} title="Saved places" navigation={<a href="#saved">Saved</a>} toggleLabel="Places navigation" closeLabel="Close places" desktopTriggerProps={{ref}}>A place to explore</NavigationDrawer>;}
    render(<FayeUIProvider applyToDocument={false}><Example/></FayeUIProvider>);
    const toggle=within(document.querySelector('.faye-ui-navigation-drawer-desktop-toggle')! as HTMLElement).getByRole('button',{name:'Places navigation'}); expect(ref).toHaveBeenCalledWith(toggle);
    fireEvent.click(screen.getByRole('button',{name:'Close places'})); expect(toggle).toHaveFocus(); expect(toggle).toHaveAttribute('aria-expanded','false');
});

it('responsive navigation opens in the provider document using its viewport and returns focus there', async () => {
    const frame=document.createElement('iframe');document.body.append(frame);
    const doc=frame.contentDocument!,owner=frame.contentWindow!;
    const remove=vi.fn();
    // The frame has a separate window from the jsdom test environment.
    // Verify that lock and restoration target its viewport, including its offset.
    const scroll = vi.fn();
    Object.defineProperty(owner, 'scrollTo', { value: scroll });
    Object.defineProperty(owner, 'scrollY', { value: 48 });
    Object.defineProperty(owner,'matchMedia',{value:vi.fn(query => ({matches:true,media:query,addEventListener:vi.fn(),removeEventListener:remove}))});
    function Example(){const [open,setOpen]=useState(false);return <NavigationDrawer open={open} onOpenChange={setOpen} title="Embedded places" navigation={<a href="#places">Your places</a>} toggleLabel="Embedded navigation" closeLabel="Close embedded navigation">Places in this document</NavigationDrawer>;}
    const view=render(<FayeUIProvider ownerDocument={doc}><Example/></FayeUIProvider>,{container:doc.body});
    try {
        const trigger=within(doc.querySelector('.faye-ui-navigation-drawer-mobile-toggle')! as HTMLElement).getByRole('button',{name:'Embedded navigation'});fireEvent.click(trigger);
        const dialog=within(doc.body).getByRole('dialog',{name:'Embedded places'});expect(dialog.ownerDocument).toBe(doc);
        expect(scroll).toHaveBeenCalledWith(expect.objectContaining({ top: 0 }));
        fireEvent.click(within(dialog).getByRole('button',{name:'Close embedded navigation'}));expect(trigger).toHaveAttribute('aria-expanded','false');await waitFor(() => expect(trigger).toHaveFocus());
        expect(scroll).toHaveBeenLastCalledWith(expect.objectContaining({ top: 48 }));
    } finally {view.unmount();frame.remove();}
    expect(remove).toHaveBeenCalled();
});

it('adding and removing visual variants retains uncontrolled selection and slider values', () => {
    function Controls({tone}:{tone?:'danger'}){const variants=tone ? {tone} : undefined;return <FayeUIProvider applyToDocument={false}><Checkbox.Root aria-label="Remember route" defaultChecked={false} variants={variants}><Checkbox.Indicator/></Checkbox.Root><Slider.Root defaultValue={40} variants={variants}><Slider.Control><Slider.Track><Slider.Thumb aria-label="Route volume"/></Slider.Track></Slider.Control></Slider.Root></FayeUIProvider>;}
    const view=render(<Controls/>);fireEvent.click(screen.getByRole('checkbox',{name:'Remember route'}));fireEvent.keyDown(screen.getByRole('slider',{name:'Route volume'}),{key:'ArrowRight'});
    expect(screen.getByRole('checkbox')).toHaveAttribute('aria-checked','true');expect(screen.getByRole('slider')).toHaveAttribute('aria-valuenow','41');
    view.rerender(<Controls tone="danger"/>);expect(screen.getByRole('checkbox')).toHaveAttribute('aria-checked','true');expect(screen.getByRole('slider')).toHaveAttribute('aria-valuenow','41');
    view.rerender(<Controls/>);expect(screen.getByRole('checkbox')).toHaveAttribute('aria-checked','true');expect(screen.getByRole('slider')).toHaveAttribute('aria-valuenow','41');
});

it('shared restricted slider handlers receive actual allowed values once and respect instance cancellation', () => {
    const change=vi.fn(),commit=vi.fn();
    const settings=[{component:'slider',parts:{root:{onValueChange:change,onValueCommitted:commit}}}];
    const element=(cancel=false) => <FayeUIProvider applyToDocument={false} settings={settings}><Slider.DiscreteRoot allowedValues={[5,15,60]} defaultValue={5} onValueChange={(_value,details) => {if(cancel)details.cancel();}}><Slider.Control><Slider.Track><Slider.Thumb aria-label="Restricted duration"/></Slider.Track></Slider.Control></Slider.DiscreteRoot></FayeUIProvider>;
    const view=render(element());fireEvent.keyDown(screen.getByRole('slider'),{key:'ArrowRight'});expect(change).toHaveBeenCalledOnce();expect(change.mock.calls[0]?.[0]).toBe(15);expect(commit).toHaveBeenCalledOnce();expect(commit.mock.calls[0]?.[0]).toBe(15);
    view.rerender(element(true));fireEvent.keyDown(screen.getByRole('slider'),{key:'ArrowRight'});expect(change).toHaveBeenCalledOnce();expect(commit).toHaveBeenCalledOnce();expect(screen.getByRole('slider')).toHaveAttribute('aria-valuenow','15');
});
