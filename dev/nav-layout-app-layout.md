# Scenario C: AppLayout provides the NavLayout features

Branch `proto/nav-layout-app-layout`. Dev page `dev/nav-layout-app-layout.html`.

AppLayout gets 2 region slots and a compact switch. There is no new element.
The user slots a plain `vaadin-side-nav` into AppLayout.
AppLayout reads the slot of the first slotted side-nav and sets the side-nav state.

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

AppLayout renders the regions in the drawer around a new `[part=drawer-scroll]`:

```
[part=drawer]
  <slot name="nav-start">
  [part=drawer-scroll]
    <slot name="drawer">
  <slot name="nav-end">
```

### Navbar

The same DOM, with `slot="navbar"` on the side-nav.
AppLayout moves the regions into the top navbar, around the `navbar` slot:

```
[part=navbar navbar-top]
  <slot name="nav-start">
  <slot name="navbar">      (drawer toggle, side-nav)
  <slot name="nav-end">
```

With `slot="navbar-bottom"` on the side-nav, the side-nav goes to the bottom navbar.
The regions stay in the top navbar.

### Auto

The DOM does not change. The app owns the breakpoints.
It moves the same side-nav instance with `sideNav.slot = ...` and sets `appLayout.navCompact`.
AppLayout derives `nav-placement`, the side-nav `orientation`, and `effective-compact`.

```js
mql.addEventListener('change', () => {
  sideNav.slot = wide ? 'drawer' : 'navbar';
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

// App-owned breakpoint: move the same instance
layout.addToNavbar(nav);  // horizontal, regions move to the navbar
layout.addToDrawer(nav);  // vertical again

boolean compact = layout.isEffectiveCompact();  // new, false in the overlay drawer
```

Flow has no API for an explicit bottom navbar. `addToNavbar(true, nav)` uses the `touch-optimized` slot.
That slot moves to the bottom only on coarse-pointer devices.
An explicit bottom placement needs `nav.getElement().setAttribute("slot", "navbar-bottom")` or a new method.

## 3. New public members

### Web component (`vaadin-app-layout`)

| Member                                   | Kind                                                   |
| ---------------------------------------- | ------------------------------------------------------ |
| `navCompact` / `nav-compact`             | property, reflected                                    |
| `effectiveCompact` / `effective-compact` | read-only property, reflected                          |
| `nav-placement`                          | state attribute: `drawer`, `navbar` or `navbar-bottom` |
| `nav-start`, `nav-end`                   | slots                                                  |
| `drawer-scroll`                          | shadow part                                            |

Total: 6 new members (2 properties, 1 state attribute, 2 slots, 1 part).
SideNav `orientation` and `compact` come from the foundation and are shared by all scenarios.

`effectiveCompact` has no change event yet. Flow needs `effective-compact-changed` to sync `isEffectiveCompact()`.

### Flow (`AppLayout`)

- Required: `addToNavStart(Component...)`, `addToNavEnd(Component...)`, `setNavCompact(boolean)`, `isNavCompact()`, `isEffectiveCompact()`.
- Optional: `getNavPlacement()`, and an explicit `addToNavbarBottom(Component...)`.

Total: 5 required methods, 2 optional. No new class.

### Scope growth of AppLayout

- **Template**: 2 conditional region slots, rendered once each, in the drawer or in the top navbar. A new `[part=drawer-scroll]` wraps the `drawer` slot.
- **State**: `_navPlacement`, `navCompact`, `effectiveCompact`, and a push of `orientation` and `compact` to the slotted side-navs.
- **Coupling**: AppLayout now knows the `vaadin-side-nav` tag. It only finds side-navs that are direct children with a `drawer`, `navbar` or `navbar-bottom` slot.
- **Breaking change**: `overflow: auto` moved from `[part=drawer]` to `[part=drawer-scroll]`. Custom drawer styles that relied on the drawer scrolling need a review.
- **No reuse**: the regions, compact mode and placement logic work only inside AppLayout. A side-nav in a dialog, a card or a custom layout gets none of it.

## 4. Region CSS hook and page selectors

The hook is `vaadin-app-layout[effective-compact]`. The page also needs `nav-placement`.
These are the selectors the dev page needed:

```css
vaadin-app-layout[effective-compact] .nav-region-text {
  display: none;
}

vaadin-app-layout[nav-placement='drawer']:not([effective-compact]) > vaadin-side-nav[slot='drawer'] {
  min-width: 16rem;
}

vaadin-app-layout[nav-placement^='navbar'] > .nav-end {
  flex-direction: row;
  align-items: center;
}

/* No drawer content in the navbar placements */
vaadin-app-layout:not([nav-placement='drawer']) > vaadin-drawer-toggle {
  display: none;
}
```

AppLayout base styles own the rest:

- `[part=drawer-scroll]` scrolls between the regions.
- `::slotted(vaadin-side-nav[slot=navbar])` and `[slot=navbar-bottom]` get `flex: 1`, `min-width: 0` and `overflow-x: auto`.

## 5. Pros and cons against the context section 5 questions

| Question               | Result in C                                                                                                                    |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| DOM the user writes    | Flattest of all 3: `app-layout > side-nav[slot=drawer] > side-nav-item`, plus 2 region slots. No wrapper to explain.           |
| Where compact lives    | `app-layout[nav-compact]`. The effective value reflects as `effective-compact` on app-layout and as `compact` on the side-nav. |
| How orientation is set | AppLayout reads the side-nav slot and sets `orientation`. The user writes only `slot`.                                         |
| SideNav API exposure   | None. The user keeps the full SideNav API.                                                                                     |
| Multiple navs          | Works for 2 side-navs in the drawer. Placement and `effective-compact` follow the first side-nav only.                         |
| Flow parity cost       | 5 methods on `AppLayout`, no new class. Explicit bottom placement has no Flow API.                                             |
| Risk                   | AppLayout scope growth and tag coupling. The features exist only inside AppLayout.                                             |

**Pros**:

- No new element, no new Flow class, and no slot nesting.
- One side-nav instance moves between slots with a plain `slot` change. Its items keep their state.
- The regions move with the side-nav. The probe found no state loss after each placement change.
- The overlay drawer reuses the existing AppLayout focus trap, `aria-modal` handling and Esc support.

**Cons**:

- AppLayout grows a nav feature set that only makes sense with a side-nav.
- AppLayout depends on the `vaadin-side-nav` tag. A side-nav inside a wrapper element is not found.
- Two writers of side-nav state: AppLayout overwrites `orientation` and `compact` on each slot and overlay change.
- The state follows the slot asynchronously, on `slotchange`.
- The region text CSS needs the `vaadin-app-layout` tag, and the page needs `nav-placement` selectors for the layout of the regions.

## Results

### Probe

`node .omc/research/nav-layout-probe.cjs http://localhost:8773/dev/nav-layout-app-layout.html`: 64 passed, 0 failed, in 3 runs in a row.

### S6 keyboard checklist

Scripted with Playwright keyboard input.

| Row                                                                                                                                        | drawer                      | navbar         | overlay drawer |
| ------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------- | -------------- | -------------- |
| Tab reaches each root link, Reports only the toggle, Admin the link then the toggle                                                        | pass (expanded and compact) | pass           | pass           |
| <kbd>Enter</kbd> on a toggle opens the popover (overlay: expands inline)                                                                   | pass (compact)              | pass           | pass (inline)  |
| <kbd>Esc</kbd> closes the popover and returns focus to the toggle                                                                          | pass (compact)              | pass           | not applicable |
| <kbd>Esc</kbd> closes the overlay drawer                                                                                                   | not applicable              | not applicable | pass           |
| An item with its own `compact` opens a popover, <kbd>Esc</kbd> closes it, the drawer stays open, a second <kbd>Esc</kbd> closes the drawer | not applicable              | not applicable | pass           |
| A click on a child link closes the popover                                                                                                 | pass (compact)              | pass           | not applicable |
| Tab and <kbd>Shift</kbd>+<kbd>Tab</kbd> stay inside the drawer and its regions                                                             | not applicable              | not applicable | pass           |

### Unit tests

- `yarn test --group app-layout`: 102 passed after C1, and 102 passed after C2. There are no known prototype breaks.
- `yarn test --group side-nav`: 88 passed.
- `yarn test --group popover`: 344 passed.

### Aura

Spot check with `?theme=aura` in the drawer and navbar placements: the regions and the nav render correctly.

## Findings

- **Async state**: after `sideNav.slot = 'navbar'`, the side-nav `orientation` and app-layout `nav-placement` change only on `slotchange`. Code that reads them in the same task gets the old value. The shared controls output shows a stale `orientation` until the next sync. The probe waits, so it passes.
- **Region slot re-render**: `_navPlacement` is reactive state. A placement change removes the region slots from one container and renders them in the other. The new slots need their own `slotchange` handlers, and a `_navPlacement` observer re-runs the navbar and drawer slot handlers after the render. Without them, the top navbar keeps a stale `hidden` state.
- **`this.$` constraint**: every element with an `id`, the `drawer` slot and `[part=drawer-scroll]` render unconditionally. Only the 2 region slots are conditional.
- **Drawer toggle**: in the navbar placements the drawer is empty and AppLayout hides it. The drawer toggle stays visible, so the page hides it with a `nav-placement` selector.
- **`has-navbar`**: it still checks only `[slot=navbar]`. In the `navbar-bottom` placement, the top navbar shows the regions, but `has-navbar` is not set. The safe-area inset rule for the drawer then does not apply. This is a known gap.
- **Regions without a side-nav**: `__updateDrawerSize` counts only `[slot=drawer]` children. Region content alone keeps the drawer hidden.
- **Multiple navs**: the adapter moves both side-navs on a placement change. Each side-nav gets the orientation of its own slot. `effective-compact` follows the first side-nav.
- **Flow bottom placement**: `addToNavbar(true, nav)` maps to the `touch-optimized` slot, which moves to the bottom only on coarse-pointer devices. Explicit `navbar-bottom` needs a new Flow method.
- **Foundation bugs**: none found.
- **Environment**: test port 8793 was held by a 13-day-old web-dev-server from the main checkout. The tests ran on port 8813.

## Deviations from the plan

- The navbar-bottom parts are complete. Nothing was cut.
- C2 changed only the mixin. It needed no base style change.
- The horizontal nav rule also covers `::slotted(vaadin-side-nav[slot=navbar-bottom])`, so the bottom bar scrolls too.
- With `?navs=2`, `setPlacement` moves both side-navs, so the favorites nav does not stay alone in the drawer.
