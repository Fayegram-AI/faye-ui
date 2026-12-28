import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { expect, it, vi } from 'vitest';
import { FayeUIProvider } from '@fayegram-ai/faye-ui/provider/provider';
import { Alert } from '@fayegram-ai/faye-ui/feedback/alert';
import { Toast } from '@fayegram-ai/faye-ui/feedback/toast';
import { Toaster, type ToasterProps } from '@fayegram-ai/faye-ui/patterns/toaster';

function Publish({type}: {type:string}) {
    const manager=Toast.useToastManager();
    return <button onClick={()=>manager.add({title:'Example message',type,timeout:0})}>Publish</button>;
}
function Example({type='success',...props}:ToasterProps & {type?:string}) {
    return <FayeUIProvider applyToDocument={false}><Toast.Provider><Publish type={type}/><Toaster {...props}/></Toast.Provider></FayeUIProvider>;
}

it('notifications inherit semantic artwork, including error aliases and loading feedback',async()=>{
    for(const [type,icon] of [['success','circle-check'],['warning','triangle-alert'],['error','circle-alert'],['info','info'],['neutral','info'],['loading',null]]) {
        const view=render(<Example type={type!}/>);fireEvent.click(screen.getByRole('button',{name:'Publish'}));
        await waitFor(()=>expect(document.querySelector('.faye-ui-toast-title')).toHaveTextContent('Example message'));
        const leading=document.querySelector('.faye-ui-toast-icon')!;
        expect(leading).toHaveAttribute('aria-hidden','true');
        if(icon) expect(leading.querySelector('svg')).toHaveAttribute('data-icon',icon);
        else expect(leading.querySelector('.faye-ui-spinner')).not.toBeNull();
        expect(document.querySelector('.faye-ui-toast-message')).not.toBeNull();
        expect(document.querySelector('.faye-ui-toast-description')).toBeNull();
        view.unmount();
    }
});

it('notification icons and dismissal remain configurable without empty controls',async()=>{
    const view=render(<Example icon={null} dismissible={false}/>);fireEvent.click(screen.getByRole('button',{name:'Publish'}));
    await waitFor(()=>expect(document.querySelector('.faye-ui-toast-title')).not.toBeNull());
    expect(document.querySelector('.faye-ui-toast-icon')).toBeNull();expect(document.querySelector('.faye-ui-toast-actions')).toBeNull();
    view.unmount();
    const renderer=vi.fn(tone=><span data-custom-icon>{tone}</span>);
    render(<Example type="warning" icon={renderer}/>);fireEvent.click(screen.getByRole('button',{name:'Publish'}));
    await waitFor(()=>expect(document.querySelector('[data-custom-icon]')).toHaveTextContent('warning'));
    expect(screen.getByRole('button',{name:'Dismiss notification'})).toBeInTheDocument();
});

it('alerts supply default decorative icons, allow opt-out and retain working trailing actions',()=>{
    const html=renderToString(<Alert tone="warning">Working offline</Alert>);
    expect(html).toContain('data-icon="triangle-alert"');expect(html).toContain('aria-hidden="true"');
    expect(renderToString(<Alert icon={null}>Text only</Alert>)).not.toContain('<svg');
    expect(renderToString(<Alert action={false}>No action</Alert>)).not.toContain('faye-ui-alert-actions');
    const retry=vi.fn();render(<Alert tone="danger" title="Save failed" action={<button onClick={retry}>Retry</button>}>Your draft is safe.</Alert>);
    fireEvent.click(screen.getByRole('button',{name:'Retry'}));expect(retry).toHaveBeenCalledOnce();
    expect(document.querySelector('.faye-ui-alert-actions')).toContainElement(screen.getByRole('button',{name:'Retry'}));
});
