# Faye UI

React UI components, layouts, themes and motion for building interactive applications.

## Installation

```bash
npm install @fayegram-ai/faye-ui
```

Read the [documentation](https://faye-ui.fayegram.com/) for component examples, theming and integration guides.

Published by [Fayegram](https://fayegram.com/).

Use Node.js 22.12 or later and React and React DOM `^19.3.0`. The optional Next.js integration supports `^16.4.2`.

```tsx
'use client';
import '@fayegram-ai/faye-ui/tokens/layers.css';
import '@fayegram-ai/faye-ui/tokens/reset.css';
import '@fayegram-ai/faye-ui/tokens/theme.css';
import { FayeUIProvider } from '@fayegram-ai/faye-ui/provider/provider';
import { Button } from '@fayegram-ai/faye-ui/controls/button';

export function Application() {
  return <FayeUIProvider><Button tone="accent" variant="solid">Continue</Button></FayeUIProvider>;
}
```

Component imports include their styles. Import the theme and layer prelude once at your application boundary. The global reset is optional. Interactive components require client rendering where the framework uses server/client boundaries.

UI components support themes, density, direction, keyboard navigation, focus behavior and reduced motion. Applications own data fetching, business validation and backend services. Specialized data-grid, chart, advanced date/time, virtualization and rich-text engines are separate integrations.

## License

MIT. The included `LICENSE` retains applicable third-party icon notices.
