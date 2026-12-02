# Scenario C: AppLayout provides the NavLayout features

Branch `proto/nav-layout-app-layout`. Dev page `dev/nav-layout-app-layout.html`.

AppLayout gets 2 region slots and a compact switch. There is no new element.
The user slots a plain `vaadin-side-nav` into AppLayout.
AppLayout sets the compact state of every side-nav that is a direct child in the drawer slot.

Horizontal placements (navbar, navbar-bottom) and side-nav `orientation` are out of scope for this round.

## 1. DOM the user writes

### Drawer

```html
<vaadin-app-layout nav-compact>
  <vaadin-drawer-toggle slot="navbar"></vaadin-drawer-toggle>
  <div slot="nav-start">Brand</div>
  <vaadin-side-nav slot="drawer">
    <vaadin-side-nav-item path="/">Dashboard</vaadin-side-nav-item>
    ...
  </vaadin-side-nav>
  <div slot="nav-end">Notifications, user</div>
</vaadin-app-layout>
```

AppLayout always renders the regions in the drawer around a new `[part=drawer-scroll]`:

```
[part=drawer]
  <slot name="nav-start">
  [part=drawer-scroll]
    <slot name="drawer">
  <slot name="nav-end">
```

### Auto

The DOM does not change. The app owns the breakpoints.
It sets `appLayout.navCompact`. AppLayout derives `effective-compact`.

```js
mql.addEventListener('change', () => {
  appLayout.navCompact = medium;
});
```

## 2. Flow Java sketch

```java
AppLayout layout = new AppLayout();
layout.addToNavbar(new DrawerToggle());

SideNav nav = new SideNav();
nav.addItem(new SideNavItem("Dashboard", DashboardView.class, VaadinIcon.HOME.create()));
nav.addItem(reports, admin, settings);
layout.addToDrawer(nav);

layout.addToNavStart(brand);              // new
layout.addToNavEnd(notifications, user);  // new
layout.setNavCompact(true);               // new

boolean compact = layout.isEffectiveCompact();  // new, false in the overlay drawer
```

## 3. New public members

### Web component (`vaadin-app-layout`)

| Member                                   | Kind                          |
| ---------------------------------------- | ----------------------------- |
| `navCompact` / `nav-compact`             | property, reflected           |
| `effectiveCompact` / `effective-compact` | read-only property, reflected |
| `nav-start`, `nav-end`                   | slots                         |
| `drawer-scroll`                          | shadow part                   |

Total: 5 new members (2 properties, 2 slots, 1 part).
SideNav `compact` comes from the foundation and is shared by all scenarios.

`effectiveCompact` has no change event yet. Flow needs `effective-compact-changed` to sync `isEffectiveCompact()`.

### Flow (`AppLayout`)

- Required: `addToNavStart(Component...)`, `addToNavEnd(Component...)`, `setNavCompact(boolean)`, `isNavCompact()`, `isEffectiveCompact()`.

Total: 5 required methods. No new class.

### Scope growth of AppLayout

- **Template**: 2 region slots, always rendered in the drawer. A new `[part=drawer-scroll]` wraps the `drawer` slot.
- **State**: `navCompact`, `effectiveCompact`, and a push of `compact` to the slotted side-navs.
- **Coupling**: AppLayout now knows the `vaadin-side-nav` tag. It only finds side-navs that are direct children with a `drawer` slot.
- **Breaking change**: `overflow: auto` moved from `[part=drawer]` to `[part=drawer-scroll]`. Custom drawer styles that relied on the drawer scrolling need a review.
- **No reuse**: the regions and compact mode work only inside AppLayout. A side-nav in a dialog, a card or a custom layout gets none of it.

## 4. Region CSS hook and page selectors

The hook is `vaadin-app-layout[effective-compact]`.
These are the selectors the dev page needed:

```css
vaadin-app-layout[effective-compact] .nav-region-text {
  display: none;
}

vaadin-app-layout:not([effective-compact]) > vaadin-side-nav[slot='drawer'] {
  min-width: 16rem;
}
```

AppLayout base styles own the rest:

- `[part=drawer-scroll]` scrolls between the regions.

## 5. Pros and cons against the context section 5 questions

| Question             | Result in C                                                                                                                    |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| DOM the user writes  | Flattest of all 3: `app-layout > side-nav[slot=drawer] > side-nav-item`, plus 2 region slots. No wrapper to explain.           |
| Where compact lives  | `app-layout[nav-compact]`. The effective value reflects as `effective-compact` on app-layout and as `compact` on the side-nav. |
| SideNav API exposure | None. The user keeps the full SideNav API.                                                                                     |
| Multiple navs        | Works for 2 side-navs in the drawer. Both get `compact` from `effective-compact`.                                              |
| Flow parity cost     | 5 methods on `AppLayout`, no new class.                                                                                        |
| Risk                 | AppLayout scope growth and tag coupling. The features exist only inside AppLayout.                                             |

**Pros**:

- No new element, no new Flow class, and no slot nesting.
- The overlay drawer reuses the existing AppLayout focus trap, `aria-modal` handling and Esc support.

**Cons**:

- AppLayout grows a nav feature set that only makes sense with a side-nav.
- AppLayout depends on the `vaadin-side-nav` tag. A side-nav inside a wrapper element is not found.
- Two writers of side-nav state: AppLayout overwrites `compact` on each slot and overlay change.
- The state follows the slot asynchronously, on `slotchange`.
- The region text CSS needs the `vaadin-app-layout` tag.
- Every side-nav in the drawer slot becomes compact. AppLayout has no rail region, so scenario D cannot put its panel side-nav in the drawer slot directly.

## Results

The old probe and the S6 checklist were not re-run on the rebuilt branch. The numbers below come from the first round. Only drawer and overlay rows remain.

### Probe

`node .omc/research/nav-layout-probe.cjs http://localhost:8773/dev/nav-layout-app-layout.html`: 64 passed, 0 failed, in 3 runs in a row. Not re-run.

### S6 keyboard checklist

Scripted with Playwright keyboard input. Not re-run.

| Row                                                                                                                                        | drawer                      | overlay drawer |
| ------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------- | -------------- |
| Tab reaches each root link, Reports only the toggle, Admin the link then the toggle                                                        | pass (expanded and compact) | pass           |
| <kbd>Enter</kbd> on a toggle opens the popover (overlay: expands inline)                                                                   | pass (compact)              | pass (inline)  |
| <kbd>Esc</kbd> closes the popover and returns focus to the toggle                                                                          | pass (compact)              | not applicable |
| <kbd>Esc</kbd> closes the overlay drawer                                                                                                   | not applicable              | pass           |
| An item with its own `compact` opens a popover, <kbd>Esc</kbd> closes it, the drawer stays open, a second <kbd>Esc</kbd> closes the drawer | not applicable              | pass           |
| A click on a child link closes the popover                                                                                                 | pass (compact)              | not applicable |
| Tab and <kbd>Shift</kbd>+<kbd>Tab</kbd> stay inside the drawer and its regions                                                             | not applicable              | pass           |

### Unit tests

- `yarn test --group app-layout`: 102 passed on the rebuilt branch. There are no known prototype breaks.
- `yarn test --group side-nav`: 88 passed. Not re-run.
- `yarn test --group popover`: 344 passed. Not re-run.

### Aura

Spot check with `?theme=aura` in the drawer: the regions and the nav render correctly. Not re-run.

## Findings

- **Async state**: the side-nav `compact` and app-layout `effective-compact` change on `slotchange` and on overlay changes. Code that reads them in the same task as a slot change may get the old value.
- **`this.$` constraint**: every element with an `id`, the `drawer` slot, the 2 region slots and `[part=drawer-scroll]` render unconditionally.
- **Regions without a side-nav**: `__updateDrawerSize` counts only `[slot=drawer]` children. Region content alone keeps the drawer hidden.
- **Multiple navs**: with `?navs=2`, both side-navs in the drawer get `compact`.
- **Foundation bugs**: none found.
- **Environment**: test port 8793 was held by a 13-day-old web-dev-server from the main checkout. The tests ran on port 8813.
