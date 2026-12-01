# NavLayout scenario A: separate layout

`<vaadin-nav-layout>` is its own layout. The user slots a `<vaadin-side-nav>` into its default slot.
Dev page: `dev/nav-layout-separate.html`. Branch: `proto/nav-layout-separate`.

## 1. DOM the user writes

### Drawer

```html
<vaadin-app-layout>
  <vaadin-nav-layout slot="drawer" compact>
    <div slot="start">Brand</div>
    <vaadin-side-nav>
      <vaadin-side-nav-item path="/inbox">Inbox</vaadin-side-nav-item>
      ...
    </vaadin-side-nav>
    <vaadin-side-nav class="favorites">...</vaadin-side-nav>
    <div slot="end">User menu</div>
  </vaadin-nav-layout>
</vaadin-app-layout>
```

Nav-layout reflects `orientation="vertical"`. It also reflects `effective-compact` while `compact` is set and the drawer is not an overlay.

### Navbar

```html
<vaadin-app-layout>
  <vaadin-nav-layout slot="navbar"> ...same children... </vaadin-nav-layout>
</vaadin-app-layout>
```

Only the `slot` changes. Nav-layout reflects `orientation="horizontal"` and pushes it to each slotted side-nav.
The same applies to `slot="navbar-bottom"`.

### Auto (app-owned breakpoints)

```js
const navLayout = document.querySelector('vaadin-nav-layout');
const states = [
  { query: '(width > 1280px)', slot: 'drawer', compact: false },
  { query: '(1000px <= width <= 1280px)', slot: 'drawer', compact: true },
  { query: '(600px <= width < 1000px)', slot: 'navbar', compact: false },
  { query: '(width < 600px)', slot: 'navbar-bottom', compact: true },
];
const apply = () => {
  const state = states.find((s) => matchMedia(s.query).matches);
  navLayout.slot = state.slot;
  navLayout.compact = state.compact;
};
states.forEach((s) => matchMedia(s.query).addEventListener('change', apply));
apply();
```

The nav-layout instance never changes. Only its `slot` attribute and `compact` property change.

## 2. Flow sketch

```java
SideNav sideNav = new SideNav();
sideNav.addItem(new SideNavItem("Dashboard", DashboardView.class, VaadinIcon.HOME.create()));
sideNav.addItem(new SideNavItem("Inbox", InboxView.class, VaadinIcon.ENVELOPE.create()));

SideNav favorites = new SideNav("Favorites");
favorites.addItem(new SideNavItem("Starred", StarredView.class, VaadinIcon.STAR.create()));

NavLayout navLayout = new NavLayout();
navLayout.addToStart(brand);
navLayout.add(sideNav, favorites);
navLayout.addToEnd(notificationsButton, userButton);
navLayout.setCompact(true);

AppLayout appLayout = new AppLayout();
appLayout.addToDrawer(navLayout);

// Move the same instance to the navbar: AppLayout rewrites its slot
appLayout.addToNavbar(navLayout);
```

Notes:

- `NavLayout implements HasComponents`, so `add(sideNav)` is the default slot.
- Orientation needs no Flow API. The client derives it from the slot that `AppLayout` sets.
- A slot that starts with `navbar` gives `horizontal`. A `navbar touch-optimized` slot value also maps to `horizontal`.
- `effectiveCompact` stays client side. Flow does not need a getter for it.

## 3. New public members

### Web component

| Kind             | Members                                                                               | Count   |
| ---------------- | ------------------------------------------------------------------------------------- | ------- |
| Properties       | `compact` (read and write), `orientation` (read-only), `effectiveCompact` (read-only) | 3       |
| State attributes | `compact`, `orientation`, `effective-compact` (mirror the properties)                 | 0 extra |
| Slots            | `start`, default, `end`                                                               | 3       |
| Parts            | `start`, `content`, `end`                                                             | 3       |
| Total            |                                                                                       | 9       |

The foundation adds `orientation` and `compact` to `vaadin-side-nav` for all 3 scenarios. This table does not count them.

### Flow

| Member                                                   | Count |
| -------------------------------------------------------- | ----- |
| `NavLayout()` and `NavLayout(Component...)` constructors | 2     |
| `addToStart(Component...)`, `addToEnd(Component...)`     | 2     |
| `setCompact(boolean)`, `isCompact()`                     | 2     |
| Total new members                                        | 6     |

`add` and `remove` come from `HasComponents`. `SideNav` and `AppLayout` get no new Flow API in this scenario.

## 4. Region CSS hook and page selectors

**Hook**: `vaadin-nav-layout[effective-compact]`. Region content must name the nav-layout tag.

The page needs these exact selectors:

```css
vaadin-app-layout {
  --vaadin-app-layout-drawer-width: auto;
}

vaadin-nav-layout[slot='drawer']:not([effective-compact]) {
  min-width: 16rem;
}

vaadin-nav-layout[effective-compact] .nav-region-text {
  display: none;
}

/* The end region sets the rail width: shrink its buttons to icon size */
vaadin-nav-layout[effective-compact] .nav-end vaadin-button {
  --vaadin-button-gap: 0;
  --vaadin-avatar-size: var(--vaadin-icon-size, 1lh);
}

vaadin-nav-layout[orientation='horizontal'] .nav-end {
  flex-direction: row;
  align-items: center;
}
```

The page also adds a `vaadin-drawer-toggle` only while the nav is in the drawer and app-layout is in overlay mode.
A toggle in the `navbar` slot would show the top navbar in every other placement.

## 5. Pros and cons against context section 5

| Question               | Result in A                                                                                         |
| ---------------------- | --------------------------------------------------------------------------------------------------- |
| DOM the user writes    | `app-layout > nav-layout[slot=drawer] > side-nav > side-nav-item`. One more level than C.           |
| Where compact lives    | `nav-layout[compact]`. Nav-layout writes the effective value to each slotted side-nav as `compact`. |
| How orientation is set | Nav-layout reads its own `slot`. No user code.                                                      |
| SideNav API exposure   | None. The user keeps the full SideNav API.                                                          |
| Multiple navs          | Natural. 2 side-navs in one nav-layout get the same state. They share one row in the navbar.        |
| Flow parity cost       | Low. A new `NavLayout` class with 6 members.                                                        |
| Risk                   | Slot nesting looks odd. 2 writers of side-nav state.                                                |

### Pros

- Small, self-contained API. The member count is the lowest of the layouts that add an element.
- The user keeps the whole SideNav API, including `label`, `collapsible`, `onNavigate` and `location`.
- Multiple navs and non-nav middle content (a search field, a heading) work without design work.
- One instance moves between `drawer`, `navbar` and `navbar-bottom` by changing only `slot`.
- AppLayout stays unchanged. NavLayout could also work outside AppLayout, in a plain split layout.

### Cons

- **Two writers**: the user can set `sideNav.compact` or `sideNav.orientation`. Nav-layout also writes both.
  - A user write sticks until the next nav-layout push. A push happens on a slot change, a compact change, an overlay change or a `slotchange`.
  - Checked on the dev page: `sideNav.compact = true` in an expanded drawer stays `true`. After a move to the navbar, it is silently `false` again.
  - `sideNav.orientation = 'horizontal'` in the drawer also stays until the next push.
- **Why must I slot SideNav?**: the user must create and slot a SideNav. NavLayout alone renders no items.
  - The reason: NavLayout is a layout. It owns the regions, the middle scroller, placement and compact state. SideNav owns items, selection and navigation.
  - Keeping them apart avoids forwarding SideNav members. With groups split out, scenario B forwards 6 or 7 Flow members (see the comparison).
  - The cost is 1 more element in the DOM and 1 more object in Java.
- **Coupling to AppLayout**: nav-layout looks up `closest('vaadin-app-layout')` on connect and reads its `overlay`. Outside AppLayout, the overlay rule does not apply.
- Region CSS must name `vaadin-nav-layout`. A brand or user menu in the regions cannot adapt without a page selector.

## 6. S0 to S6 results

Probe: `node .omc/research/nav-layout-probe.cjs http://localhost:8771/dev/nav-layout-separate.html`.
S0 to S5 pass 64 of 64 in 3 runs in a row, in Chromium.

### S6 keyboard checklist

Scripted with Playwright keyboard input (Tab, Enter, Esc) and mouse clicks for child links.
The overlay drawer was opened with a click on the drawer toggle at 600x800.

| Row                                                                                          | Drawer, compact | Drawer, expanded      | Navbar         | Overlay drawer             |
| -------------------------------------------------------------------------------------------- | --------------- | --------------------- | -------------- | -------------------------- |
| 1. Tab reaches each root link. "Reports" only has its toggle. "Admin" has link, then toggle. | pass            | pass                  | pass           | pass                       |
| 2. Enter on a toggle opens the popover, or expands inline in the overlay drawer              | pass            | pass (expands inline) | pass           | pass (expands inline)      |
| 3. Esc closes the popover and focus returns to the toggle                                    | pass            | not applicable        | pass           | not applicable (see row 5) |
| 4. Esc closes the overlay drawer                                                             | not applicable  | not applicable        | not applicable | pass                       |
| 5. Own-compact item: popover, Esc keeps the drawer open, second Esc closes it                | not applicable  | not applicable        | not applicable | pass                       |
| 6. A click on a child link closes the popover                                                | pass            | not applicable        | pass           | pass (own-compact "Admin") |
| 7. Tab stays inside the overlay drawer and its regions                                       | not applicable  | not applicable        | not applicable | pass                       |

Extra tab stops seen in row 1:

- the nav-layout `vaadin-scroller` (`[part=content]`) before the first item, in every placement
- the app-layout `[part=drawer]` ("Drawer") in the overlay drawer cycle

## Findings

- **Rail width comes from the end region**: the first probe run measured an 86px compact rail (limit 72px).
  - A button with a hidden label keeps the 8px label gap. The default avatar is 36px wide.
  - The nav-layout scroller and both region parts add 8px of inline padding on each side.
  - The page fix shrinks end-region buttons under `[effective-compact]`. The rail is then 66px.
- **The scroller is a tab stop**: `vaadin-scroller` always has `tabindex="0"`. The ported rail-nav markup keeps it.
  - `tabindex="-1"` on the scroller is not a fix. A shadow host with a negative `tabindex` drops all slotted items from sequential focus.
  - A real fix needs a scroller option to skip the tab stop when its content is focusable.
- **Stacked navs in the navbar**: with 2 side-navs, the navbar showed 2 rows.
  - A2 makes the default slot a flex row in `horizontal` orientation. The second nav then scrolls into view.
- **Two writers**: confirmed on the dev page, see the cons above.
- **Fixture output is stale on load**: the controls line shows `orientation=undefined` until the first control change.
  - Nav-layout pushes state in `updated` after its first render. `renderControls` reads it before that render.
  - This is cosmetic and is not a foundation bug.
- **Drawer toggle is app code**: the app must add and remove the toggle per placement, or the top navbar shows an empty bar.
- **No foundation bugs found.** The `side-nav`, `app-layout` and `popover` unit test groups pass.
