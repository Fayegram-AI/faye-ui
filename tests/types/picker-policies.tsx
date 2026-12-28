import { Autocomplete } from '@fayegram-ai/faye-ui/controls/autocomplete';
import { Combobox } from '@fayegram-ai/faye-ui/controls/combobox';
import { Select } from '@fayegram-ai/faye-ui/controls/select';
import { Menu } from '@fayegram-ai/faye-ui/overlays/menu';
import { ContextMenu } from '@fayegram-ai/faye-ui/overlays/context-menu';
import { componentSettings } from '@fayegram-ai/faye-ui/provider/configuration';
import { CommandPalette } from '@fayegram-ai/faye-ui/patterns/command-palette';

const city = { name: 'Oslo', code: 'OSL' };
const choices = <>
    <Combobox.Root multiple defaultValue={[city]} escapeBehavior="restore-selection" openOnHydratedEdit
        itemToStringValue={item => item.code} onValueChange={items => items.map(item => item.name)}/>
    <Autocomplete.Root items={[{ items: [city] }]} escapeBehavior="preserve-text" openOnHydratedEdit
        itemToStringValue={item => item.name} onItemHighlighted={item => item?.code}/>
    <CommandPalette open commands={[]} onSelect={() => {}} onOpenChange={() => {}} escapeBehavior="clear-query-first"/>
</>;
componentSettings('combobox', 'root', Combobox.Root, { escapeBehavior: 'clear-when-closed', openOnHydratedEdit: true });
componentSettings('autocomplete', 'root', Autocomplete.Root, { escapeBehavior: 'clear-when-closed' });
// @ts-expect-error a free-text field has no committed selection to restore
const wrongAutocomplete = <Autocomplete.Root escapeBehavior="restore-selection"/>;
// @ts-expect-error a selection cannot be kept in sync by preserving arbitrary text
const wrongCombobox = <Combobox.Root escapeBehavior="preserve-text"/>;
// @ts-expect-error only the containing palette supports this policy
const wrongSetting = componentSettings('combobox', 'root', Combobox.Root, { escapeBehavior: 'clear-query-first' });
componentSettings('combobox', 'root', Combobox.Root, { defaultInputValue: 'Oslo', defaultOpen: false });
componentSettings('combobox', 'root', Combobox.Root, { inputValue: 'Oslo' });
componentSettings('autocomplete', 'root', Autocomplete.Root, { inputRef: node => { node?.select(); } });
// @ts-expect-error each input has its own mutable ref object
componentSettings('autocomplete', 'root', Autocomplete.Root, { inputRef: { current: null } });
void [choices, wrongAutocomplete, wrongCombobox, wrongSetting];

const layers = <>
    <Autocomplete.Backdrop coverage="viewport" className={state => state.open ? 'open' : 'closed'}/>
    <Combobox.Backdrop coverage="custom" style={state => ({ opacity: state.open ? 1 : 0 })}/>
    <Select.Backdrop ref={node => { node?.getBoundingClientRect(); }}/>
    <Menu.Backdrop render={<div/>}/>
    <ContextMenu.Backdrop coverage="custom"/>
</>;
// @ts-expect-error the layer only controls visual coverage
const wrongCoverage = <Menu.Backdrop coverage="modal"/>;
// @ts-expect-error context menus do not implement nonmodal behavior
const wrongContextMenu = <ContextMenu.Root modal={false}/>;
void [layers, wrongCoverage, wrongContextMenu];
