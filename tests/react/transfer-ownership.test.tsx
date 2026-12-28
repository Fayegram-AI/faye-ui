import { fireEvent, render, screen, within } from '@testing-library/react';
import { expect, it } from 'vitest';
import { useState } from 'react';
import { FayeUIProvider } from '@fayegram-ai/faye-ui/provider/provider';
import { TransferList } from '@fayegram-ai/faye-ui/patterns/transfer-list';
import { TransferOwnershipFixture } from '../fixtures/transfer-ownership';

const announcement = () => document.querySelector('.faye-ui-transfer-announcement')!;
const moveButton = () => screen.getByRole('button', { name: 'Move selected to Saved places' });
const choose = (name = 'Coastal paths') => fireEvent.click(screen.getByRole('checkbox', { name }));
const policy = (value: string) => fireEvent.change(screen.getByLabelText('Transfer response'), { target: { value } });
const mount = () => render(<FayeUIProvider applyToDocument={false}><TransferOwnershipFixture/></FayeUIProvider>);

it('a rejected controlled transfer retains choices and keyboard focus without announcing success', () => {
    mount(); choose(); const move = moveButton(); move.focus(); fireEvent.click(move);
    expect(announcement()).toBeEmptyDOMElement();
    expect(screen.getByRole('checkbox', { name: 'Coastal paths' })).toHaveAttribute('aria-checked', 'true');
    expect(move).toBeEnabled(); expect(move).toHaveFocus();
    policy('accept'); move.focus(); fireEvent.click(move);
    expect(announcement()).toHaveTextContent('1 moved to Saved places');
    expect(screen.getByRole('group', { name: 'Saved places' })).toHaveFocus();
});

it('partially accepted moves clear only completed choices and report their actual count', () => {
    mount(); policy('partial'); choose(); choose('Hidden gardens'); fireEvent.click(moveButton());
    expect(announcement()).toHaveTextContent('1 moved to Saved places');
    const source = screen.getByRole('group', { name: 'Places to explore' });
    expect(within(source).getByRole('checkbox', { name: 'Hidden gardens' })).toHaveAttribute('aria-checked', 'true');
    expect(moveButton()).toBeEnabled();
});

it('deferred confirmation does not steal focus after another interaction', () => {
    mount(); policy('defer'); choose(); const move = moveButton(); move.focus(); fireEvent.click(move);
    expect(announcement()).toBeEmptyDOMElement(); expect(move).toHaveFocus();
    const confirm = screen.getByRole('button', { name: 'Confirm collection update' });
    confirm.focus(); fireEvent.click(confirm);
    expect(announcement()).toHaveTextContent('1 moved to Saved places');
    expect(screen.getByRole('group', { name: 'Saved places' })).not.toHaveFocus();
});

it('opposite-side selections survive a move and both transfer directions retain focus feedback', () => {
    function Example() {
        const [value, setValue] = useState(['garden']);
        return <TransferList value={value} onValueChange={setValue} items={[{ id: 'coast', label: 'Coast' }, { id: 'garden', label: 'Garden' }]} availableLabel="Places to explore" chosenLabel="Saved places"/>;
    }
    render(<FayeUIProvider applyToDocument={false}><Example/></FayeUIProvider>);
    choose('Coast'); choose('Garden'); const add = moveButton(); add.focus(); fireEvent.click(add);
    expect(screen.getByRole('checkbox', { name: 'Garden' })).toHaveAttribute('aria-checked', 'true');
    const remove = screen.getByRole('button', { name: 'Move selected to Places to explore' });
    remove.focus(); fireEvent.click(remove);
    expect(announcement()).toHaveTextContent('1 moved to Places to explore');
    expect(screen.getByRole('group', { name: 'Places to explore' })).toHaveFocus();
});

it('a deferred request started without a focused control does not own later document focus', () => {
    mount(); policy('defer'); choose(); (document.activeElement as HTMLElement)?.blur();
    expect(document.activeElement).toBe(document.body); fireEvent.click(moveButton());
    const confirm = screen.getByRole('button', { name: 'Confirm collection update' });
    confirm.focus(); fireEvent.click(confirm);
    expect(announcement()).toHaveTextContent('1 moved to Saved places');
    expect(screen.getByRole('group', { name: 'Saved places' })).not.toHaveFocus();
});
