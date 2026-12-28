import { Accordion } from '@fayegram-ai/faye-ui/navigation/accordion';

export function DisclosureFixture() {
    return (
        <Accordion.Root keepMounted>
            {['Plan', 'Details'].map(name => (
                <Accordion.Item key={name} value={name}>
                    <Accordion.Header><Accordion.Trigger>{name}</Accordion.Trigger></Accordion.Header>
                    <Accordion.Panel>{name} content</Accordion.Panel>
                </Accordion.Item>
            ))}
        </Accordion.Root>
    );
}
