# Faye UI

Build React interfaces with form controls, navigation, dialogs, layouts and themes. Try the [component gallery](https://faye-ui.fayegram.com/docs/all-components/) or explore [Faye Tasks and Faye Places](https://faye-ui.fayegram.com/examples/).

## Get started

Install [Faye UI](https://www.npmjs.com/package/@fayegram-ai/faye-ui) in a React application using Node.js 22.12 or later with `react` and `react-dom` at `^19.3.0`.

```sh
npm install @fayegram-ai/faye-ui
```

Import the layer and theme styles once at the root of your application. Wrap your components in `FayeUIProvider`.

```tsx
'use client';

import '@fayegram-ai/faye-ui/tokens/layers.css';
import '@fayegram-ai/faye-ui/tokens/theme.css';
import { FayeUIProvider } from '@fayegram-ai/faye-ui/provider/provider';
import { Button } from '@fayegram-ai/faye-ui/controls/button';

export function App() {
    return (
        <FayeUIProvider>
            <Button tone="accent" onClick={() => window.print()}>Print</Button>
        </FayeUIProvider>
    );
}
```

Component imports include their own styles. See [installation](https://faye-ui.fayegram.com/docs/installation/) for the optional reset and [server rendering](https://faye-ui.fayegram.com/docs/server-rendering/) for framework setup. The Next.js integration supports `^16.4.2`.

## Documentation

- [Find a component](https://faye-ui.fayegram.com/docs/component-reference/) and see its props, parts and examples.
- [Build a theme](https://faye-ui.fayegram.com/docs/theming/) or [customize component styles](https://faye-ui.fayegram.com/docs/customization/).
- Configure [keyboard focus and accessibility](https://faye-ui.fayegram.com/docs/accessibility/), [motion](https://faye-ui.fayegram.com/docs/motion/) and [language](https://faye-ui.fayegram.com/docs/localization/).
- [Find equivalents for common Material UI patterns](https://faye-ui.fayegram.com/docs/material-ui-coverage/).
- [Check your application](https://faye-ui.fayegram.com/docs/verification/) with your own content, devices and themes.
- [Changelog](CHANGELOG.md)

## Contributing

See [Contributing](CONTRIBUTING.md) for setup and checks. See [Security](SECURITY.md) for private reporting.

## License

[MIT](LICENSE). The npm package also includes the license notices for its icons.
