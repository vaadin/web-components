/**
 * Shared fixtures for the NavLayout prototype dev pages.
 *
 * The pages show the StarPass navigation from `starpass-nav.js`: the
 * 3 section items in the drawer, start and end regions around them, and a
 * section layout in the content. The section layout is a master-detail
 * layout, like in StarPass Flow: the master holds the section header and
 * the section navs, the detail holds the controls and a placeholder view.
 * Items only pretend to navigate: a click pushes the path to the history.
 * The page URL itself forwards to `DEFAULT_PATH`.
 *
 * A scenario page builds its own DOM, then creates an adapter and passes it
 * to `renderControls`. The adapter is the only scenario-specific part that
 * the controls and the probe (`.omc/research/nav-layout-probe.cjs`) use.
 *
 * Adapter contract:
 *
 * - `setCompact(compact)`: sets the user's compact state on the component
 *   that owns it (nav-layout in A and B, app-layout in C).
 * - `getCompact()`: returns the user's compact state, read back from the
 *   component that owns it, not from a page variable.
 * - `setAuto(auto)`: turns auto mode on or off. Pages can use
 *   `createAutoMode(adapter)` to get the shared `matchMedia` implementation.
 *
 * Horizontal placements (`navbar`, `navbar-bottom`) are out of scope for now:
 * the nav always stays in the app-layout drawer.
 * - `setNavs(count)`: shows 1 or 2 side-navs. The second one is "Favorites",
 *   which is not in StarPass.
 * - `parts()`: returns the elements the probe measures:
 *
 *   ```js
 *   {
 *     appLayout, // the vaadin-app-layout
 *     nav, // the element the user places: nav-layout in A and B, side-nav in C
 *     sideNavs, // [vaadin-side-nav, ...] that render the root items, in DOM order
 *     start, // the start region element (logo and search)
 *     middle, // the scrolling element of the middle region
 *     end, // the end region element (notifications and user buttons)
 *   }
 *   ```
 *
 * `renderControls` also sets `window.navScenario = { adapter, nav }`, where
 * `nav` is a getter for `adapter.parts().nav`.
 *
 * Page CSS owns what depends on the scenario's hooks (record each selector
 * as a DX finding):
 *
 * - hide `.nav-region-text` while the layout is effectively compact
 * - give the expanded drawer nav a minimum width (the probe expects 200px)
 *
 * With `?rail=labels`, app CSS turns the compact rail into a labelled rail,
 * like the collapsed StarPass rail: a small label under each icon.
 */
import '@vaadin/app-layout/vaadin-drawer-toggle.js';
import '@vaadin/avatar';
import '@vaadin/badge';
import '@vaadin/button';
import '@vaadin/icon';
import '@vaadin/icons';
import '@vaadin/master-detail-layout';
import '@vaadin/side-nav';
import {
  createSectionHeader,
  createSectionItem,
  createSectionNavs,
  DEFAULT_PATH,
  pageOf,
  renderPlaceholder,
  sectionOf,
  SECTIONS,
  toPath,
} from './starpass-nav.js';

// Not in StarPass: the "Favorites" nav of `?navs=2` links to StarPass detail pages
const FAVORITES = [
  { label: 'Amirah Rahman', icon: 'vaadin:comment-o', path: 'support/my-messages/2' },
  { label: 'Earth', icon: 'vaadin:globe-wire', path: 'admin/planets/2' },
  { label: 'Alice Smith', icon: 'vaadin:user', path: 'admin/users/1' },
];

// The app owns the breakpoints: each auto state is a media query.
// Below 800px, the app-layout overlay drawer is never compact.
const AUTO_STATES = [
  { query: '(width > 1280px)', compact: false },
  { query: '(width <= 1280px)', compact: true },
];

const railLabels = new URLSearchParams(window.location.search).get('rail') === 'labels';
if (railLabels) {
  document.documentElement.dataset.rail = 'labels';
}

// The page itself forwards to the default route, like `/` in StarPass
if (!sectionOf(window.location.pathname)) {
  window.history.replaceState(null, '', `${DEFAULT_PATH}${window.location.search}`);
}

const style = document.createElement('style');
style.textContent = `
  html,
  body {
    height: 100%;
  }

  .nav-start,
  .nav-end {
    display: flex;
    flex-direction: column;
    align-items: stretch;
    gap: var(--vaadin-gap-xs);
    padding: var(--vaadin-padding-xs);
  }

  .nav-brand {
    display: flex;
    align-items: center;
    gap: var(--vaadin-gap-s);
    padding: var(--vaadin-padding-s);
    font-weight: 700;
    white-space: nowrap;
  }

  .nav-logo {
    flex: none;
    --vaadin-icon-visual-size: 60%;
    border-radius: var(--vaadin-radius-m);
    background: var(--aura-accent-color, hsl(218 80% 47%));
    color: var(--aura-accent-contrast-color, #fff);
  }

  :is(.nav-start, .nav-end) vaadin-button {
    justify-content: start;
    white-space: nowrap;
    --vaadin-button-text-color: var(--vaadin-text-color-secondary);
  }

  .nav-search vaadin-badge {
    margin-inline-start: auto;
  }

  .nav-notifications {
    position: relative;
  }

  .nav-notifications vaadin-icon {
    anchor-name: --nav-bell;
  }

  .nav-notifications vaadin-badge {
    position: absolute;
    position-anchor: --nav-bell;
    top: anchor(top);
    left: anchor(right);
    translate: -75% -25%;
  }

  .nav-divider {
    align-self: stretch;
    margin: var(--vaadin-gap-xs) 0;
    border: 0;
    border-top: 1px solid var(--vaadin-border-color-secondary);
  }

  /* Compact hides the suffix: show the unread badge as a dot on the icon */
  vaadin-side-nav-item[compact]:has(> vaadin-badge[slot='suffix']) > vaadin-icon[slot='prefix'] {
    position: relative;
    overflow: visible;
  }

  vaadin-side-nav-item[compact]:has(> vaadin-badge[slot='suffix']) > vaadin-icon[slot='prefix']::after {
    content: '';
    position: absolute;
    top: -0.125rem;
    inset-inline-end: -0.125rem;
    width: 0.5rem;
    height: 0.5rem;
    border-radius: 50%;
    background: var(--aura-accent-color, hsl(218 80% 47%));
  }

  /* ?rail=labels: the label under the icon. The label slot is clipped in compact
     mode, so a custom property repeats the label in a pseudo-element. */
  [data-rail='labels'] vaadin-side-nav-item[compact]::part(link) {
    display: grid;
    grid-template-rows: auto 0 0 auto;
    justify-items: center;
  }

  [data-rail='labels'] vaadin-side-nav-item[compact]::part(link)::after {
    content: var(--nav-item-label);
    font-size: 0.7em;
    font-weight: 600;
  }

  [data-rail='labels'] vaadin-side-nav-item[compact] > vaadin-tooltip {
    display: none;
  }

  [data-rail='labels'] vaadin-app-layout:has(vaadin-side-nav-item[compact]) :is(.nav-start, .nav-end) > * {
    justify-content: center;
  }

  /* The edge toggle, centered on the drawer's inline-end edge */
  .nav-collapse-toggle {
    position: fixed;
    top: 50%;
    inset-inline-start: var(--vaadin-app-layout-drawer-offset-left);
    z-index: 1;
    translate: -50% -50%;
    border-radius: 50%;
    background: var(--vaadin-background-color);
    border: 1px solid var(--vaadin-border-color-secondary);
  }

  vaadin-app-layout[overlay] .nav-collapse-toggle {
    display: none;
  }

  /* The section layout, like StarPass Flow */
  vaadin-master-detail-layout.section-layout {
    height: 100%;
    --aura-master-detail-layout-detail-inset: 0px;
  }

  vaadin-master-detail-layout.section-layout::part(backdrop) {
    display: none;
  }

  vaadin-app-layout:not([overlay]) .section-layout vaadin-drawer-toggle,
  vaadin-master-detail-layout.section-layout:not([overlay]) .section-back {
    display: none;
  }

  .section-master {
    padding-inline: var(--vaadin-padding-s);
  }

  .nav-controls {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem 1.5rem;
    padding: 1rem;
    font-size: 0.875rem;
  }

  .nav-controls output {
    width: 100%;
    font-family: monospace;
  }

  .section-view {
    padding: 0 1rem 1rem;
  }
`;
document.head.append(style);

// Set by `renderControls`: the section layout parts
let content = null;

function renderContent() {
  const path = window.location.pathname;
  const section = sectionOf(path);
  if (!content || !section) {
    return;
  }

  const { adapter, layout, master, detail, view, toggle } = content;
  new Set([...document.querySelectorAll('vaadin-side-nav'), ...adapter.parts().sideNavs]).forEach((nav) => {
    nav.location = path;
  });

  if (section !== content.section) {
    content.section = section;
    const header = createSectionHeader(section);
    header.prepend(toggle);
    master.replaceChildren(header, ...createSectionNavs(section));
  }

  // A section path shows only the section nav, like a StarPass section on a phone
  if (pageOf(path)) {
    layout.append(detail);
    renderPlaceholder(view, path);
  } else {
    detail.remove();
  }
}

function navigate(path) {
  if (sectionOf(path)) {
    window.history.pushState(null, '', `${path}${window.location.search}`);
    // Like a router: app-layout closes the overlay drawer on this event
    window.dispatchEvent(new CustomEvent('vaadin-router-location-changed'));
    renderContent();
  }
}

// Keep the dev page: items only pretend to navigate.
document.addEventListener('click', (event) => {
  const anchor = event.composedPath().find((el) => el instanceof HTMLAnchorElement);
  const item = event.composedPath().find((el) => el.localName === 'vaadin-side-nav-item');
  if (anchor && item && anchor.hasAttribute('href')) {
    event.preventDefault();
    if (window.navScenario) {
      window.navScenario.lastNavigation = item.path;
    }
    navigate(item.path);
  }
});

window.addEventListener('popstate', renderContent);

/**
 * Creates the items of the "Favorites" side-nav used with `?navs=2`.
 * @return {HTMLElement[]}
 */
export function createFavoriteItems() {
  return FAVORITES.map(({ label, icon, path }) => {
    const item = document.createElement('vaadin-side-nav-item');
    item.path = toPath(path);
    item.innerHTML = `<vaadin-icon icon="${icon}" slot="prefix"></vaadin-icon>${label}`;
    return item;
  });
}

/**
 * Creates the "Favorites" side-nav used with `?navs=2`.
 * @return {HTMLElement}
 */
export function createFavoritesNav() {
  const nav = document.createElement('vaadin-side-nav');
  nav.classList.add('nav-favorites');
  const label = document.createElement('span');
  label.slot = 'label';
  label.textContent = 'Favorites';
  nav.append(label, ...createFavoriteItems());
  return nav;
}

/**
 * Adds the 3 StarPass section items to `target`, a side-nav (or a nav-layout
 * that bundles one). With `navs: 2`, also inserts a "Favorites" side-nav
 * after `target`. Returns the side-navs it filled or created.
 *
 * @param {HTMLElement} target
 * @param {{ navs?: number }} options
 * @return {HTMLElement[]}
 */
export function renderItems(target, { navs = 1 } = {}) {
  SECTIONS.forEach((section) => {
    const item = createSectionItem(section);
    if (railLabels) {
      item.style.setProperty('--nav-item-label', JSON.stringify(section.label));
    }
    target.append(item);
  });
  const result = [target];
  if (navs === 2) {
    const favorites = createFavoritesNav();
    target.after(favorites);
    result.push(favorites);
  }
  return result;
}

/**
 * Fills the start region with the StarPass logo and a search button, and
 * the end region with a notifications button, a divider and a user button.
 * Every text that a compact layout must hide is wrapped in
 * `.nav-region-text`. Both regions are columns. The buttons do nothing.
 *
 * @param {HTMLElement} start
 * @param {HTMLElement} end
 */
export function renderRegions(start, end) {
  start.classList.add('nav-start');
  start.innerHTML = `
    <div class="nav-brand">
      <vaadin-icon class="nav-logo" icon="vaadin:rocket"></vaadin-icon>
      <span class="nav-region-text">StarPass</span>
    </div>
    <vaadin-button theme="tertiary" class="nav-search" aria-label="Search">
      <vaadin-icon icon="vaadin:search" slot="prefix"></vaadin-icon>
      <span class="nav-region-text">Search</span>
      <vaadin-badge theme="small" slot="suffix" class="nav-region-text">⌘K</vaadin-badge>
    </vaadin-button>
  `;

  end.classList.add('nav-end');
  end.innerHTML = `
    <vaadin-button theme="tertiary" class="nav-notifications" aria-label="Notifications">
      <vaadin-icon icon="vaadin:bell" slot="prefix"></vaadin-icon>
      <vaadin-badge theme="small dot" slot="prefix" aria-label="New notifications"></vaadin-badge>
      <span class="nav-region-text">Notifications</span>
    </vaadin-button>
    <hr class="nav-divider" />
    <vaadin-button theme="tertiary" class="nav-user" aria-label="Emma Executive">
      <vaadin-avatar name="Emma Executive" slot="prefix"></vaadin-avatar>
      <span class="nav-region-text">Emma Executive</span>
    </vaadin-button>
  `;
}

/**
 * Returns a `setAuto(auto)` implementation that applies the `AUTO_STATES`
 * breakpoints through `adapter.setCompact`.
 *
 * @param {{ setCompact: Function }} adapter
 * @return {(auto: boolean) => void}
 */
export function createAutoMode(adapter) {
  const queries = AUTO_STATES.map((state) => ({ ...state, mql: window.matchMedia(state.query) }));

  const apply = () => {
    const state = queries.find(({ mql }) => mql.matches);
    if (state) {
      adapter.setCompact(state.compact);
    }
  };

  let enabled = false;
  return (auto) => {
    if (auto === enabled) {
      return;
    }
    enabled = auto;
    queries.forEach(({ mql }) => {
      if (auto) {
        mql.addEventListener('change', apply);
      } else {
        mql.removeEventListener('change', apply);
      }
    });
    if (auto) {
      apply();
    }
  };
}

/**
 * Adds the section layout to `container` (the app-layout content by default)
 * with the compact, auto and navs controls in its detail, and an edge toggle
 * for compact. Applies the query parameters `?compact=`, `?auto=` and
 * `?navs=`, and keeps them in sync.
 * Also sets `window.navScenario`.
 *
 * @param {Object} adapter
 * @param {HTMLElement} [container]
 */
export function renderControls(adapter, container = adapter.parts().appLayout) {
  const params = new URLSearchParams(window.location.search);
  const state = {
    compact: params.get('compact') === 'true' || params.get('compact') === '1',
    auto: params.get('auto') === 'true' || params.get('auto') === '1',
    navs: params.get('navs') === '2' ? 2 : 1,
  };

  window.navScenario = {
    adapter,
    get nav() {
      return adapter.parts().nav;
    },
  };

  const collapseToggle = document.createElement('vaadin-button');
  collapseToggle.className = 'nav-collapse-toggle';
  collapseToggle.setAttribute('theme', 'icon tertiary small');
  collapseToggle.innerHTML = '<vaadin-icon></vaadin-icon>';

  const layout = document.createElement('vaadin-master-detail-layout');
  layout.className = 'section-layout';
  layout.masterSize = '14rem';
  layout.detailSize = '28rem';
  layout.overlaySize = '100%';
  layout.expandDetail = true;

  const master = document.createElement('div');
  master.className = 'section-master';
  const detail = document.createElement('div');
  detail.slot = 'detail';

  const controls = document.createElement('div');
  controls.className = 'nav-controls';
  controls.innerHTML = `
    <vaadin-button theme="tertiary icon" class="section-back" aria-label="Back to section">
      <vaadin-icon icon="vaadin:arrow-left"></vaadin-icon>
    </vaadin-button>
    <label><input type="checkbox" name="compact" /> Compact</label>
    <label><input type="checkbox" name="auto" /> Auto</label>
    <label>Navs
      <select name="navs">
        <option value="1">1</option>
        <option value="2">2</option>
      </select>
    </label>
    <output></output>
  `;
  const view = document.createElement('div');
  view.className = 'section-view';
  detail.append(controls, view);
  layout.append(master, detail);
  container.append(collapseToggle, layout);

  const toggle = document.createElement('vaadin-drawer-toggle');
  content = { adapter, layout, master, detail, view, toggle, section: null };

  controls.querySelector('.section-back').addEventListener('click', () => {
    navigate(toPath(content.section.id));
  });

  const compactCheckbox = controls.querySelector('[name=compact]');
  const autoCheckbox = controls.querySelector('[name=auto]');
  const navsSelect = controls.querySelector('[name=navs]');
  const output = controls.querySelector('output');

  const syncUrl = () => {
    const url = new URL(window.location.href);
    url.searchParams.set('compact', String(state.compact));
    url.searchParams.set('auto', String(state.auto));
    url.searchParams.set('navs', String(state.navs));
    window.history.replaceState(null, '', url);
  };

  const syncControls = () => {
    compactCheckbox.checked = state.compact;
    autoCheckbox.checked = state.auto;
    navsSelect.value = String(state.navs);
    compactCheckbox.disabled = state.auto;
    collapseToggle.disabled = state.auto;
    collapseToggle.setAttribute('aria-label', state.compact ? 'Expand navigation' : 'Collapse navigation');
    collapseToggle.firstElementChild.icon = state.compact ? 'vaadin:angle-right' : 'vaadin:angle-left';
    const { appLayout, sideNavs } = adapter.parts();
    const sideNav = sideNavs[0];
    output.textContent = [
      `compact=${adapter.getCompact()}`,
      `side-nav compact=${sideNav && sideNav.compact}`,
      `overlay=${appLayout.overlay}`,
    ].join(' ');
  };

  // Auto mode sets compact through the adapter: track it for the controls.
  const { setCompact } = adapter;
  adapter.setCompact = (compact) => {
    state.compact = compact;
    setCompact.call(adapter, compact);
    syncControls();
    syncUrl();
  };

  collapseToggle.addEventListener('click', () => adapter.setCompact(!adapter.getCompact()));
  compactCheckbox.addEventListener('change', () => adapter.setCompact(compactCheckbox.checked));
  autoCheckbox.addEventListener('change', () => {
    state.auto = autoCheckbox.checked;
    adapter.setAuto(state.auto);
    syncControls();
    syncUrl();
  });
  navsSelect.addEventListener('change', () => {
    state.navs = Number(navsSelect.value);
    adapter.setNavs(state.navs);
    syncControls();
    syncUrl();
  });

  adapter.parts().appLayout.addEventListener('overlay-changed', () => requestAnimationFrame(syncControls));

  adapter.setNavs(state.navs);
  adapter.setCompact(state.compact);
  if (state.auto) {
    adapter.setAuto(true);
  }
  syncControls();
  syncUrl();
  renderContent();
}
