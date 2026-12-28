import { useState } from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { Rating } from '@fayegram-ai/faye-ui/controls/rating';

it.each(['late', 'replaced'] as const)('uncontrolled rating follows its %s native form owner and respects canceled resets', async mode => {
    const change = vi.fn();
    const fixture = (generation: number) => <>
        <Rating form="rating-owner" name="score" label="Experience" defaultValue={2} onValueChange={change}/>
        {(mode === 'replaced' || generation > 0) && <form key={generation} id="rating-owner" aria-label="Rating form"/>}
    </>;
    const view = render(fixture(0));
    fireEvent.click(screen.getByRole('radio', { name: '4 of 5' }));
    view.rerender(fixture(1));
    const form = screen.getByRole('form') as HTMLFormElement;
    expect(new FormData(form).get('score')).toBe('4');
    const cancel = (event: Event) => event.preventDefault();
    form.addEventListener('reset', cancel);
    await act(async () => { form.reset(); await new Promise(resolve => setTimeout(resolve, 0)); });
    expect(new FormData(form).get('score')).toBe('4');
    form.removeEventListener('reset', cancel);
    await act(async () => { form.reset(); await new Promise(resolve => setTimeout(resolve, 0)); });
    expect(screen.getByRole('radio', { name: '2 of 5' })).toBeChecked();
    expect(new FormData(form).get('score')).toBe('2');
    expect(screen.getByRole('radio', { name: '2 of 5' }).parentElement).toHaveAttribute('data-selected', 'true');
    expect(change).toHaveBeenLastCalledWith(2);
});

it.each([false, true])('keeps controlled rating form state aligned when the application updates on reset: %s', async update => {
    const change = vi.fn();
    function Fixture() {
        const [value, setValue] = useState(2);
        return <form aria-label="Controlled rating form" onReset={() => { if (update) setValue(3); }}>
            <Rating name="score" label="Controlled experience" value={value} onValueChange={change}/>
            <button type="button" onClick={() => setValue(4)}>Set application value</button>
        </form>;
    }
    render(<Fixture/>);
    fireEvent.click(screen.getByRole('button', {name:'Set application value'}));
    const form = screen.getByRole('form') as HTMLFormElement;
    await act(async () => { form.reset(); await new Promise(resolve => setTimeout(resolve, 0)); });
    const expected = update ? 3 : 4;
    expect(screen.getByRole('radio', {name:`${expected} of 5`})).toBeChecked();
    expect(new FormData(form).get('score')).toBe(String(expected));
    expect(change).not.toHaveBeenCalled();
});

it('finishes an uncontrolled reset when its owner rerenders during onReset', async () => {
    function Fixture() {
        const [updates, setUpdates] = useState(0);
        return <form aria-label="Rerendering form" data-updates={updates} onReset={() => setUpdates(n => n + 1)}>
            <Rating name="score" label="Rerendering rating" defaultValue={2} onValueChange={() => setUpdates(n => n + 1)}/>
        </form>;
    }
    render(<Fixture/>);
    fireEvent.click(screen.getByRole('radio', {name:'4 of 5'}));
    const form = screen.getByRole('form') as HTMLFormElement;
    await act(async () => { form.reset(); });
    await act(async () => { await new Promise(resolve => setTimeout(resolve, 0)); });
    expect(screen.getByRole('radio', {name:'2 of 5'})).toBeChecked();
    expect(screen.getByRole('radio', {name:'2 of 5'}).parentElement).toHaveAttribute('data-selected','true');
});
