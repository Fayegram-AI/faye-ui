import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import { FayeUIProvider } from '@fayegram-ai/faye-ui/provider/provider';
import { TransferList } from '@fayegram-ai/faye-ui/patterns/transfer-list';
import { Pagination } from '@fayegram-ai/faye-ui/navigation/pagination';
import { Breadcrumbs } from '@fayegram-ai/faye-ui/navigation/breadcrumbs';
import { Separator } from '@fayegram-ai/faye-ui/core/separator';

it('disabled custom transfer checkboxes cannot change selection or enable a move', () => {
    const change = vi.fn();
    render(<FayeUIProvider applyToDocument={false}><TransferList disabled showSelectAll items={[{id:'a',label:'Coastal paths'}]} value={[]} onValueChange={change}/></FayeUIProvider>);
    const item = screen.getByRole('checkbox',{name:'Coastal paths'});
    expect(item).toHaveAttribute('aria-disabled','true');
    fireEvent.click(screen.getByText('Coastal paths'));
    expect(item).toHaveAttribute('aria-checked','false');
    expect(screen.getByRole('button',{name:'Move selected to Chosen'})).toBeDisabled();
    expect(change).not.toHaveBeenCalled();
});

it('empty controlled pagination disables every jump without rendering a selectable page', () => {
    const change = vi.fn();
    render(<FayeUIProvider applyToDocument={false}><Pagination page={1} count={0} showFirst showLast onPageChange={change}/></FayeUIProvider>);
    expect(screen.queryByRole('button',{name:'Page 1'})).not.toBeInTheDocument();
    for (const button of screen.getAllByRole('button')) { expect(button).toBeDisabled(); fireEvent.click(button); }
    expect(change).not.toHaveBeenCalled();
});

it('static breadcrumb current links and labeled separators retain meaningful server content', () => {
    const html = renderToString(<><Breadcrumbs separator="›" items={[{label:'Explore',href:'/explore'},{label:'Saved',href:'/saved'}]}/><Separator decorative={false} textAlign="start">Continue exploring</Separator></>);
    expect(html).toContain('href="/saved" aria-current="page"');
    expect(html).toContain('data-content="true"');
    expect(html).toContain('data-text-align="start"');
    expect(html).toContain('role="separator"');
    expect(html).toContain('Continue exploring');
});
