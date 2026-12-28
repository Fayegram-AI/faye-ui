import {render,screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {expect,it,vi} from 'vitest';
import {FayeUIProvider} from '@fayegram-ai/faye-ui/provider/provider';
import {TextField} from '@fayegram-ai/faye-ui/controls/text-field';
import {TextareaField} from '@fayegram-ai/faye-ui/controls/textarea-field';

for(const kind of ['input','textarea'] as const)it(`composed ${kind} keeps configured required and description relationships without duplicating change callbacks`,async()=>{
    const defaults=vi.fn(),local=vi.fn(),user=userEvent.setup();
    const Component=kind==='input'?TextField:TextareaField;
    const{container}=render(<FayeUIProvider settings={[{component:kind,parts:{root:{required:true,'aria-describedby':'shared-help',onChange:defaults}}}]}><p id="shared-help">Shared instructions.</p><Component label="Details" description="Local instructions." defaultValue="" onChange={local}/></FayeUIProvider>);
    const control=screen.getByRole('textbox',{name:'Details'});
    expect(control).toBeRequired();
    expect(control).toHaveAccessibleDescription('Shared instructions. Local instructions.');
    expect(container.querySelector('label')?.textContent).toBe('Details *');
    await user.type(control,'A');
    expect(defaults).toHaveBeenCalledTimes(1);expect(local).toHaveBeenCalledTimes(1);
});

it('conditional adornments preserve plain fields and zero-valued content',()=>{
    const{container,rerender}=render(<TextField label="Amount" startAdornment={false} endAdornment={true}/>);
    expect(screen.getByRole('textbox',{name:'Amount'})).toHaveAccessibleName('Amount');
    expect(container.querySelector('.faye-ui-input-group[data-frame]')).toBeNull();
    rerender(<TextField label="Amount" startAdornment={0} endAdornment={<span>kg</span>}/>);
    expect([...container.querySelectorAll('.faye-ui-input-adornment')].map(n=>n.textContent)).toEqual(['0','kg']);
});

it('changing field adornments preserves the native control, draft and focus',async()=>{
    const user=userEvent.setup(),{rerender}=render(<TextField label="Draft" defaultValue="Initial"/>);
    const control=screen.getByRole('textbox',{name:'Draft'}) as HTMLInputElement;
    await user.clear(control);await user.type(control,'Keep my draft');control.setSelectionRange(2,6);
    for(const adornments of [{startAdornment:<span>$</span>},{endAdornment:<span>kg</span>},{}]){
        rerender(<TextField label="Draft" defaultValue="Initial" {...adornments}/>);
        expect(screen.getByRole('textbox',{name:'Draft'})).toBe(control);
        expect(control).toHaveValue('Keep my draft');expect(control).toHaveFocus();
        expect([control.selectionStart,control.selectionEnd]).toEqual([2,6]);
    }
});
