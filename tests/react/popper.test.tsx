import {StrictMode,useMemo,useRef,useState} from 'react';
import {render,screen,waitFor} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {expect,it,vi} from 'vitest';
import {Popper} from '@fayegram-ai/faye-ui/overlays/popper';
import {Popover} from '@fayegram-ai/faye-ui/overlays/popover';
import {Portal} from '@fayegram-ai/faye-ui/overlays/portal';
import {FayeUIProvider} from '@fayegram-ai/faye-ui/provider/provider';

it('positions controlled content without adding focus, dialog or dismissal behavior',async()=>{
    const user=userEvent.setup();
    function Example(){const [anchor,setAnchor]=useState<HTMLButtonElement|null>(null);return <><button ref={setAnchor}>Anchor</button><button>Outside</button><Popper open anchor={anchor}><button>Inside</button></Popper></>;}
    const {container}=render(<StrictMode><Example/></StrictMode>);
    const inside=await screen.findByRole('button',{name:'Inside'});
    expect(document.activeElement).toBe(document.body);
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(container.contains(inside)).toBe(false);
    await user.click(screen.getByRole('button',{name:'Outside'}));
    await user.keyboard('{Escape}');
    expect(inside).toBeInTheDocument();
    expect(screen.getByRole('button',{name:'Outside'})).toHaveFocus();
});

it('preserves inline and explicit portal destinations with caller-owned semantics',async()=>{
    const anchor=document.createElement('button'),target=document.createElement('section');document.body.append(anchor,target);
    try{
        const {container,rerender}=render(<Popper open anchor={anchor} portalled={false} role="status">Inline content</Popper>);
        expect(container.contains(await screen.findByRole('status'))).toBe(true);
        rerender(<Popper open anchor={anchor} container={target} role="status">Destination content</Popper>);
        await waitFor(()=>expect(target.textContent).toContain('Destination content'));
        expect(screen.getByRole('status')).toHaveTextContent('Destination content');
    }finally{anchor.remove();target.remove();}
});

it('standalone and anchored portals wait for a host and resolve ancestor refs before rendering there', async () => {
    const anchor = document.createElement('button'), fallback = document.createElement('section');
    document.body.append(anchor, fallback);
    function Example({ mode }: { mode: 'wait' | 'local' | 'inherit' }) {
        const host = useRef<HTMLDivElement>(null);
        const container = mode === 'wait' ? null : mode === 'local' ? host : undefined;
        return <FayeUIProvider portalContainer={fallback} direction="rtl">
            <div ref={host} data-testid="local-host">
                <Portal container={container}><span>Standalone</span></Portal>
                <Popper open anchor={anchor} container={container}>Anchored</Popper>
            </div>
        </FayeUIProvider>;
    }
    try {
        const { rerender } = render(<Example mode="wait"/>);
        expect(fallback).toBeEmptyDOMElement();
        expect(screen.queryByText('Standalone')).toBeNull();
        expect(screen.queryByText('Anchored')).toBeNull();
        for (const mode of ['local', 'inherit'] as const) {
            rerender(<Example mode={mode}/>);
            const root = mode === 'local' ? screen.getByTestId('local-host') : fallback;
            for (const text of ['Standalone', 'Anchored']) {
                await waitFor(() => expect(root).toContainElement(screen.getByText(text)));
                expect(screen.getByText(text).closest('[dir]')).toHaveAttribute('dir', 'rtl');
            }
        }
        rerender(<Example mode="wait"/>);
        expect(fallback).toBeEmptyDOMElement();
    } finally {
        anchor.remove();
        fallback.remove();
    }
});

it('reports a failing virtual anchor once with an inline callback and recovers on a new anchor',async()=>{
    const report=vi.fn();
    function Example({bad}:{bad:boolean}){
        const [count,setCount]=useState(0),anchor=useMemo(()=>({getBoundingClientRect(){if(bad)throw Error('Measurement failed');return new DOMRect(10,10,20,20);}}),[bad]);
        return <><output data-testid="errors">{count}</output><Popper open anchor={anchor} onPositionError={error=>{report(error);setCount(value=>value+1);}}><span>Measured content</span></Popper></>;
    }
    const {rerender}=render(<StrictMode><Example bad/></StrictMode>);
    await waitFor(()=>expect(screen.getByTestId('errors')).toHaveTextContent('1'));
    expect(report).toHaveBeenCalledTimes(1);
    rerender(<StrictMode><Example bad={false}/></StrictMode>);
    await waitFor(()=>expect(screen.getByText('Measured content').closest('.faye-ui-popper-positioner')).not.toHaveStyle({visibility:'hidden'}));
    expect(report).toHaveBeenCalledTimes(1);
});

it('does not block Escape or outside dismissal of its containing popover',async()=>{
    const user=userEvent.setup();
    function Example(){const [anchor,setAnchor]=useState<HTMLButtonElement|null>(null);return <><button>Outside parent</button><Popover.Root><Popover.Trigger>Open parent</Popover.Trigger><Popover.Portal><Popover.Positioner><Popover.Popup><Popover.Title>Parent popup</Popover.Title><button ref={setAnchor}>Parent action</button><Popper open anchor={anchor}><button>Nested positioned action</button></Popper></Popover.Popup></Popover.Positioner></Popover.Portal></Popover.Root></>;}
    render(<Example/>);
    await user.click(screen.getByRole('button',{name:'Open parent'}));
    await screen.findByRole('button',{name:'Nested positioned action'});
    await user.click(screen.getByRole('button',{name:'Nested positioned action'}));
    expect(screen.getByRole('dialog',{name:'Parent popup'})).toBeInTheDocument();
    await user.keyboard('{Escape}');
    await waitFor(()=>expect(screen.queryByRole('dialog',{name:'Parent popup'})).toBeNull());
    await user.click(screen.getByRole('button',{name:'Open parent'}));
    await screen.findByRole('button',{name:'Nested positioned action'});
    await user.click(screen.getByRole('button',{name:'Parent action'}));
    await user.keyboard('{Escape}');
    await waitFor(()=>expect(screen.queryByRole('dialog',{name:'Parent popup'})).toBeNull());
    await user.click(screen.getByRole('button',{name:'Open parent'}));
    await screen.findByRole('button',{name:'Nested positioned action'});
    await user.click(screen.getByRole('button',{name:'Outside parent'}));
    await waitFor(()=>expect(screen.queryByRole('dialog',{name:'Parent popup'})).toBeNull());
});

it('recovers a stable virtual anchor after closing and reopening',async()=>{
    let bad=true;
    const report=vi.fn(),anchor={getBoundingClientRect(){if(bad)throw Error('Temporary measurement failure');return new DOMRect(10,10,20,20);}};
    const {rerender}=render(<StrictMode><Popper open anchor={anchor} onPositionError={report}>Stable anchor content</Popper></StrictMode>);
    await waitFor(()=>expect(report).toHaveBeenCalledTimes(1));
    rerender(<StrictMode><Popper open={false} anchor={anchor} onPositionError={report}>Stable anchor content</Popper></StrictMode>);
    bad=false;
    rerender(<StrictMode><Popper open anchor={anchor} onPositionError={report}>Stable anchor content</Popper></StrictMode>);
    await waitFor(()=>expect(screen.getByText('Stable anchor content').closest('.faye-ui-popper-positioner')).not.toHaveStyle({visibility:'hidden'}));
    expect(report).toHaveBeenCalledTimes(1);
});

it('reports a fresh failure when the same invalid anchor is reopened',async()=>{
    const report=vi.fn(),anchor={getBoundingClientRect(){throw Error('Still unavailable');}};
    const {rerender}=render(<StrictMode><Popper open anchor={anchor} onPositionError={report}>Unavailable content</Popper></StrictMode>);
    await waitFor(()=>expect(report).toHaveBeenCalledTimes(1));
    rerender(<StrictMode><Popper open={false} anchor={anchor} onPositionError={report}>Unavailable content</Popper></StrictMode>);
    rerender(<StrictMode><Popper open anchor={anchor} onPositionError={report}>Unavailable content</Popper></StrictMode>);
    await waitFor(()=>expect(report).toHaveBeenCalledTimes(2));
});
