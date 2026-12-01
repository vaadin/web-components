# Scenario B: NavLayout bundles the nav

`vaadin-nav-layout` renders an internal `vaadin-side-nav` in its shadow root.
The user writes `vaadin-side-nav-item` elements straight into the layout and never touches a side-nav.

- Dev page: `dev/nav-layout-bundled.html`
- Package: `packages/nav-layout`, ported from `origin/proto/rail-nav` `packages/navigation-layout`

Shadow DOM of the layout:

```html
<div part="start"><slot name="start"></slot></div>
<vaadin-scroller part="content" scroll-direction="vertical | horizontal">
  <vaadin-side-nav part="nav" .orientation .compact .onNavigate .location .i18n>
    <span slot="label">{label}</span>
    <slot></slot>
  </vaadin-side-nav>
</vaadin-scroller>
<div part="end"><slot name="end"></slot></div>
```

## 1. DOM the user writes

Drawer:

```html
<vaadin-app-layout>
  <vaadin-nav-layout slot="drawer" compact>
    <div slot="start">Brand</div>
    <vaadin-side-nav-item path="/">Dashboard</vaadin-side-nav-item>
    <vaadin-side-nav-item>
      Reports
      <vaadin-side-nav-item slot="children" path="/reports/sales">Sales</vaadin-side-nav-item>
    </vaadin-side-nav-item>
    <div slot="end">User</div>
  </vaadin-nav-layout>
</vaadin-app-layout>
```

Navbar: the same element with `slot="navbar"` or `slot="navbar-bottom"`.
The layout reads its own `slot` and switches to `orientation="horizontal"`.

Auto: the app owns the breakpoints and moves the same instance.

```js
const query = matchMedia('(width < 1000px)');
query.addEventListener('change', () => {
  navLayout.slot = query.matches ? 'navbar' : 'drawer';
});
```

The overlay drawer needs a `vaadin-drawer-toggle`.
The page adds one to the navbar only while `appLayout.overlay` is true and the layout is in the drawer.

## 2. Flow Java sketch

```java
NavLayout nav = new NavLayout();
nav.addToStart(new Brand());
nav.addItem(new SideNavItem("Dashboard", "/", VaadinIcon.HOME.create()));
SideNavItem reports = new SideNavItem("Reports");
reports.addItem(new SideNavItem("Sales", "/reports/sales"));
nav.addItem(reports);
nav.addToEnd(new UserButton());
nav.setLabel("Main menu");
nav.setI18n(new SideNavI18n().setToggle("Toggle child items"));
nav.setCompact(true);

appLayout.addToDrawer(nav);
// breakpoint: same instance moves
appLayout.addToNavbar(nav);
```

`NavLayout implements HasSideNavItems` forwards these members to the internal side-nav:

- `addItem(SideNavItem...)`
- `addItemAsFirst(SideNavItem)`
- `addItemAtIndex(int, SideNavItem)`
- `getItems()`
- `remove(SideNavItem...)`
- `removeAll()`

## 3. New public members

Web component (`vaadin-nav-layout`):

| Kind                 | Members                                                          | Count |
| -------------------- | ---------------------------------------------------------------- | ----- |
| Own properties       | `compact`, read-only `orientation`, read-only `effectiveCompact` | 3     |
| Forwarded properties | `onNavigate`, `location`, `i18n`, `label`                        | 4     |
| Attributes           | `compact`, `orientation`, `effective-compact`                    | 3     |
| Slots                | `start`, default (items), `end`                                  | 3     |
| Parts                | `start`, `content`, `nav`, `end`                                 | 4     |

The layout also toggles `has-start` and `has-end`. They are styling helpers, not API.

Flow (`NavLayout`):

| Kind                        | Members                                          | Count |
| --------------------------- | ------------------------------------------------ | ----- |
| Regions                     | `addToStart`, `addToEnd`, `remove(Component...)` | 3     |
| Compact                     | `setCompact`, `isCompact`                        | 2     |
| Forwarded `HasSideNavItems` | the 6 methods above                              | 6     |
| Forwarded container         | `setLabel`, `getLabel`, `setI18n`, `getI18n`     | 4     |
| Total                       |                                                  | 15    |

Flow does not use `onNavigate` or `location`. It relies on router anchor interception.

### SideNav members that B hides

The user cannot reach these members of the internal side-nav:

- `collapsible`, `collapsed` and the `collapsed-changed` event
- `noAutoExpand` (see Findings: it cannot be forwarded yet)
- the `label` slot. Only the plain-text `label` property reaches it.
- the 3 parts `label`, `children` and `toggle-button`. `vaadin-nav-layout::part(children)` does not match.
- the 6 CSS properties:
  - `--vaadin-side-nav-child-indent`
  - `--vaadin-side-nav-items-gap`
  - `--vaadin-side-nav-label-color`
  - `--vaadin-side-nav-label-font-size`
  - `--vaadin-side-nav-label-font-weight`
  - `--vaadin-side-nav-label-line-height`

The CSS properties are not really hidden.
Custom properties inherit into the shadow root, so `--vaadin-side-nav-items-gap` set on `vaadin-nav-layout` works.
The parts would need `exportparts` on the internal side-nav.

### Name clashes (context section 4.5)

- **`i18n`**: B forwards `SideNavI18n` (`toggle`). A future NavLayout string, such as a compact toggle label, must merge into the same object.
- **`remove`**: `remove(Component...)` for the regions clashes with `remove(SideNavItem...)` from `HasSideNavItems`.
- **`collapsed` and `drawerOpened`**: SideNav `collapsed` hides the items under the label. B uses `compact` for icon-only mode, so `collapsed` is not forwarded.
- **`label` slot**: SideNav has a `label` slot. NavLayout has region slots. B exposes only a `label` string, so a rich label is lost.

### Item alias cost

Items stay `vaadin-side-nav-item`. A `vaadin-nav-item` alias costs:

- `SideNav.__onClick` matches `localName.includes('side-nav-item')`, so `onNavigate` stops working.
- `sideNavSlotStyles`, the copied nav-layout slot styles and the themes select the item by tag.
- Flow needs a `NavItem` class, and `HasSideNavItems` is typed to `SideNavItem`.

### TopNav swap later

A swap of the internal `vaadin-side-nav` for a `vaadin-top-nav` is feasible for the container.
The user never references the internal element, and the 4 forwarded members can map to a TopNav.
The item tag leaks, though. A TopNav must accept `vaadin-side-nav-item` children, or the alias cost above applies.

## 4. Region CSS hook

Hook: `vaadin-nav-layout[effective-compact]` and `vaadin-nav-layout[orientation='horizontal']`.

Full selectors the page needed:

```css
vaadin-app-layout {
  --vaadin-app-layout-drawer-width: auto;
}

vaadin-nav-layout[slot='drawer']:not([effective-compact]) {
  min-width: 16rem;
}

vaadin-nav-layout[orientation='horizontal'] .nav-end {
  flex-direction: row;
  align-items: center;
}

vaadin-nav-layout[effective-compact] .nav-region-text {
  display: none;
}

vaadin-nav-layout[effective-compact] .nav-end {
  padding-inline: 0;
}

vaadin-nav-layout[effective-compact] .nav-end vaadin-button {
  gap: 0;
}
```

The last 2 rules keep the compact drawer at 66px. Without them it is 86px (see Findings).

## 5. Pros and cons (context section 5)

| Question               | Answer in B                                                                                              |
| ---------------------- | -------------------------------------------------------------------------------------------------------- |
| DOM the user writes    | `app-layout > nav-layout[slot] > side-nav-item`. One element less than A.                                |
| Where compact lives    | `nav-layout[compact]`. The internal side-nav gets `effectiveCompact`. Nobody else writes side-nav state. |
| How orientation is set | nav-layout reads its own `slot`, reflects `orientation` and pushes it to the internal side-nav.          |
| SideNav API exposure   | 4 forwarded web component members and 10 forwarded Flow members. The rest is hidden (see section 3).     |
| Multiple navs          | Not supported. One nav-layout bundles one nav. This is a design gap.                                     |
| Flow parity cost       | 15 `NavLayout` members, 10 of them forwarded. Every new SideNav member needs a forwarding decision.      |
| Risk                   | API divergence from SideNav and the item tag leak.                                                       |

Pros:

- The smallest DOM. The user never decides where a side-nav goes.
- One writer of side-nav state. The user cannot set a conflicting `orientation` or `compact` on the side-nav.
- `role="navigation"` covers only the items. The start and end regions stay outside the landmark.
- The internal nav could become a TopNav later without a change to the container API.

Cons:

- No second nav ("Favorites"). A section label inside the items would need a new item-group API.
- Hidden SideNav features: `collapsible` sections, `noAutoExpand`, a rich label and the parts.
- `sideNavSlotStyles` do not reach the items. NavLayout copies 4 indentation rules (see Findings).
- Every SideNav feature asks "forward it or not", in the web component and in Flow.

## Groups

Team feedback: `label`, `collapsible`, `expanded` and `i18n` describe a group, not the nav.
Today, multiple SideNavs act as groups.

### (a) Forwarded members with groups split out

Only nav-level members stay on NavLayout:

| Layer         | Nav-level, forwarded                                                   | Moves to the group                                     |
| ------------- | ---------------------------------------------------------------------- | ------------------------------------------------------ |
| Web component | `onNavigate`, `location`, maybe `noAutoExpand` (blocked, see Findings) | `label`, `collapsible`, `collapsed`, `i18n`            |
| Flow          | 6 `HasSideNavItems` methods, maybe `setAutoExpand`                     | `setLabel`, `setCollapsible`, `setExpanded`, `setI18n` |

- **Web component**: 3 own plus 2 or 3 forwarded properties, down from 3 own plus 4 forwarded.
- **Flow**: 11 or 12 members, down from 15. These are 3 region, 2 compact and 6 `HasSideNavItems` members, plus maybe `setAutoExpand`.
- `HasSideNavItems` could become a generic `HasNavItems` that `NavLayout` and the group share.

### (b) How B would support groups

**Option 1**: a `vaadin-nav-group` element (Rolf's `NavLayoutItemGroup`), slotted into nav-layout next to the items.

```html
<vaadin-nav-layout slot="drawer">
  <vaadin-side-nav-item path="/">Dashboard</vaadin-side-nav-item>
  <vaadin-nav-group label="Favorites" collapsible>
    <vaadin-side-nav-item path="/starred">Starred</vaadin-side-nav-item>
  </vaadin-nav-group>
</vaadin-nav-layout>
```

A plain `vaadin-side-nav` slotted into the bundled page already behaves as a group (checked on the dev page):

- The internal side-nav takes it into `_items`, because `__updateItems` does not filter by tag.
- The `_items` loop pushes `orientation` and `compact` to it, and it pushes them to its own items.
- In compact mode its label turns into the divider line from F2.
- A click on one of its items reaches the internal side-nav `onNavigate`.

A `vaadin-nav-group` subclass of SideNav would still need:

- `role="group"` with `aria-labelledby`, not the nested `role="navigation"` landmark that the stand-in gets
- a horizontal layout: the label inline, then the items in the same row
- a `noAutoExpand` lookup that finds the group, or an item lookup that follows `assignedSlot`
- its own indentation slot styles, the same 4 rules that nav-layout copies

**Option 2**: a parent-item variant (Jouni), such as `<vaadin-side-nav-item theme="group">` without `path`.

- Discovery needs nothing new. The group is a root item of the internal side-nav.
- The item must opt out of popover mode. Otherwise compact and horizontal turn the group into a popover trigger.
- The item must push `orientation` and `compact` to its children. The side-nav pushes them to root items only.
- The `expanded` toggle can serve as `collapsible`. The label needs a divider look in compact mode.
- The ARIA changes from a toggle button with `aria-expanded` to a labelled group.

Option 1 costs a new element but reuses the SideNav label and collapse logic.
Option 2 adds no element but adds a second mode to the item, which already has 6 popover-mode gates.

### (c) The `?navs=2` design gap

Option 1 removes the gap. "Favorites" becomes a group inside the same nav-layout, in the same scroller and landmark.
The probe check `2 side-navs rendered` still fails unless the adapter reports the group in `sideNavs`.
One `navigation` landmark with 2 groups is arguably better than 2 landmarks.

## S6 manual checklist

Scripted with Playwright keyboard input. The drawer runs at 1280x800, the navbar at 900x800 and the overlay drawer at 600x800.

| Row                                                                                        | Drawer                      | Navbar         | Overlay drawer            |
| ------------------------------------------------------------------------------------------ | --------------------------- | -------------- | ------------------------- |
| Tab reaches root links. Reports: toggle only. Admin: link, then toggle.                    | pass (expanded and compact) | pass           | pass                      |
| <kbd>Enter</kbd> on a toggle opens the popover (overlay: expands inline)                   | pass (compact)              | pass           | pass                      |
| <kbd>Esc</kbd> closes the popover, focus returns to the toggle                             | pass (compact)              | pass           | not applicable            |
| <kbd>Esc</kbd> closes the overlay drawer                                                   | not applicable              | not applicable | pass                      |
| Own `compact` item: popover, <kbd>Esc</kbd> keeps the drawer, 2nd <kbd>Esc</kbd> closes it | not applicable              | not applicable | pass                      |
| A click on a child link closes the popover                                                 | pass (compact)              | pass           | pass (own `compact` item) |
| Tab stays inside the drawer and its regions                                                | not applicable              | not applicable | pass                      |

## Probe

`node .omc/research/nav-layout-probe.cjs http://localhost:8772/dev/nav-layout-bundled.html`: 63 passed, 1 failed, 3 runs in a row.

- **S2b `2 side-navs rendered`**: fails by design. `?navs=2` cannot add a second nav to a bundled layout.
  - The page adds 5 more items to the same nav instead, as the Consensus receipt fallback says.
  - The other S2b checks pass with these items: middle 768px in a 534px region, no drawer scroll.

## Findings

- **F0 works through the nested slot**: the internal side-nav finds the slotted items.
  - The outer `slotchange` reaches the side-nav shadow root, so `__updateItems` runs again.
  - Items added later, such as the `?navs=2` items, show up.
- **`onNavigate` and `location` work across the nested shadow boundary**: a click goes from the item through both slots to the internal `__onClick`.
  - This works for root links and for child links in a compact popover.
  - `location` also works, because the side-nav dispatches a window event.
- **`i18n` reaches the items**: the internal side-nav `_items` loop pushes it to the slotted items.
- **Slot styles miss the items**: the internal side-nav inserts `sideNavSlotStyles` into the nav-layout shadow root.
  - There, `vaadin-side-nav:has(> vaadin-side-nav-item ...)` never matches, because the side-nav child is a `<slot>`.
  - Without the copy, items without an icon lose their indent: Customers at 8px instead of 36px, Roles at 40px instead of 68px.
  - The nav-layout `slotStyles` copy 4 rules: `--_icon-indent: 1` on the host and the 3 item-level `:has()` rules.
  - The label offsets of all 22 items then match a plain side-nav, also inside the compact popover.
  - The item-level rules otherwise arrive only when the page also has a document-level side-nav.
- **`noAutoExpand` cannot be forwarded**: the item looks up `closest('vaadin-side-nav')`, which returns `null` across the shadow boundary.
  - Auto-expand is always on. The lookup must follow `assignedSlot` first.
- **Region padding widens the compact drawer**: the ported 8px region padding, the fixture `.nav-end` padding and the button gap give 86px.
  - The probe limit is 72px. The page zeroes the `.nav-end` padding and the button gap in compact mode, which gives 66px.
  - Region content must shrink itself. The layout does not know what its content is.
- **Sync state for the controls**: the fixture reads the internal side-nav right after `setCompact` and `setPlacement`.
  - With async Lit updates, the controls showed `side-nav compact=false`. `compact` and `orientation` are now `sync: true`.
- **The scroller is a Tab stop**: `vaadin-scroller part="content"` takes focus before the first item when it overflows.
- **Overlay drawer toggle**: the fixture has no `vaadin-drawer-toggle`. The page adds one only in the overlay drawer state.
- **Deviation from the port**: the rail-nav `:host(:has(> [slot=start]))` and `@scope` rules became `has-start` and `has-end` attributes.
  - A `slotchange` listener sets them. Whether Chromium matches `:host(:has())` was not checked.
- **Foundation bugs**: none found.
