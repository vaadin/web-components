/**
 * Shared fixtures for the NavLayout prototype dev pages.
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
 * - `setNavs(count)`: shows 1 or 2 side-navs. The second one is "Favorites".
 * - `parts()`: returns the elements the probe measures:
 *
 *   ```js
 *   {
 *     appLayout, // the vaadin-app-layout
 *     nav, // the element the user places: nav-layout in A and B, side-nav in C
 *     sideNavs, // [vaadin-side-nav, ...] that render the root items, in DOM order
 *     start, // the start region element (brand)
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
 */
import '@vaadin/avatar';
import '@vaadin/button';
import '@vaadin/icon';
import '@vaadin/icons';
import '@vaadin/side-nav';

const ITEMS = [
  { label: 'Dashboard', icon: 'vaadin:home', path: window.location.pathname },
  { label: 'Inbox', icon: 'vaadin:envelope', path: '/inbox' },
  { label: 'Calendar', icon: 'vaadin:calendar', path: '/calendar' },
  {
    label: 'Reports',
    icon: 'vaadin:chart',
    children: [
      { label: 'Sales', path: '/reports/sales' },
      { label: 'Revenue', path: '/reports/revenue' },
      { label: 'Traffic', path: '/reports/traffic' },
    ],
  },
  { label: 'Orders', icon: 'vaadin:cart', path: '/orders' },
  { label: 'Customers', path: '/customers' },
  { label: 'Products', icon: 'vaadin:cube', path: '/products' },
  { label: 'Documents', icon: 'vaadin:file-text', path: '/documents' },
  { label: 'Tasks', path: '/tasks' },
  { label: 'Projects', icon: 'vaadin:folder-open', path: '/projects' },
  { label: 'Analytics', icon: 'vaadin:globe', path: '/analytics' },
  {
    label: 'Admin',
    icon: 'vaadin:cog',
    path: '/admin',
    children: [
      { label: 'Users', path: '/admin/users' },
      {
        label: 'Security',
        children: [
          { label: 'Roles', path: '/admin/security/roles' },
          { label: 'Keys', path: '/admin/security/keys' },
        ],
      },
      { label: 'Audit log', path: '/admin/audit' },
    ],
  },
  { label: 'Help', path: '/help' },
  { label: 'Settings', icon: 'vaadin:sliders', path: '/settings' },
];

const FAVORITES = [
  { label: 'Starred', icon: 'vaadin:star', path: '/starred' },
  { label: 'Reading list', icon: 'vaadin:book', path: '/reading-list' },
  { label: 'Alerts', icon: 'vaadin:bell', path: '/alerts' },
  { label: 'Approvals', icon: 'vaadin:clipboard-check', path: '/approvals' },
  { label: 'Recent', icon: 'vaadin:clock', path: '/recent' },
];

// The app owns the breakpoints: each auto state is a media query.
// Below 800px, the app-layout overlay drawer is never compact.
const AUTO_STATES = [
  { query: '(width > 1280px)', compact: false },
  { query: '(width <= 1280px)', compact: true },
];

const style = document.createElement('style');
style.textContent = `
  .nav-brand {
    display: flex;
    align-items: center;
    gap: var(--vaadin-gap-s);
    padding: var(--vaadin-padding-s);
    font-weight: 600;
    white-space: nowrap;
  }

  .nav-brand vaadin-icon {
    flex: none;
    color: var(--vaadin-text-color);
  }

  .nav-end {
    display: flex;
    flex-direction: column;
    align-items: start;
    gap: var(--vaadin-gap-xs);
    padding: var(--vaadin-padding-xs);
  }

  .nav-end vaadin-button {
    white-space: nowrap;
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

  .nav-content {
    margin: 0 1rem 1rem;
    height: 120vh;
    border-radius: 0.5rem;
    background: linear-gradient(45deg, hsl(0 0% 50% / 0.15), hsl(0 0% 50% / 0.05));
  }
`;
document.head.append(style);

// Keep the dev page: items only pretend to navigate.
document.addEventListener('click', (event) => {
  const anchor = event.composedPath().find((el) => el instanceof HTMLAnchorElement);
  const item = event.composedPath().find((el) => el.localName === 'vaadin-side-nav-item');
  if (anchor && item && anchor.hasAttribute('href')) {
    event.preventDefault();
    if (window.navScenario) {
      window.navScenario.lastNavigation = item.path;
    }
  }
});

function createItem({ label, icon, path, children }, slot) {
  const item = document.createElement('vaadin-side-nav-item');
  item.append(label);
  if (path) {
    item.path = path;
  }
  if (slot) {
    item.slot = slot;
  }
  if (icon) {
    const iconElement = document.createElement('vaadin-icon');
    iconElement.icon = icon;
    iconElement.slot = 'prefix';
    item.prepend(iconElement);
  }
  (children || []).forEach((child) => item.append(createItem(child, 'children')));
  return item;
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
  nav.append(label);
  FAVORITES.forEach((item) => nav.append(createItem(item)));
  return nav;
}

/**
 * Adds the 14 root items to `target`, a side-nav (or a nav-layout that
 * bundles one). With `navs: 2`, also inserts a "Favorites" side-nav after
 * `target`. Returns the side-navs it filled or created.
 *
 * @param {HTMLElement} target
 * @param {{ navs?: number }} options
 * @return {HTMLElement[]}
 */
export function renderItems(target, { navs = 1 } = {}) {
  ITEMS.forEach((item) => target.append(createItem(item)));
  const result = [target];
  if (navs === 2) {
    const favorites = createFavoritesNav();
    target.after(favorites);
    result.push(favorites);
  }
  return result;
}

/**
 * Fills the start region with a brand, and the end region with a
 * notifications button and a user button. Every text that a compact layout
 * must hide is wrapped in `.nav-region-text`. The end region (`.nav-end`) is
 * a column.
 *
 * @param {HTMLElement} start
 * @param {HTMLElement} end
 */
export function renderRegions(start, end) {
  start.classList.add('nav-brand');
  start.innerHTML = `
    <vaadin-icon icon="vaadin:vaadin-h"></vaadin-icon>
    <span class="nav-region-text">Acme Corp</span>
  `;

  end.classList.add('nav-end');
  end.innerHTML = `
    <vaadin-button theme="tertiary" aria-label="Notifications">
      <vaadin-icon icon="vaadin:bell" slot="prefix"></vaadin-icon>
      <span class="nav-region-text">Notifications</span>
    </vaadin-button>
    <vaadin-button theme="tertiary" class="nav-user" aria-label="Jane Doe">
      <vaadin-avatar name="Jane Doe" slot="prefix"></vaadin-avatar>
      <span class="nav-region-text">Jane Doe</span>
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
 * Adds the compact, auto and navs controls to `container` (the app-layout
 * content by default), applies the query parameters `?compact=`, `?auto=`
 * and `?navs=`, and keeps them in sync.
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

  const controls = document.createElement('div');
  controls.className = 'nav-controls';
  controls.innerHTML = `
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
  const content = document.createElement('div');
  content.className = 'nav-content';
  container.append(controls, content);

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
}
