# Faye UI 0.2.0

## Keep selections when dismissing a search

Press Escape to close a suggestion list without selecting the highlighted item. A single Combobox restores the selected label. A multiple Combobox clears the filter and keeps the selected items. Autocomplete keeps the text you typed.

For example, if a city field displays **Oslo** and submits `OSL`, pressing Escape after searching for **Ber** restores **Oslo** and keeps `OSL` in the form. Inside a dialog, that first press dismisses the suggestions and leaves the dialog open.

To clear a closed field instead, set `escapeBehavior="clear-when-closed"` on `Combobox.Root` or `Autocomplete.Root`. In a multiple Combobox, this clears every selection.

[Explore picker behavior](https://faye-ui.fayegram.com/docs/pickers/)

## Choose how the command palette closes

By default, Escape closes `CommandPalette`. With `escapeBehavior="clear-query-first"`, Escape clears a nonempty query and keeps focus in the search field. Press it again to close the palette.

## Add a backdrop to a dropdown

Place `Combobox.Backdrop` or `Select.Backdrop` inside the corresponding portal before the positioner. These parts and the backdrops for Autocomplete, Menu and ContextMenu cover the viewport by default. Set `coverage="custom"` to size and position the backdrop yourself.

The backdrop controls dimming. Use the root’s `modal` setting to control outside interaction where supported. In a menu bar, set `modal` on `Menubar` to apply it to every menu.

## Handle edits during page load

`NumberField.Input` preserves edits made before hydration. Set `openOnHydratedEdit` on Combobox or Autocomplete to request suggestions for a focused field when the application accepts a nonblank edit.

Use [`useHydrated`](https://faye-ui.fayegram.com/docs/utilities/) to keep an action disabled until React can handle it.

## Share defaults across controls

Use `componentSettings` to give controls a shared starting value, open state or label. For example, set `defaultInputValue` on `Combobox.Root` to start each field with the same search while letting people edit them independently. Changing one label or part prop keeps the other settings in scope.

[Customize component settings](https://faye-ui.fayegram.com/docs/customization/)

## Keyboard navigation and layout

- Tab and Shift+Tab move through picker actions and continue through the form in order.
- Keyboard shortcuts that move focus also reveal the focus indicator.
- Buttons and links inside expanding panels stay within reach while the panel opens.
- Pressed and mixed buttons retain distinct marks after focus moves away.
- Slider values, pagination ranges and counts keep their reading order in mixed-direction layouts.

## Theme and component sheet editors

Exported accent styles pair the background with its matching text color. Invalid imports preserve the current draft and show the error beside the field. If clipboard access fails, the JSON stays available for manual copying.

See the [changelog](CHANGELOG.md) for the full list of changes and [upgrade guidance](https://faye-ui.fayegram.com/docs/installation/#upgrading-from-0-1-2).
