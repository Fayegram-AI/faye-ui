import { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Search } from '@lucide/icons';
import { FayeMark } from '@fayegram-ai/faye-ui/icons';
import { Icon } from '@fayegram-ai/faye-ui/core/icon';

describe('shared icon rendering contract', () => {
    it('renders each icon as one SVG and forwards the actual SVG ref', () => {
        const ref = createRef<SVGSVGElement>();
        const {container} = render(<><Icon icon={Search} label="Search" ref={ref}/><Icon icon={FayeMark} label="Faye"/></>);
        expect(container.querySelectorAll('svg')).toHaveLength(2);
        expect(ref.current).toBe(screen.getByRole('img',{name:'Search'}));
        expect(screen.getByRole('img',{name:'Faye'})).toHaveAttribute('viewBox','0 0 32 32');
        expect(screen.getByRole('img',{name:'Faye'})).toHaveAttribute('fill','currentColor');
        expect(screen.getByRole('img',{name:'Faye'})).toHaveAttribute('stroke','none');
    });
    it('keeps unnamed button artwork decorative and respects explicit ARIA naming', () => {
        const {container}=render(<><button aria-label="Search records"><Icon icon={Search}/></button><span id="icon-name">Reference</span><Icon icon={Search} label="Fallback" aria-label="Explicit"/><Icon icon={Search} label="Fallback" aria-labelledby="icon-name"/><Icon icon={Search} label="Hidden" aria-hidden="true"/><Icon icon={Search} label="Fallback" aria-label="" data-testid="empty-name"/><Icon icon={Search} label="   " data-testid="blank-name"/></>);
        expect(screen.getByRole('button',{name:'Search records'})).toBeInTheDocument();
        expect(screen.getByRole('img',{name:'Explicit'})).toBeInTheDocument();
        expect(screen.getByRole('img',{name:'Reference'})).not.toHaveAttribute('aria-label');
        expect(container.querySelector('button svg')).toHaveAttribute('aria-hidden','true');
        expect(screen.queryByRole('img',{name:'Hidden'})).toBeNull();
        expect(screen.getByTestId('empty-name')).toHaveAttribute('aria-hidden','true');
        expect(screen.getByTestId('empty-name')).not.toHaveAttribute('role');
        expect(screen.getByTestId('blank-name')).toHaveAttribute('aria-hidden','true');
    });
    it('applies explicit drawing props after definition defaults and preserves legacy defaults', () => {
        render(<><Icon icon={{...Search,defaults:{strokeWidth:3,stroke:'blue'}}} label="Defined"/><Icon icon={{...Search,defaults:{strokeWidth:3}}} strokeWidth={4} label="Explicit"/><Icon label="Legacy"><path d="M0 0h1"/></Icon></>);
        expect(screen.getByRole('img',{name:'Defined'})).toHaveAttribute('stroke-width','3');
        expect(screen.getByRole('img',{name:'Explicit'})).toHaveAttribute('stroke-width','4');
        expect(screen.getByRole('img',{name:'Legacy'})).toHaveAttribute('stroke-width','1.6');
    });
    it('keeps explicitly empty reference names decorative instead of falling back to label', () => {
        render(<><span id="reference">Visible reference</span><Icon icon={Search} label="Fallback" aria-labelledby="" data-testid="empty-reference"/><Icon icon={Search} label="Fallback" aria-labelledby="   " data-testid="blank-reference"/><Icon icon={Search} label="Fallback" aria-labelledby="" aria-label="Explicit name"/><Icon icon={Search} label="Fallback" aria-labelledby="reference" aria-label=""/></>);
        for (const id of ['empty-reference', 'blank-reference']) {
            expect(screen.getByTestId(id)).toHaveAttribute('aria-hidden', 'true');
            expect(screen.getByTestId(id)).not.toHaveAttribute('role');
            expect(screen.getByTestId(id)).not.toHaveAttribute('aria-label');
        }
        expect(screen.queryByRole('img', { name: 'Fallback' })).toBeNull();
        expect(screen.getByRole('img', { name: 'Explicit name' })).toBeInTheDocument();
        expect(screen.getByRole('img', { name: 'Visible reference' })).toBeInTheDocument();
    });
    it('preserves nested groups, non-square dimensions and SVG attribute spellings', () => {
        render(<Icon label="Nested" icon={{width:32,height:16,node:[['g',{transform:'translate(1 1)'},[['rect',{width:4,height:3,'fill-rule':'evenodd'}]]]]}}/>);
        const svg=screen.getByRole('img',{name:'Nested'});
        expect(svg).toHaveAttribute('viewBox','0 0 32 16');
        expect(svg.querySelector('g')).toHaveAttribute('transform','translate(1 1)');
        expect(svg.querySelector('rect')).toHaveAttribute('fill-rule','evenodd');
    });
    it('uses token size classes with intrinsic dimensions and leaves outer positioning intact', () => {
        render(<Icon icon={{...Search,rtl:'mirror'}} size="sm" label="Mirrored" style={{transform:'translateY(-50%)'}}/>);
        const svg=screen.getByRole('img',{name:'Mirrored'});
        expect(svg).toHaveAttribute('width','16');
        expect(svg).toHaveAttribute('data-size','sm');
        expect(svg).toHaveAttribute('data-rtl','mirror');
        expect(svg.style.transform).toBe('translateY(-50%)');
        expect(svg.querySelector(':scope > .faye-ui-icon-artwork')).not.toBeNull();
    });
    it('supports an explicit direction override on an authored directional icon', () => {
        render(<Icon icon={{...Search,rtl:'mirror'}} mirrorInRtl={false} label="Unmirrored"/>);
        expect(screen.getByRole('img',{name:'Unmirrored'})).not.toHaveAttribute('data-rtl');
    });
});

describe('custom indicator artwork',()=>{
    it('keeps custom checkbox children and menu indicator children authoritative',async()=>{
        const {Checkbox}=await import('@fayegram-ai/faye-ui/controls/checkbox');
        const {Menu}=await import('@fayegram-ai/faye-ui/overlays/menu');
        const {container}=render(<><Checkbox.Root defaultChecked aria-label="Default"><Checkbox.Indicator/></Checkbox.Root><Checkbox.Root defaultChecked aria-label="Custom"><Checkbox.Indicator><span>Custom mark</span></Checkbox.Indicator></Checkbox.Root><Menu.Root open><Menu.Trigger>Actions</Menu.Trigger><Menu.Portal><Menu.Positioner><Menu.Popup><Menu.CheckboxItem checked><Menu.CheckboxItemIndicator><span>Custom menu mark</span></Menu.CheckboxItemIndicator>Details</Menu.CheckboxItem></Menu.Popup></Menu.Positioner></Menu.Portal></Menu.Root></>);
        expect(screen.getByRole('checkbox',{name:'Default'}).querySelectorAll('svg')).toHaveLength(2);
        expect(screen.getByRole('checkbox',{name:'Custom'}).querySelectorAll('svg')).toHaveLength(0);
        expect(screen.getByText('Custom menu mark').parentElement?.querySelectorAll('svg')).toHaveLength(0);
        expect(container.querySelectorAll('svg')).toHaveLength(2);
    });
});
