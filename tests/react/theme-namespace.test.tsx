import {it,expect} from 'vitest';
import {render} from '@testing-library/react';
import {FayeUIProvider} from '@fayegram-ai/faye-ui/provider/provider';
import {createDocumentTheme} from '@fayegram-ai/faye-ui/provider/document-theme';

it('document theme updates leave a separate theme namespace untouched',()=>{
    const target=document.createElement('section');
    target.setAttribute('data-faye-theme','host-theme');
    target.setAttribute('data-faye-axis-contrast','host-theme-contrast');
    target.style.setProperty('--faye-color-accent','tomato','important');
    const originalStyle=target.getAttribute('style');
    const lease=createDocumentTheme(target);
    try{
        lease.update({themeId:'faye-ui',scheme:'dark',density:'compact',direction:'rtl',axes:{contrast:'high'},variables:{'--faye-ui-color-accent':'blue'}});
        lease.update({themeId:'faye-ui',scheme:'light',density:'comfortable',direction:'ltr'});
        expect(target).toHaveAttribute('data-faye-theme','host-theme');
        expect(target).toHaveAttribute('data-faye-axis-contrast','host-theme-contrast');
        expect(target.style.getPropertyValue('--faye-color-accent')).toBe('tomato');
        expect(target.getAttribute('style')).toBe(originalStyle);
        expect(target).toHaveAttribute('data-faye-ui-theme','faye-ui');
        expect(target).not.toHaveAttribute('data-faye-ui-axis-contrast');
    }finally{lease.dispose();}
    expect(target).not.toHaveAttribute('data-faye-ui-theme');
    expect(target).toHaveAttribute('data-faye-theme','host-theme');
});
it('the provider preserves the current theme when a variable is outside its namespace',()=>{
    const view=render(<FayeUIProvider><span>Scoped UI</span></FayeUIProvider>);
    expect(document.documentElement).toHaveAttribute('data-faye-ui-theme','faye-ui');
    view.unmount();
    const target=document.createElement('section'),lease=createDocumentTheme(target);
    const snapshot = { themeId: 'faye-ui', scheme: 'light', density: 'comfortable', direction: 'ltr' } as const;
    try{
        lease.update({...snapshot,variables:{'--faye-ui-color-accent':'blue'}});
        expect(()=>lease.update({...snapshot,scheme:'dark',variables:{'--faye-color-accent':'red'} as never})).toThrow('Invalid runtime theme variable');
        expect(target).toHaveAttribute('data-faye-ui-scheme','light');
        expect(target.style.getPropertyValue('--faye-ui-color-accent')).toBe('blue');
        expect(target.style.getPropertyValue('--faye-color-accent')).toBe('');
    }finally{lease.dispose();}
});
