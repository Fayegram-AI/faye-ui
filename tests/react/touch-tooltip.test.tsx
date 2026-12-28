import { act, fireEvent, render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { FayeUIProvider } from '@fayegram-ai/faye-ui/provider/provider';
import { TouchTooltip } from '@fayegram-ai/faye-ui/overlays/tooltip';

const pointer = (id = 7, x = 20) => ({ pointerId: id, pointerType: 'touch', isPrimary: id === 7, clientX: x, clientY: 20 });

it.each(['pointerMove', 'pointerCancel', 'pointerOut'] as const)('a secondary %s cannot cancel the owning touch hold', async type => {
    vi.useFakeTimers();
    const change = vi.fn(), forwarded = vi.fn();
    const view = render(<FayeUIProvider applyToDocument={false}><TouchTooltip open={false} onOpenChange={change} longPressDelay={180} content="Save for another day" triggerProps={{ onPointerMove: forwarded, onPointerCancel: forwarded, onPointerLeave: forwarded }}><button>Save plan</button></TouchTooltip></FayeUIProvider>);
    try {
        const trigger = screen.getByRole('button', { name: 'Save plan' });
        fireEvent.pointerDown(trigger, pointer()); fireEvent[type](trigger, pointer(8, 200));
        await act(async () => { await vi.advanceTimersByTimeAsync(200); });
        expect(change).toHaveBeenCalledExactlyOnceWith(true); expect(forwarded).toHaveBeenCalledOnce();
    } finally { view.unmount(); vi.useRealTimers(); }
});

it('committed external closing cancels release work before a later controlled opening', async () => {
    vi.useFakeTimers(); const change = vi.fn();
    const example = (open: boolean) => <FayeUIProvider applyToDocument={false}><TouchTooltip open={open} onOpenChange={change} longPressDelay={180} touchCloseDelay={700} content="Save for another day"><button>Save plan</button></TouchTooltip></FayeUIProvider>;
    const view = render(example(false));
    try {
        const trigger = screen.getByRole('button', { name: 'Save plan' }); fireEvent.pointerDown(trigger, pointer());
        await act(async () => { await vi.advanceTimersByTimeAsync(200); });
        expect(change).toHaveBeenCalledExactlyOnceWith(true);
        view.rerender(example(true)); fireEvent.pointerUp(trigger, pointer());
        view.rerender(example(false)); view.rerender(example(true));
        await act(async () => { await vi.advanceTimersByTimeAsync(850); });
        expect(change).toHaveBeenCalledExactlyOnceWith(true);
    } finally { view.unmount(); vi.useRealTimers(); }
});

it('owner cancellation, live disabling and unmounting discard pending hold work', async () => {
    vi.useFakeTimers(); const change = vi.fn();
    const example = (disabled = false) => <FayeUIProvider applyToDocument={false}><TouchTooltip disabled={disabled} onOpenChange={change} longPressDelay={180} content="Save for another day"><button>Save plan</button></TouchTooltip></FayeUIProvider>;
    const view = render(example());
    try {
        const trigger = screen.getByRole('button', { name: 'Save plan' });
        fireEvent.pointerDown(trigger, pointer()); fireEvent.pointerCancel(trigger, pointer());
        await act(async () => { await vi.advanceTimersByTimeAsync(200); }); expect(change).not.toHaveBeenCalled();
        fireEvent.pointerDown(trigger, pointer()); view.rerender(example(true));
        await act(async () => { await vi.advanceTimersByTimeAsync(200); }); expect(change).not.toHaveBeenCalled();
        view.rerender(example()); fireEvent.pointerDown(trigger, pointer()); view.unmount();
        await act(async () => { await vi.advanceTimersByTimeAsync(200); }); expect(change).not.toHaveBeenCalled();
    } finally { view.unmount(); vi.useRealTimers(); }
});

it('touch release suppression preserves later zero-detail and fresh pointer activation', async () => {
    vi.useFakeTimers(); const save = vi.fn();
    const view = render(<FayeUIProvider applyToDocument={false}><TouchTooltip longPressDelay={180} content="Save for another day"><button onClick={save}>Save plan</button></TouchTooltip></FayeUIProvider>);
    try {
        const trigger = screen.getByRole('button', { name: 'Save plan' });
        fireEvent.pointerDown(trigger, pointer()); await act(async () => { await vi.advanceTimersByTimeAsync(200); }); fireEvent.pointerUp(trigger, pointer());
        fireEvent.click(trigger, { detail: 0 }); expect(save).toHaveBeenCalledOnce();
        fireEvent.click(trigger, { detail: 1 }); expect(save).toHaveBeenCalledOnce();
        fireEvent.pointerDown(trigger, pointer()); await act(async () => { await vi.advanceTimersByTimeAsync(200); }); fireEvent.pointerUp(trigger, pointer());
        fireEvent.pointerDown(trigger, { pointerId: 1, pointerType: 'mouse', isPrimary: true });
        fireEvent.click(trigger, { detail: 1 }); expect(save).toHaveBeenCalledTimes(2);
    } finally { view.unmount(); vi.useRealTimers(); }
});
