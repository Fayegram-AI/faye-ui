import {render,screen,waitFor} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {expect,it,vi} from 'vitest';
import {Rating} from '@fayegram-ai/faye-ui/controls/rating';

it('inherits native fieldset disablement without sending rating hover previews',async()=>{
    const preview=vi.fn(),user=userEvent.setup();
    const {container}=render(<fieldset disabled><Rating label="Unavailable experience" defaultValue={2} onPreviewChange={preview}/></fieldset>);
    const target=screen.getByRole('radio',{name:'4 of 5'});
    expect(target.matches(':disabled')).toBe(true);
    await user.hover(target.parentElement!);
    expect(preview).not.toHaveBeenCalled();
    expect(container.querySelector('[data-preview]')).toBeNull();
});
it('clears an existing preview when an ancestor fieldset becomes disabled and stays idle on re-enable',async()=>{
    const preview=vi.fn(),user=userEvent.setup();
    const {container}=render(<fieldset data-testid="owner"><Rating label="Experience" defaultValue={2} onPreviewChange={preview}/></fieldset>);
    await user.hover(screen.getByRole('radio',{name:'4 of 5'}).parentElement!);
    expect(preview).toHaveBeenLastCalledWith(4);
    (screen.getByTestId('owner') as HTMLFieldSetElement).disabled=true;
    await waitFor(()=>expect(preview).toHaveBeenLastCalledWith(null));
    expect(container.querySelector('[data-preview]')).toBeNull();
    (screen.getByTestId('owner') as HTMLFieldSetElement).disabled=false;
    await waitFor(()=>expect(screen.getByRole('radio',{name:'4 of 5'}).matches(':disabled')).toBe(false));
    expect(container.querySelector('[data-preview]')).toBeNull();
});
it('preserves the native first-legend exception inside a disabled fieldset',async()=>{
    const preview=vi.fn(),user=userEvent.setup();
    render(<fieldset disabled><legend><Rating label="Available legend rating" defaultValue={2} onPreviewChange={preview}/></legend></fieldset>);
    const target=screen.getByRole('radio',{name:'4 of 5'});
    expect(target.matches(':disabled')).toBe(false);
    await user.hover(target.parentElement!);
    expect(preview).toHaveBeenLastCalledWith(4);
});
