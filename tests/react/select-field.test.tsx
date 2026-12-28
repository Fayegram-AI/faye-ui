import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createRef } from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToString } from 'react-dom/server';
import { SelectField } from '@fayegram-ai/faye-ui/controls/select';

const items=[{value:'coast',label:'Coast'},{value:'garden',label:'Garden'},{value:'disabled',label:'Unavailable',disabled:true}];
describe('adaptive select field',()=>{
    beforeEach(()=>{vi.spyOn(window,'scrollTo').mockImplementation(()=>{});});
    afterEach(()=>vi.restoreAllMocks());
    it('renders stable custom markup on the server for native-on-mobile fields',()=>{
        const html=renderToString(<SelectField aria-label="Place" nativeOnMobile items={items} defaultValue="coast"/>);
        expect(html).toContain('faye-ui-select-trigger');expect(html).not.toContain('faye-ui-native-select-container');
    });
    it('keeps value, form serialization and refs when switching native/custom modes',async()=>{
        const ref=createRef<HTMLButtonElement|HTMLSelectElement>();
        const example=(native:boolean)=><form data-testid="form"><SelectField aria-label="Place" name="place" native={native} ref={ref} items={items} defaultValue="coast"/></form>;
        const {rerender,unmount}=render(example(true));await userEvent.selectOptions(screen.getByRole('combobox'),'garden');
        expect(new FormData(screen.getByTestId('form') as HTMLFormElement).get('place')).toBe('garden');expect(ref.current?.tagName).toBe('SELECT');
        rerender(example(false));expect(ref.current?.tagName).toBe('BUTTON');expect(screen.getByRole('combobox')).toHaveTextContent('Garden');expect(new FormData(screen.getByTestId('form') as HTMLFormElement).getAll('place')).toEqual(['garden']);
        rerender(example(true));expect(screen.getByRole('combobox')).toHaveValue('garden');unmount();expect(ref.current).toBeNull();
    });
    it('resets local state in either mode and honors canceled reset events',async()=>{
        for(const native of [true,false]){
            const {unmount}=render(<form data-testid="form"><SelectField aria-label="Place" name="place" native={native} items={items} defaultValue="garden"/></form>);
            const form=screen.getByTestId('form') as HTMLFormElement;
            if(native)await userEvent.selectOptions(screen.getByRole('combobox'),'coast');else {await userEvent.click(screen.getByRole('combobox'));await userEvent.click(await screen.findByRole('option',{name:'Coast'}));}
            expect(new FormData(form).get('place')).toBe('coast');
            fireEvent.reset(form);await waitFor(()=>expect(new FormData(form).get('place')).toBe('garden'));unmount();
        }
        render(<form data-testid="form" onReset={event=>event.preventDefault()}><SelectField aria-label="Place" native items={items} defaultValue="coast"/></form>);
        await userEvent.selectOptions(screen.getByRole('combobox'),'garden');fireEvent.reset(screen.getByTestId('form'));await waitFor(()=>expect(screen.getByRole('combobox')).toHaveValue('garden'));
    });
    it('controlled native values remain authoritative, including reset',async()=>{
        const onValueChange=vi.fn();render(<form data-testid="form"><SelectField aria-label="Place" name="place" native value="coast" onValueChange={onValueChange} items={items}/></form>);
        await userEvent.selectOptions(screen.getByRole('combobox'),'garden');expect(onValueChange).toHaveBeenCalledWith('garden');expect(screen.getByRole('combobox')).toHaveValue('coast');fireEvent.reset(screen.getByTestId('form'));await waitFor(()=>expect(screen.getByRole('combobox')).toHaveValue('coast'));
    });
    it('retains native required, disabled and labeling semantics',()=>{
        const {rerender}=render(<SelectField id="place" aria-label="Place" aria-describedby="hint" native required items={items}/>);
        const select=screen.getByRole('combobox') as HTMLSelectElement;expect(select.checkValidity()).toBe(false);expect(select).toHaveAttribute('aria-describedby','hint');expect(select.querySelector('option[value=disabled]')).toBeDisabled();
        rerender(<SelectField aria-label="Place" native disabled items={items}/>);expect(screen.getByRole('combobox')).toBeDisabled();
    });
    for(const native of [true,false])it(`follows late and replaced form owners in ${native?'native':'custom'} mode with one change per reset`,async()=>{
        const onValueChange=vi.fn();
        const example=(generation:number)=><><SelectField aria-label="Place" form="late-place-form" name="place" native={native} defaultValue="coast" items={items} onValueChange={onValueChange}/>{generation>0&&<form key={generation} id="late-place-form" data-testid="owner"/>}</>;
        const{rerender}=render(example(0));
        const chooseGarden=async()=>{if(native)await userEvent.selectOptions(screen.getByRole('combobox'),'garden');else{await userEvent.click(screen.getByRole('combobox'));await userEvent.click(await screen.findByRole('option',{name:'Garden'}));}};
        for(const generation of [1,2]){
            await chooseGarden();rerender(example(generation));fireEvent.reset(screen.getByTestId('owner'));
            await waitFor(()=>expect(new FormData(screen.getByTestId('owner') as HTMLFormElement).get('place')).toBe('coast'));
            expect(onValueChange).toHaveBeenCalledTimes(generation*2);
        }
    });
});

it('transfers focus on renderer replacement and respects focus moved outside', () => {
    const field = (native: boolean) => <><SelectField aria-label="Destination" native={native} items={items}/><button>Other</button></>;
    const view = render(field(false));
    view.getByRole('combobox').focus();
    view.rerender(field(true));
    expect(view.getByRole('combobox')).toHaveFocus();
    view.getByRole('button', {name:'Other'}).focus();
    view.rerender(field(false));
    expect(view.getByRole('button', {name:'Other'})).toHaveFocus();
});
