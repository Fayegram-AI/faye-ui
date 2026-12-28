import { Heading, Text } from '@fayegram-ai/faye-ui/core/text';
import { Surface } from '@fayegram-ai/faye-ui/core/surface';
import { Container, Stack } from '@fayegram-ai/faye-ui/layout/layout';
import { ClientIsland } from './island.js';
import { Search } from '@lucide/icons';
import { FayeMark } from '@fayegram-ai/faye-ui/icons';
import { Icon } from '@fayegram-ai/faye-ui/core/icon';
export default function Page() { return <Container><Stack gap="6" py="12"><Heading level={1}>Server composition. Client interaction.</Heading><Surface><Text as="p" data-testid="server-primitive">This static primitive is a Server Component. It does not read a client theme context.</Text><Icon icon={Search} label="Server search"/><Icon icon={FayeMark} label="Server Faye"/></Surface><ClientIsland /></Stack></Container>; }
