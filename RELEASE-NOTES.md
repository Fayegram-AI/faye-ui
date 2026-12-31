# Faye UI 0.2.1

## Choose how pressed controls look

Pressed buttons and toggles now use a background by default. To keep a line under a pressed control, set `pressedIndicator="underline"` on `Button`, `IconButton`, `Toggle` or `Toolbar.Button`. The line is solid when pressed and dashed for a mixed state. It takes no extra space.

```tsx
<Button
    aria-pressed={muted}
    pressedIndicator="underline"
    onClick={() => setMuted(value => !value)}
>
    Mute
</Button>
```

If your own icon or label already shows the state, use `pressedIndicator="none"`. Keep `aria-pressed` on toggle buttons so screen readers can announce the state. See [button settings](https://faye-ui.fayegram.com/docs/buttons/) to apply a style across your application.

## Show the active tab

The active tab has a background by default. For a moving line, place `<Tabs.Indicator />` inside `Tabs.List`. [Scrollable tabs](https://faye-ui.fayegram.com/docs/interaction-compositions/) use the full width when all tabs fit. If a scroll button has focus when it disappears, focus returns to the selected tab.

## See which items are selected

Selected chips use a solid fill. Selected list buttons use a tinted background so you can see the selection after focus moves away.

See the [changelog](CHANGELOG.md) for all changes.
