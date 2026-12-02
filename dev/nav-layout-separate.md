# NavLayout scenario A: separate layout

`<vaadin-nav-layout>` is its own layout. The user slots a `<vaadin-side-nav>` into its default slot.
Dev page: `dev/nav-layout-separate.html`. Branch: `proto/nav-layout-separate`.
Horizontal placements (navbar and navbar-bottom) are out of scope for this round.
Side-nav `compact` comes from the foundation branch `feat/side-nav-compact`, not from a prototype commit.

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

Nav-layout reflects `effective-compact` while `compact` is set and the drawer is not an overlay.

### Auto (app-owned breakpoints)

```js
const navLayout = document.querySelector('vaadin-nav-layout');
const states = [
  { query: '(width > 1280px)', compact: false },
  { query: '(width <= 1280px)', compact: true },
];
const apply = () => {
  const state = states.find((s) => matchMedia(s.query).matches);
  navLayout.compact = state.compact;
};
states.forEach((s) => matchMedia(s.query).addEventListener('change', apply));
apply();
```

The nav-layout instance never changes. Only its `compact` property changes.
Below 800px, the app-layout overlay drawer shows the full nav.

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
```

Notes:

- `NavLayout implements HasComponents`, so `add(sideNav)` is the default slot.
- `effectiveCompact` stays client side. Flow does not need a getter for it.

## 3. New public members

### Web component

| Kind             | Members                                                    | Count   |
| ---------------- | ---------------------------------------------------------- | ------- |
| Properties       | `compact` (read and write), `effectiveCompact` (read-only) | 2       |
| State attributes | `compact`, `effective-compact` (mirror the properties)     | 0 extra |
| Slots            | `start`, default, `end`                                    | 3       |
| Parts            | `start`, `content`, `end`                                  | 3       |
| Total            |                                                            | 8       |

The foundation adds `compact` to `vaadin-side-nav` for all scenarios. This table does not count it.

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
```

The page also adds a `vaadin-drawer-toggle` only while app-layout is in overlay mode.
A toggle in the `navbar` slot would show the top navbar, so the page removes it in every other state.

## 5. Pros and cons against context section 5

| Question             | Result in A                                                                                         |
| -------------------- | --------------------------------------------------------------------------------------------------- |
| DOM the user writes  | `app-layout > nav-layout[slot=drawer] > side-nav > side-nav-item`. One more level than C.           |
| Where compact lives  | `nav-layout[compact]`. Nav-layout writes the effective value to each slotted side-nav as `compact`. |
| SideNav API exposure | None. The user keeps the full SideNav API.                                                          |
| Multiple navs        | Natural. 2 side-navs in one nav-layout get the same state.                                          |
| Flow parity cost     | Low. A new `NavLayout` class with 6 members.                                                        |
| Risk                 | Slot nesting looks odd. 2 writers of side-nav state.                                                |

### Pros

- Small, self-contained API. The member count is the lowest of the layouts that add an element.
- The user keeps the whole SideNav API, including `label`, `collapsible`, `onNavigate` and `location`.
- Multiple navs and non-nav middle content (a search field, a heading) work without design work.
- AppLayout stays unchanged. NavLayout could also work outside AppLayout, in a plain split layout.

### Cons

- **Two writers**: the user can set `sideNav.compact`. Nav-layout also writes it.
  - A user write sticks until the next nav-layout push. A push happens on a slot change, a compact change, an overlay change or a `slotchange`.
  - Checked on the dev page in the first round: `sideNav.compact = true` in an expanded drawer stays `true`. This was not re-run.
- **Why must I slot SideNav?**: the user must create and slot a SideNav. NavLayout alone renders no items.
  - The reason: NavLayout is a layout. It owns the regions, the middle scroller and compact state. SideNav owns items, selection and navigation.
  - Keeping them apart avoids forwarding SideNav members. With groups split out, scenario B forwards 6 or 7 Flow members (see the comparison).
  - The cost is 1 more element in the DOM and 1 more object in Java.
- **Coupling to AppLayout**: nav-layout looks up `closest('vaadin-app-layout')` on connect and reads its `overlay`. Outside AppLayout, the overlay rule does not apply.
- Region CSS must name `vaadin-nav-layout`. A brand or user menu in the regions cannot adapt without a page selector.
- **Compact reaches every slotted side-nav**: nav-layout pushes `effectiveCompact` to each slotted `vaadin-side-nav`.
  - A side-nav that must stay expanded cannot live inside nav-layout. It becomes compact.
  - Scenario D (rail and section panel) needs this. The rail is compact, but the panel side-nav is not.
  - The rail-panel page avoids the problem because it does not use nav-layout.
  - A fix needs an opt-out on the side-nav, or a push to selected side-navs only.

## 6. Probe results

The first-round probe was not re-run on the new branch.
Probe: `node .omc/research/nav-layout-probe.cjs http://localhost:8771/dev/nav-layout-separate.html`.
First round: S0 to S5 passed 64 of 64 in 3 runs in a row, in Chromium.
S2 (horizontal) is out of scope now. S2b, S4 and S6 were not re-run.

### Checks on the new branch

Measured in Chromium, Aura, at 1280x800.

| Check                                    | Result           |
| ---------------------------------------- | ---------------- |
| Console errors                           | 0                |
| Expanded drawer width                    | 264px            |
| Compact drawer width                     | 70px             |
| Root items compact                       | 14 of 14         |
| Letter item width equals icon item width | 46px = 46px      |
| "Reports" popover on hover               | opens, `end-top` |
| Overlay drawer at 600px                  | not compact      |

### S6 keyboard checklist

First round, not re-run. Scripted with Playwright keyboard input (Tab, Enter, Esc) and mouse clicks for child links.
The overlay drawer was opened with a click on the drawer toggle at 600x800.

| Row                                                                                          | Drawer, compact | Drawer, expanded      | Overlay drawer             |
| -------------------------------------------------------------------------------------------- | --------------- | --------------------- | -------------------------- |
| 1. Tab reaches each root link. "Reports" only has its toggle. "Admin" has link, then toggle. | pass            | pass                  | pass                       |
| 2. Enter on a toggle opens the popover, or expands inline in the overlay drawer              | pass            | pass (expands inline) | pass (expands inline)      |
| 3. Esc closes the popover and focus returns to the toggle                                    | pass            | not applicable        | not applicable (see row 5) |
| 4. Esc closes the overlay drawer                                                             | not applicable  | not applicable        | pass                       |
| 5. Own-compact item: popover, Esc keeps the drawer open, second Esc closes it                | not applicable  | not applicable        | pass                       |
| 6. A click on a child link closes the popover                                                | pass            | not applicable        | pass (own-compact "Admin") |
| 7. Tab stays inside the overlay drawer and its regions                                       | not applicable  | not applicable        | pass                       |

Extra tab stops seen in row 1:

- the nav-layout `vaadin-scroller` (`[part=content]`) before the first item
- the app-layout `[part=drawer]` ("Drawer") in the overlay drawer cycle

## Findings

First-round findings. The new compact drawer measures 70px.

- **Rail width comes from the end region**: the first probe run measured an 86px compact rail (limit 72px).
  - A button with a hidden label keeps the 8px label gap. The default avatar is 36px wide.
  - The nav-layout scroller and both region parts add 8px of inline padding on each side.
  - The page fix shrinks end-region buttons under `[effective-compact]`. The rail is then 66px.
- **The scroller is a tab stop**: `vaadin-scroller` always has `tabindex="0"`. The ported rail-nav markup keeps it.
  - `tabindex="-1"` on the scroller is not a fix. A shadow host with a negative `tabindex` drops all slotted items from sequential focus.
  - A real fix needs a scroller option to skip the tab stop when its content is focusable.
- **Two writers**: confirmed on the dev page, see the cons above.
- **Compact reaches every slotted side-nav**: found while building scenario D, see the cons above.
- **Drawer toggle is app code**: the app must add and remove the toggle when the overlay state changes, or the top navbar shows an empty bar.
- **No foundation bugs found.** The `side-nav`, `app-layout` and `popover` unit test groups passed in the first round.
