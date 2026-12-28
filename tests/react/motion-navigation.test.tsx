import {expect,it} from 'vitest';
import {renderToStaticMarkup} from 'react-dom/server';
import {render,screen,fireEvent} from '@testing-library/react';
import {Stepper} from '@fayegram-ai/faye-ui/navigation/stepper';
import {MobileStepper} from '@fayegram-ai/faye-ui/navigation/mobile-stepper';
import {TransitionGroup} from '@fayegram-ai/faye-ui/motion/transition-group';
import {Presence} from '@fayegram-ai/faye-ui/motion/presence';
import {useState} from 'react';
it('stepper retains a static server overview and interactive steps use native gating',()=>{
 const steps=[{key:'a',label:'Details'},{key:'b',label:'Review',optional:true},{key:'c',label:'Complete',disabled:true}];let selected='';
 expect(renderToStaticMarkup(<Stepper steps={steps} activeStep="b"/>)).not.toContain('<button');
 const {rerender}=render(<Stepper steps={steps} activeStep="a" onStepChange={key=>{selected=key;}}/>);
 expect(screen.getByRole('button',{name:/Review/})).toBeDisabled();
 rerender(<Stepper steps={steps} activeStep="a" nonLinear onStepChange={key=>{selected=key;}}/>);
 fireEvent.click(screen.getByRole('button',{name:/Review/}));expect(selected).toBe('b');expect(screen.getByRole('button',{name:/Complete/})).toBeDisabled();
});
for(const change of ['layout','mode'] as const)it(`transition ${change} changes retain keyed child state and native input focus`,()=>{
 function Draft(){const[value,setValue]=useState('Initial');return <input aria-label="Draft" value={value} onChange={e=>setValue(e.target.value)}/>;}
 const example=(changed:boolean)=><TransitionGroup layout={change==='mode'||changed} mode={change==='mode'&&changed?'overlap':'stack'}><Draft key="draft"/></TransitionGroup>;
 const{rerender}=render(example(false)),input=screen.getByRole('textbox',{name:'Draft'}) as HTMLInputElement;
 fireEvent.change(input,{target:{value:'Keep my draft'}});input.focus();input.setSelectionRange(2,6);
 for(const changed of [true,false]){rerender(example(changed));expect(screen.getByRole('textbox',{name:'Draft'})).toBe(input);expect(input).toHaveValue('Keep my draft');expect(input).toHaveFocus();expect([input.selectionStart,input.selectionEnd]).toEqual([2,6]);}
});
it('motion key, duration and mobile progress errors are rejected before inconsistent output',()=>{
 expect(()=>renderToStaticMarkup(<TransitionGroup><span>Missing key</span></TransitionGroup>)).toThrow('explicit stable keys');
 expect(()=>renderToStaticMarkup(<TransitionGroup>{[<span key="same"/>,<span key="same"/>]}</TransitionGroup>)).toThrow('Duplicate transition key');
 expect(()=>renderToStaticMarkup(<Presence present exitDuration={NaN}>Invalid</Presence>)).toThrow('finite');
 expect(()=>renderToStaticMarkup(<MobileStepper steps={3} activeStep={3}/>)).toThrow('within');
 expect(renderToStaticMarkup(<MobileStepper steps={3} activeStep={1} variant="progress"/>)).toContain('value="2"');
});
