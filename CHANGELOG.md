# Changelog

## 0.2.1

### Added

- Choose how `Button`, `IconButton`, `Toggle` and `Toolbar.Button` show a pressed state with `pressedIndicator="background"`, `"underline"` or `"none"`. Set a default for each control with `componentSettings`.

### Changed

- Pressed controls and active tabs use a background by default. To show a moving line in place of the active tab background, add `<Tabs.Indicator />` inside `Tabs.List`.

### Fixed

- Selected chips and list buttons show a distinct background, including in forced colors mode.
- `Tabs.ScrollableList` gives tabs the full row when they fit. If a focused scroll button disappears, focus moves to the selected tab.

## 0.2.0

### Changed

- **Combobox** and **Autocomplete** dismiss open suggestions on Escape without accepting the highlighted option. Inside a dialog, the same keypress leaves the dialog open.
- **Combobox** restores the selected label on Escape. With multiple selection enabled, Escape clears the search and keeps the selected items.
- **Autocomplete** keeps your typed text on Escape, even when the list is already closed.
- **CommandPalette** closes on Escape by default. Set `escapeBehavior="clear-query-first"` to clear a nonempty search on the first press and close on the next. If your application declines dismissal, the search stays intact.
- **Menubar** now controls whether users can interact with the rest of the page while a menu is open. Set `modal={false}` on the bar to allow outside interaction.
- **Button**, **IconButton** and **Toolbar.Button** show a solid line for a pressed state and a dashed line for a mixed state. The indicator stays visible after focus moves away.

### Added

- `Combobox.Backdrop` and `Select.Backdrop` can dim the page behind a dropdown. Menu, ContextMenu, Autocomplete, Combobox and Select backdrops support `coverage="viewport"` and `coverage="custom"`.
- Set `openOnHydratedEdit` on Combobox or Autocomplete to request suggestions for text entered before hydration. The field must still be focused and editable when the application accepts the text.
- `useHydrated` from `@fayegram-ai/faye-ui/hooks/client-only` lets you keep actions disabled until React can handle them.
- The `.faye-ui-auto-text` class lets each paragraph follow its own reading direction while keeping the surrounding layout aligned. Use `data-faye-ui-text` for individual labels. Both require the reset stylesheet and browser support for CSS `@scope`.
- Custom controls can use `configuredPart` to inherit provider settings without adding a DOM element. Use `scopeMenuRoot`, `scopePositioner`, `styledBackdrop` and `useThemedPortalProps` for menu behavior, popup positioning, backdrop styles and portal themes.
- Added `ComponentDefaults`, `DropdownBackdropProps` and `PortalContainer` for typing shared settings, backdrops and portal destinations.

### Fixed

#### Component settings and styles

- Shared settings apply to compound roots, portals and indicator content. Set an initial value, checked state or open state once and each control can change independently.
- Changing one label or part prop keeps the other shared settings. Modal, CommandPalette and Toaster honor shared close button labels. IconButton honors the shared Button pending position.
- Chip uses configured link and removal actions. Autosizing text fields include shared instructions in their accessible descriptions.
- A local variant overrides only the specified choices. Conditional styles match the default appearance and follow the selected orientation or display mode on Stepper and MobileStepper parts.
- Component sheets can target the Accordion root, Field control, Menu radio group and the lists in Select, Combobox and Autocomplete.

#### Forms and keyboard navigation

- Opening a Combobox or Autocomplete with Enter or Space now focuses the external input by default. Tab and Shift+Tab move through popup actions, close the list on exit and continue through the form in order.
- After opening suggestions by touch, pressing Escape on a hardware keyboard returns focus to the field.
- A single outside press requests dismissal only once. Releasing the pointer after opening a list no longer selects an option that appeared beneath it.
- Combobox keeps the displayed label and submitted value in sync when you cancel an edit, clear a selection or use an input method editor.
- Uncontrolled pickers restore their defaults on form reset. Canceling the reset preserves the current edit.
- NumberField preserves edits made before hydration.
- Submitting a form immediately after dismissing an Autocomplete preview sends the text you typed.
- TypeScript now infers the individual suggestion type for grouped Autocomplete lists.
- CommandPalette matches each label and keyword separately, preventing false matches across adjacent keywords.
- Focus indicators appear when a keyboard shortcut moves focus, including inside open shadow roots.

#### Layout and interaction

- Buttons and links inside Accordion, Collapsible and Collapse stay reachable while the panel opens. Focusing newly revealed content brings it into view immediately.
- Fixed popup drift on scaled pages when using absolute positioning. Use `positionMethod="absolute"` on positioners or `strategy="absolute"` on Popper.
- Portals wait for their target element, and modal overlays lock scrolling in the destination document.
- Dialog and AlertDialog keep their dimensions while closing.
- Custom picker triggers, clear buttons and chip removal buttons retain their own sizing and styles.
- Loading indicators stop animating when a button returns to idle. The button keeps its size throughout the operation.
- Fixed a layout issue that pushed the Next button onto a separate line in compact pagination on narrow screens.
- Slider labels, pagination ranges, avatar counts and activity timestamps read in the correct order in mixed-direction layouts.
- ActivityPanel retains its styles in optimized application builds.

#### Theme and component sheet editors

- Exported accent styles pair the background with the matching text color, keeping labels readable across light and dark themes.
- Invalid imports preserve the draft and identify the field that needs attention. Long error messages wrap on narrow screens.
- Copy confirmations now refer to the current export. If clipboard access fails, you can still copy the JSON manually.
- Generated CSS opens at the first line. Manual edits preserve your scroll position.

### Upgrading from 0.1.2

- To clear a closed picker with Escape, set `escapeBehavior="clear-when-closed"` on `Combobox.Root` or `Autocomplete.Root`. In a multiple Combobox, this clears **all selected items**.
- To inherit the default portal destination, omit `container` or pass `undefined`. Passing `null` delays mounting until you provide a target.
- If your application positions its own dropdown backdrop, set `coverage="custom"`. Custom controls using `styledBackdrop` can import `@fayegram-ai/faye-ui/provider/dropdown-backdrop.css` directly.
- Use `item-indicator` for both Menu selection marks. To style only one kind, use `checkbox-item-indicator` or `radio-item-indicator`.
- Shared settings now apply to picker values and open states. Use `defaultInputValue` to start each Combobox with an independently editable query. You can share a callback ref to register multiple inputs. Keep object refs and `actionsRef` on each control.
- Keep any state that must persist between requests outside a custom loading indicator. The indicator unmounts when loading ends.

## 0.1.2

- Center accordion titles and keep indicators aligned when titles wrap.
- Preserve larger control sizes on touch devices.
- Add attached and detached picker popups, automatic spacing, and optional arrows.
- Improve touch cancellation in pickers and right-to-left display in the theme editor.

## 0.1.1 — October 25, 2026

Includes React components, layouts, themes, motion, and rendering integrations. See the [installation guide](https://faye-ui.fayegram.com/docs/installation/) for setup.

## 0.1.0 — withdrawn October 23, 2026

This earlier npm release was withdrawn and is superseded by `0.1.1`.
