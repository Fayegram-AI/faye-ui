import {render,screen} from '@testing-library/react';
import {expect,it} from 'vitest';
import {Popper} from '@fayegram-ai/faye-ui/overlays/popper';
import {FayeUIProvider,ThemeScope} from '@fayegram-ai/faye-ui/provider/provider';
import {componentSettings} from '@fayegram-ai/faye-ui/provider/configuration';

it('applies provider and local-scope Popper defaults with explicit props taking precedence',async()=>{
    const anchor={getBoundingClientRect:()=>new DOMRect(10,10,20,20)};
    const global=componentSettings('popper','root',Popper,{role:'status',className:'global-popper',style:{backgroundColor:'red',padding:12}});
    const local=componentSettings('popper','root',Popper,{className:'local-popper',style:{backgroundColor:'blue'}});
    const {rerender}=render(<FayeUIProvider settings={[global]}><Popper open anchor={anchor}>Configured surface</Popper></FayeUIProvider>);
    expect(await screen.findByRole('status')).toHaveClass('global-popper');
    expect(screen.getByRole('status')).toHaveStyle({backgroundColor:'rgb(255, 0, 0)',padding:'12px'});
    rerender(<FayeUIProvider settings={[global]}><ThemeScope settings={[local]}><Popper open anchor={anchor} role="note" className="instance-popper" style={{padding:16}}>Configured surface</Popper></ThemeScope></FayeUIProvider>);
    const root=await screen.findByRole('note');
    expect(root).toHaveClass('global-popper','local-popper','instance-popper');
    expect(root).toHaveStyle({backgroundColor:'rgb(0, 0, 255)',padding:'16px'});
});
