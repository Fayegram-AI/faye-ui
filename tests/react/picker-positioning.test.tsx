import { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { Autocomplete } from '@fayegram-ai/faye-ui/controls/autocomplete';

it('picker positioning preserves custom render state, object refs and callback-ref cleanup',async()=>{
    const arrowRef=createRef<HTMLDivElement>(),cleanup=vi.fn();
    const positionerRef=vi.fn((node:HTMLDivElement|null)=>node?cleanup:undefined);
    const {unmount}=render(<Autocomplete.Root items={['Apple']} open>
        <Autocomplete.Input aria-label="Fruit"/>
        <Autocomplete.Portal><Autocomplete.Positioner ref={positionerRef} sideOffset="auto" variants={{attachment:'detached'}} render={(props,state)=><div {...props} data-testid="custom-positioner" data-open-state={String(state.open)}/>}>
            <Autocomplete.Popup><Autocomplete.Arrow ref={arrowRef} render={(props,state)=><div {...props} data-testid="custom-arrow" data-open-state={String(state.open)}/>}/><Autocomplete.List>{item=><Autocomplete.Item value={item} key={item}>{item}</Autocomplete.Item>}</Autocomplete.List></Autocomplete.Popup>
        </Autocomplete.Positioner></Autocomplete.Portal>
    </Autocomplete.Root>);
    const positioner=await screen.findByTestId('custom-positioner');
    expect(positioner).toHaveAttribute('data-attachment','detached');
    expect(positioner).toHaveAttribute('data-open-state','true');
    expect(positioner).not.toHaveAttribute('sideOffset');
    expect(positionerRef).toHaveBeenCalledWith(positioner);
    expect(arrowRef.current).toBe(screen.getByTestId('custom-arrow'));
    expect(arrowRef.current).toHaveAttribute('aria-hidden','true');
    unmount();
    expect(cleanup).toHaveBeenCalledTimes(1);
    expect(arrowRef.current).toBeNull();
});
