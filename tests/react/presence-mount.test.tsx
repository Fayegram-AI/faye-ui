import { createRef } from 'react';
import { render } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { Presence } from '@fayegram-ai/faye-ui/motion/presence';

it('Presence refs follow hidden DOM mounts and removals when keepMounted changes', () => {
    const ref = createRef<HTMLDivElement>();
    const fixture = (keepMounted: boolean) => <Presence ref={ref} present={false} keepMounted={keepMounted}><button>Retained action</button></Presence>;
    const view = render(fixture(false));
    expect(ref.current).toBeNull();
    view.rerender(fixture(true));
    const node = view.container.querySelector('.faye-ui-presence');
    expect(ref.current).toBe(node);
    expect(node).toHaveAttribute('hidden');
    expect(node).toHaveAttribute('inert');
    view.rerender(fixture(false));
    expect(ref.current).toBeNull();
    expect(node).not.toBeInTheDocument();
});

it('Presence does not detach a mounted ref when only its retention policy changes', () => {
    const attach = vi.fn();
    const fixture = (keepMounted: boolean) => <Presence ref={attach} present keepMounted={keepMounted}>Visible content</Presence>;
    const view = render(fixture(false));
    const node = view.container.firstChild;
    expect(attach).toHaveBeenCalledExactlyOnceWith(node);
    view.rerender(fixture(true));
    expect(attach).toHaveBeenCalledTimes(1);
    view.unmount();
    expect(attach).toHaveBeenLastCalledWith(null);
});
