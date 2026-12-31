import { useState } from 'react';
import { Button, IconButton } from '@fayegram-ai/faye-ui/controls/button';
import { Chip } from '@fayegram-ai/faye-ui/controls/chip';
import { Toggle } from '@fayegram-ai/faye-ui/controls/toggle';
import { List, ListItem, ListItemButton } from '@fayegram-ai/faye-ui/display/list';
import { Stack, Inline } from '@fayegram-ai/faye-ui/layout/layout';
import { Tabs } from '@fayegram-ai/faye-ui/navigation/tabs';
import { Toolbar } from '@fayegram-ai/faye-ui/navigation/toolbar';
import { componentSettings } from '@fayegram-ai/faye-ui/provider/configuration';
import { ThemeScope } from '@fayegram-ai/faye-ui/provider/provider';

export function SelectionFixture() {
    const [pinned, setPinned] = useState(false);
    const [muted, setMuted] = useState<boolean | 'mixed'>('mixed');
    const [indicator, setIndicator] = useState(false);
    const toggle = () => setPinned(value => !value);
    return (
        <Stack gap="4">
            <Inline wrap>
                <Button aria-pressed={pinned} onClick={toggle}>Pin</Button>
                <IconButton aria-label="Star" aria-pressed={pinned} onClick={toggle}>★</IconButton>
                <Toggle>Repeat</Toggle>
                <Chip selected={pinned} onClick={toggle}>Saved</Chip>
            </Inline>
            <Toolbar.Root aria-label="Text">
                <Toolbar.Button aria-pressed={pinned} onClick={toggle}>Bold</Toolbar.Button>
                <Toolbar.Button>Undo</Toolbar.Button>
            </Toolbar.Root>
            <List><ListItem><ListItemButton selected={pinned} onClick={toggle}>Track</ListItemButton></ListItem></List>
            <ThemeScope settings={[componentSettings('button', 'root', Button, { pressedIndicator: 'underline' })]}>
                <Inline wrap>
                    <Button aria-pressed={muted} onClick={() => setMuted(value => value !== true)}>Mute</Button>
                    <Button pressedIndicator="background" aria-pressed={muted}>Sound</Button>
                    <Toggle pressedIndicator="none" defaultPressed>Shuffle</Toggle>
                </Inline>
            </ThemeScope>
            <label><input type="checkbox" checked={indicator} onChange={e => setIndicator(e.target.checked)} />Tab indicator</label>
            <Tabs.Root defaultValue="today">
                <Tabs.List aria-label="Dates">
                    <Tabs.Tab value="today">Today</Tabs.Tab>
                    <Tabs.Tab value="tomorrow">Tomorrow</Tabs.Tab>
                    {indicator && <Tabs.Indicator />}
                </Tabs.List>
                <Tabs.Panel value="today">Due today</Tabs.Panel>
                <Tabs.Panel value="tomorrow">Due tomorrow</Tabs.Panel>
            </Tabs.Root>
        </Stack>
    );
}
