# NavLayout prototype comparison

Input for the status check on Friday 2026-12-04.
It compares 3 ways to add navigation layout features to AppLayout, and a fourth scenario from a design.
Horizontal placements are out of scope for this round.

- Deck: https://claude.ai/artifact/PNt8mKxuH37V2VLfSExQmE
- Live demos, one per scenario: see the table below. The A, B and C pages take `?compact=true`, `?auto=true` and `?navs=2`.

## Branches and dev pages

| Scenario                  | Branch                        | Dev page                         | Sketch                         | Live demo                                         |
| ------------------------- | ----------------------------- | -------------------------------- | ------------------------------ | ------------------------------------------------- |
| A. Separate layout        | `proto/nav-layout-separate`   | `dev/nav-layout-separate.html`   | `dev/nav-layout-separate.md`   | https://separate--nav-layout-proto.netlify.app/   |
| B. Bundled nav            | `proto/nav-layout-bundled`    | `dev/nav-layout-bundled.html`    | `dev/nav-layout-bundled.md`    | https://bundled--nav-layout-proto.netlify.app/    |
| C. AppLayout              | `proto/nav-layout-app-layout` | `dev/nav-layout-app-layout.html` | `dev/nav-layout-app-layout.md` | https://app-layout--nav-layout-proto.netlify.app/ |
| D. Rail and section panel | `proto/nav-layout-rail-panel` | `dev/nav-layout-rail-panel.html` | none                           | https://rail-panel--nav-layout-proto.netlify.app/ |

All 4 branches build on `proto/nav-layout-foundation`.
The foundation starts from `feat/side-nav-compact`, the side-nav branch for the production PRs:

- Side-nav `compact` applies to root items only. A compact item shows its prefix icon, and the label stays in the accessibility tree.
- A compact item without a prefix shows the first letter of its label.
- A compact item without children gets an automatic label tooltip. A slotted tooltip replaces it.
- A compact parent item shows its children in a `vaadin-popover` at `end-top`. Hover or click opens it. The parent link moves into the popover header.

The foundation adds 4 prototype commits on top:

- Side-nav finds items slotted through a `<slot>`.
- Esc in a popover no longer closes the overlay drawer.
- The first letter item is now based on `compact` alone. It gets the label tooltip.
- Shared dev fixtures with the same 14 items, regions and controls on the A, B and C pages.

Every A, B and C page has the same controls: compact, auto mode and 2 navs.
Auto mode has 2 states: compact at 1280px and below, expanded above.
Below 800px, the app-layout overlay drawer shows the full nav.

## Questions and findings

| Question                  | A. Separate                                                       | B. Bundled                                             | C. AppLayout                                                                               | D. Rail and panel                                                  |
| ------------------------- | ----------------------------------------------------------------- | ------------------------------------------------------ | ------------------------------------------------------------------------------------------ | ------------------------------------------------------------------ |
| DOM the user writes       | `app-layout > nav-layout[slot=drawer] > side-nav > side-nav-item` | `app-layout > nav-layout[slot=drawer] > side-nav-item` | `app-layout > side-nav[slot=drawer] > side-nav-item`, plus `nav-start` and `nav-end` slots | `app-layout > div[slot=drawer]` with the rail side-navs and a dock |
| Where compact lives       | `nav-layout[compact]`                                             | `nav-layout[compact]`                                  | `app-layout[nav-compact]`                                                                  | `compact` on each rail side-nav, set by the app                    |
| How the nav is found      | direct `vaadin-side-nav` children of the default slot             | the internal side-nav                                  | direct `vaadin-side-nav[slot="drawer"]` children of app-layout                             | not found: the app holds the references                            |
| Writers of side-nav state | user and nav-layout                                               | nav-layout only                                        | user and app-layout                                                                        | app only                                                           |
| SideNav API exposure      | full SideNav API                                                  | 4 forwarded members, the rest hidden                   | full SideNav API                                                                           | full SideNav API                                                   |
| Multiple navs             | 2 side-navs in one nav-layout                                     | not supported without a group element                  | 2 side-navs in the drawer, both compact                                                    | 2 rail side-navs and 1 panel side-nav                              |
| Second level              | per-item popover                                                  | per-item popover                                       | per-item popover                                                                           | one shared panel with custom content                               |
| Region CSS hook           | `vaadin-nav-layout[effective-compact]`                            | `vaadin-nav-layout[effective-compact]`                 | `vaadin-app-layout[effective-compact]`                                                     | app CSS                                                            |
| Reuse outside AppLayout   | yes, except the overlay rule                                      | yes, except the overlay rule                           | no                                                                                         | the rail and the panel yes, the dock no                            |
| Main risk                 | wrappers lose state, 2 writers                                    | sealed internal side-nav                               | implicit coupling, no reuse                                                                | about 150 lines of app code, no keyboard access                    |

## Results

Measured on the new branches in Chromium, Aura, 1280 by 800.
D has no measured results. Its findings are in its own section.

| Check                                       | A                | B                | C                                           |
| ------------------------------------------- | ---------------- | ---------------- | ------------------------------------------- |
| Console errors                              | 0                | 0                | 0                                           |
| Expanded drawer width                       | 264px            | 264px            | 264px                                       |
| Compact drawer width                        | 70px             | 74px             | 74px, with `?navs=2` both side-navs compact |
| Root items compact                          | 14 of 14         | 14 of 14         | 14 of 14                                    |
| Letter item width equals icon item width    | 46px = 46px      | 50px = 50px      | 51px = 51px                                 |
| "Reports" popover on hover                  | opens, `end-top` | opens, `end-top` | opens, `end-top`                            |
| Overlay drawer at 600px                     | not compact      | not compact      | not compact                                 |
| S2b vertical scrolling of the middle region | not re-run       | not re-run       | not re-run                                  |
| S4 auto mode keeps one nav instance         | not re-run       | not re-run       | not re-run                                  |
| S6 keyboard checklist                       | not re-run       | not re-run       | not re-run                                  |
| Unit tests: `yarn test --group app-layout`  | not run          | not run          | pass, 102 tests                             |

Notes:

- The first-round probe was not re-run. The checks above were measured by hand.
- The first-round S2 check covered the horizontal navbar. It is out of scope now.
- In the first round, B failed S2b: 1 side-nav rendered for `?navs=2`. One nav-layout bundles one nav, so the gap is expected.
- The first-round probe limit for the compact drawer was 72px, set for base styles. In Aura, B and C measure 74px.

## Scenario D: rail and section panel

Jouni (designer) shared a recording of a design he wants to build from the same building blocks:

- **Rail**: a vertical icon rail, always visible, with one icon per top-level section. Some sections, such as Home, have no sub-pages.
- **Section panel**: a header with the section name and a pin button, the section's pages, and custom content such as an "Add Person" action. The panel holds more than the child items of a rail item.
- **Unpinned**: hovering a rail icon opens the panel over the content, full height, with no backdrop. Moving along the rail swaps the panel content with no delay. A click on a page link closes it. Moving the mouse away also closes it. The page shows a breadcrumb.
- **Pinned**: the same panel docks as the drawer and pushes the content. Hovering another rail icon previews that section in the docked panel. A section without pages hides the docked panel.
- **No rail tooltips**: hovering a rail icon opens the panel instead.

In Slack, Rolf called the dockable second-level overlay "a very nice pattern".
Jouni stressed that the second-level menu can contain custom content.
Rolf asked if normal SideNav popovers would need to support custom content too. Jouni had not considered that.

The dev page uses only existing building blocks, with no component changes:

- The `vaadin-app-layout` drawer has `--vaadin-app-layout-drawer-width: auto`. It holds a flex row with the rail and a dock.
- The rail is 2 compact `vaadin-side-nav` elements for the top and the bottom sections. Rail items have no child items in the DOM.
- `matchNested` highlights the current section. A click opens the first page of the section through `onNavigate`.
- The panel is app content: a header with a pin button, a regular `vaadin-side-nav` and an optional action button.
- Unpinned, the panel lives in one shared `vaadin-popover` with `position="end-top"`, `modeless`, `trigger = []` and the rail as `target`.
- The app opens the popover 150ms after a rail item `mouseenter`. When it is open, the app swaps the content with no delay.
- The app closes the popover 300ms after the pointer leaves the rail and the panel.
- Pinned, the app moves the same panel element into the dock. The app-layout drawer ResizeObserver updates the content offset.

Findings from building it:

1. The automatic label tooltip conflicts with the hover panel. As a workaround, the page slots an empty `<vaadin-tooltip slot="tooltip">`. A tooltip without text stays hidden. A real opt-out is missing.
2. Compact must apply to the rail only, never to the panel side-nav. A pushes compact to every slotted side-nav, and C to every drawer side-nav. A panel side-nav inside nav-layout (A, B) or in the drawer slot (C) would become compact. The page avoids this because it uses neither.
3. "Compact" (a rail without labels) and "pinned" (a docked panel) are 2 different states. The nav-layout `compact` toggle must not be the only toggle.
4. App-layout has no region for a rail outside the drawer. The page puts the rail and the dock side by side in the drawer. Jouni's own prototype uses a vertical navbar next to the drawer. That would be a new app-layout region.
5. The per-item popover renders only a header and the `children` slot. It cannot hold custom content, so it cannot be the section panel. It also cannot dock into the drawer.
6. About 150 lines of app code drive the hover, swap, pin and preview logic. A future building block could own this behavior.
7. Keyboard access to the panel is not solved. Focus on a rail item does not open the panel. Tab does not reach the unpinned panel.
8. Moving between per-item popovers (A, B, C) can briefly show 2 popovers. The shared panel avoids this because it swaps content. The gist lists a popover warm-up follow-up for per-item popovers.

## Open questions for the status check

- **Tooltip opt-out**: which API turns off the automatic label tooltip of a compact item?
- **Compact scope**: does compact belong to each side-nav, or to the whole layout?
- **Compact and pinned**: how does the API express a rail without labels and a docked panel as separate states?
- **Rail region**: does app-layout need a rail region outside the drawer, such as a vertical navbar?
- **Custom content**: does the per-item popover accept custom content, or do we add a shared panel building block?
- **Keyboard access**: how does a keyboard user open the panel from the rail and move focus into it?

## Independent review

Three reviewers each judged one scenario of the first round, with the principle of least surprise as the yardstick.
They did not see this comparison, the other scenarios' sketches or the lead's recommendation. They did not review D.
The full reports are in `../nav-layout-proto/review/` next to the repository.

The personas, in priority order:

1. **Flow developer**: writes `MainLayout extends AppLayout` and uses `SideNav` and `HasSideNavItems` today.
2. **Add-on author**: the authors of vcf-side-nav-rail and Reindeer+, who extend SideNav with a theme, a subclass or a wrapper.
3. **React and Hilla developer**: uses the generated React wrappers and `createMenuItems()`. This is a secondary concern.

### Scorecard

The rows about horizontal placement are removed.

| Persona and situation                               | A. Separate                     | B. Bundled                  | C. AppLayout                               |
| --------------------------------------------------- | ------------------------------- | --------------------------- | ------------------------------------------ |
| Flow: one flat nav in the drawer                    | partly: one more object         | yes: a rename from SideNav  | yes: `addToDrawer(nav)`                    |
| Flow: labelled groups                               | yes: several SideNavs, as today | no: needs a new group class | not rated: the rating was about the navbar |
| Flow: the docs `Scroller` pattern                   | yes: the layout replaces it     | yes: the layout replaces it | no: it disables the features               |
| Flow: breakpoints                                   | no: a server round trip         | no: a server round trip     | no: a server round trip                    |
| Theme variants, such as Aura `filled`               | yes                             | no                          | yes                                        |
| Add-on: extend with public API                      | yes: composition                | partly: sealed internals    | partly: private detection                  |
| React and Hilla: the starter layout                 | yes                             | yes: the shortest JSX       | partly: the docs wrapper breaks it         |
| One writer of side-nav state (web component, React) | no                              | yes                         | no                                         |

### The wrapper trap

Each prototype finds its nav implicitly. A wrapper that apps already use breaks the features with no warning:

- **A**: SideNavs inside a wrapper get no `compact`. Reindeer+ wraps its 3 SideNavs in a layout.
- **B**: in a wrapper in the overlay drawer, the layout stays compact.
- **C**: `addToDrawer(new Scroller(nav))`, the pattern in the Flow and React docs, disables every feature.

## New public API

The counts exclude the foundation change to SideNav (`compact`).
The Flow numbers include the members that the reviews found missing.

|                       | A. Separate                       | B. Bundled                                                           | C. AppLayout                     |
| --------------------- | --------------------------------- | -------------------------------------------------------------------- | -------------------------------- |
| New element           | `vaadin-nav-layout`               | `vaadin-nav-layout` with an internal side-nav, later a group element | none                             |
| Web component members | 8: 2 properties, 3 slots, 3 parts | 13: 2 properties, 4 forwarded, 3 slots, 4 parts                      | 5: 2 properties, 2 slots, 1 part |
| New Flow classes      | `NavLayout`                       | `NavLayout`, `NavGroup`                                              | none                             |
| New Flow members      | 6, plus responsive steps          | about 12 on `NavLayout`, 4 on `NavGroup`                             | 5 on `AppLayout`                 |
| Item API in Flow      | `SideNav`, as today               | `HasSideNavItems` on `NavLayout`, at no cost                         | `SideNav`, as today              |

Each web component count dropped by one member against the first round: `orientation` in A and B, and the `nav-placement` attribute in C.

In B, the 6 `HasSideNavItems` methods need no forwarding code.
Their default methods append to the NavLayout element, and the slot carries the items to the internal side-nav.

### Expected Flow classes

These sketches come from the reviews. None of them exist on the branches.

- **A**: `NavLayout implements HasComponents, HasSize` with `addToStart`, `addToEnd`, `setCompact`, `isCompact` and `setResponsiveSteps`. SideNav and AppLayout stay unchanged.
- **B**: `NavLayout implements HasSideNavItems, HasSize` with regions, compact, `setLabel`, `setAutoExpand` and `addGroup`. A `NavGroup implements HasSideNavItems` holds the label and the collapse methods.
- **C**: AppLayout gets `addToNavStart`, `addToNavEnd`, `setNavCompact`, `isEffectiveCompact`, a change listener and `setNavBreakpoints`.

### Correction after team feedback

Rolf pointed out that SideNav has little API of its own.
Most of it describes a labelled group, not the nav:

| Flow SideNav member                        | Belongs to |
| ------------------------------------------ | ---------- |
| 6 `HasSideNavItems` methods                | the nav    |
| `get/setLabel`                             | a group    |
| `is/setCollapsible`, `is/setExpanded`      | a group    |
| `get/setI18n` (only the label toggle text) | a group    |
| `is/setAutoExpand`                         | the nav    |

Earlier research counted about 35 container members for B. That number was too high.

## Findings shared by all scenarios

These come from the first round. The items about horizontal placement are removed.

- **No breakpoint API for Flow.** Every prototype moves the nav with page JavaScript. A Flow app needs a server resize listener, with a round trip per resize and a wrong first paint.
- **No change events.** `effectiveCompact` does not notify. Java code and React props cannot follow it.
- **Region content must shrink itself.** In compact mode, the brand and the user menu kept the drawer at 86px. Each page needed CSS on the effective compact hook to reach 66px.
- **Lumo keeps a 16em drawer.** Compact needs app CSS that sets the drawer width to auto.
- **The nav-layout scroller is always a tab stop.** In A and B, `vaadin-scroller` has `tabindex="0"`, also without overflow. A negative tabindex also removes every slotted item from the Tab order.
- **The overlay rule couples the layout to AppLayout.** A and B look up `closest('vaadin-app-layout')` to read `overlay`.
- **The overlay drawer shows no popovers.** Effective compact is false there, and children expand inline.

## Pros and cons

### A. Separate layout

Pros:

- SideNav stays intact: label, collapsible, variants and router paths.
- Groups work as today, as Rolf describes.
- Small API: 8 web component members and 6 Flow members.
- Add-ons compose. They do not subclass internals, which lowers the risk of another flow-components #7266.

Cons:

- State reaches direct `vaadin-side-nav` children only.
- Two writers. A user value on `sideNav.compact` resets silently on the next push. This affects the web component and React, not Flow.
- The user must slot a SideNav into a layout. That extra level needs an explanation.
- Each SideNav is its own `navigation` landmark, so 2 groups give 2 landmarks.
- Compact reaches every slotted side-nav. A section panel side-nav inside the layout would become compact. See [scenario D](#scenario-d-rail-and-section-panel), finding 2.

### B. Bundled nav

Pros:

- Smallest DOM. The user adds items, not a SideNav. Item code stays the same in Flow and React.
- One writer of side-nav state.
- The `navigation` landmark covers only the items, not the brand or the user menu.
- A Hilla drop-in: `onNavigate` and `location` work through both shadow roots.
- The internal nav could switch to another implementation later, for example a TopNav.

Cons:

- Theme variants and parts stop at the shadow root.
  - Aura `filled` breaks, because it selects `vaadin-side-nav[theme~='filled'] > vaadin-side-nav-item`.
  - The vcf-side-nav-rail `rail` theme never reaches the internal side-nav.
- Groups and a second nav need a new group element.
- `setAutoExpand(false)` cannot work. The item `closest('vaadin-side-nav')` does not follow `assignedSlot`.
- `setLabel` renders a visible heading. It does not name the landmark.
- Every new SideNav feature needs a forwarding decision.
- Implementation costs before production:
  - `sideNavSlotStyles` do not reach the items. B copies 4 indentation rules.
  - A `vaadin-nav-item` alias breaks `onNavigate`. `SideNav.__onClick` matches `localName.includes('side-nav-item')`.
  - SideNav parts need `exportparts` on nav-layout.
- The one internal side-nav is compact or not. It cannot hold a rail and a section panel with custom content. See [scenario D](#scenario-d-rail-and-section-panel), findings 2 and 5.

### C. AppLayout

Pros:

- No new element and no new Flow class.
- The flattest DOM.
- The full SideNav API, with no forwarding. Groups stay labelled SideNavs.
- The overlay drawer reuses the AppLayout focus trap and modal handling.

Cons:

- `addToDrawer(new Scroller(nav))`, the docs pattern, disables every feature.
- Two writers, as in A. A user value on `sideNav.compact` resets on any slot or overlay change.
- AppLayout grows a feature set that only makes sense with a SideNav. Its detection and state push are private.
- Moving `overflow: auto` to a new `drawer-scroll` part can break custom drawer styles. Lumo needs an update.
- A SideNav in a dialog, a custom layout or a standalone app bar gets none of the features.
- Compact reaches every drawer side-nav. A section panel side-nav in the drawer slot would become compact. See [scenario D](#scenario-d-rail-and-section-panel), finding 2.

## Recommendation

The first round leaned towards A. The independent reviews changed an earlier lean towards B. The reasoning still holds without horizontal placement:

- **A** keeps SideNav as the public building block. Groups stay labelled SideNavs, as Rolf describes. No group element and no forwarding are needed.
- **B** is the best fit for one flat nav and for Hilla. It seals the SideNav, so variants, groups and add-ons each need new forwarding API.
- **C** is the best fit for Flow habits. It couples AppLayout to the SideNav tag and gives nothing outside AppLayout.

The first-round fixes for A, revised for this round:

- Find side-navs through wrappers, or let each side-nav register with the closest layout.
- Fire change events for `effective-compact`.
- Add client-side responsive steps, with a Flow API in the style of `FormLayout.setResponsiveSteps`.

What changed in this round:

- The fix "make `orientation` settable" is dropped, because orientation is out of scope.
- Scenario D adds a new constraint. A layout that pushes compact to every side-nav breaks a panel side-nav next to the rail. This affects A and C, see finding 2.
- D needs 2 states, compact and pinned, and a panel with custom content. None of A, B or C covers this yet. The lean towards A is not re-checked against D.

Open question for the team: is one more element, `NavLayout` around `SideNav`, a fair price for an open SideNav?

A parent item without a link can also act as a group, with a style variant. In compact mode it would open a popover, and its items would no longer show as root icons. So the variant would need group behavior anyway: no popover, flattened children, and a divider in compact mode.

## Bias note

- The foundation no longer adds `orientation` to SideNav. The question "is a TopNav needed" is open again.
- The lead chose the personas and the yardstick for the first-round reviews. Each reviewer saw one scenario only.
- A, B and C share the same SideNav behavior, so their interaction results are close to identical. The differences are mostly in the API, the DOM and Flow parity.
- The lead built the D page from a recording. Jouni's own prototype uses a vertical navbar instead of the drawer.

## Follow-ups

- Prototype the A fixes on `proto/nav-layout-separate`.
- Design the breakpoint API for the web component and Flow.
- Design the label configuration: an enum, or `compact` with a label position.
- Make the middle scroller skip focus when its content is focusable.
- Add a popover warm-up for per-item popovers.
- Plan production tests, Lumo styles and Flow work for the chosen scenario.
