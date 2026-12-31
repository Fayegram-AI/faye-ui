# Faye UI

React components, layouts, themes and motion for interactive applications.

[Documentation](https://faye-ui.fayegram.com/) · [Component reference](https://faye-ui.fayegram.com/docs/component-reference/) · [Examples](https://faye-ui.fayegram.com/examples/)

## Installation

Use Node.js 22.12 or later with `react` and `react-dom` at `^19.3.0`. The optional Next.js integration supports `^16.4.2`.

```bash
npm install @fayegram-ai/faye-ui
```

## Your first component

Load the layer and theme styles once at the root of your application. The button below opens the browser’s print dialog.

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

Component imports include their own styles. For a global reset, import `@fayegram-ai/faye-ui/tokens/reset.css` between the layer and theme imports.

## Customize your application

- Choose [colors, typography and spacing](https://faye-ui.fayegram.com/docs/theming/) or edit a theme in the [theme studio](https://faye-ui.fayegram.com/docs/studio/).
- [Share component settings](https://faye-ui.fayegram.com/docs/customization/) across your application or override them for a single control.
- Choose a background or underline for [pressed buttons and toggles](https://faye-ui.fayegram.com/docs/buttons/) with `pressedIndicator`.
- Configure [keyboard focus, contrast and reduced motion](https://faye-ui.fayegram.com/docs/accessibility/).
- Set [language and text direction](https://faye-ui.fayegram.com/docs/localization/) for your interface.
- Follow the [server rendering guide](https://faye-ui.fayegram.com/docs/server-rendering/) to load styles with the initial page and add interactivity.

## License

Published by [Fayegram](https://fayegram.com/) under the MIT license. See the included `LICENSE` for terms and artwork notices.
