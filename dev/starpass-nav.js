/**
 * StarPass navigation tree for the nav prototype dev pages.
 *
 * Mirrors the StarPass demo app (vaadin/starpass, branches `main` and
 * `feat/flow`): 3 top-level sections in the drawer, a section nav with a
 * header action per section, and placeholder views. Counts and names are
 * placeholders, views have no content.
 *
 * Paths are relative to the page directory, so side-nav can highlight the
 * current item while the page fakes navigation with `history.pushState`.
 */
import '@vaadin/badge';
import '@vaadin/button';
import '@vaadin/icon';
import '@vaadin/icons';
import '@vaadin/side-nav';
import '@vaadin/tooltip';

export const BASE = window.location.pathname.replace(/[^/]*$/u, '');

export const SECTIONS = [
  {
    id: 'bookings',
    label: 'Bookings',
    icon: 'vaadin:globe',
    action: { label: 'New', icon: 'vaadin:plus' },
    groups: [
      {
        items: [
          { label: 'Upcoming', icon: 'vaadin:map-marker', path: 'bookings/upcoming', badge: 12 },
          { label: 'Past', icon: 'vaadin:archive', path: 'bookings/past', badge: 0 },
          { label: 'Customers', icon: 'vaadin:user-card', path: 'bookings/customers', badge: 48 },
          { label: 'Invoices', icon: 'vaadin:file-text-o', path: 'bookings/invoices', badge: 0 },
        ],
      },
    ],
  },
  {
    id: 'support',
    label: 'Support',
    icon: 'vaadin:chat',
    badge: 2,
    action: { label: 'Settings', icon: 'vaadin:ellipsis-dots-h' },
    groups: [
      {
        label: 'Messages',
        items: [
          { label: 'My Messages', icon: 'vaadin:comment', path: 'support/my-messages', badge: 2 },
          { label: 'Open', icon: 'vaadin:comment-o', path: 'support/messages' },
          { label: 'Closed', icon: 'vaadin:comments-o', path: 'support/closed-messages' },
        ],
      },
      {
        label: 'Issues',
        items: [
          { label: 'Unresolved', icon: 'vaadin:file-o', path: 'support/issues' },
          { label: 'Resolved', icon: 'vaadin:package', path: 'support/resolved-issues' },
        ],
      },
      {
        label: 'Favorites',
        items: [
          { label: 'Amirah Rahman', icon: 'vaadin:comment-o', path: 'support/my-messages/2' },
          { label: 'Lucas Meyer', icon: 'vaadin:comment-o', path: 'support/my-messages/1' },
        ],
      },
    ],
  },
  {
    id: 'admin',
    label: 'Admin',
    icon: 'vaadin:cog',
    action: { label: 'Settings', icon: 'vaadin:cog' },
    groups: [
      {
        items: [
          { label: 'Users', icon: 'vaadin:user', path: 'admin/users', badge: 20 },
          { label: 'Teams', icon: 'vaadin:users', path: 'admin/teams', badge: 0 },
          { label: 'Planets', icon: 'vaadin:globe-wire', path: 'admin/planets', badge: 34 },
          { label: 'Vessels', icon: 'vaadin:airplane', path: 'admin/vessels', badge: 0 },
        ],
      },
      {
        label: 'Favorites',
        items: [
          { label: 'Alice Smith', icon: 'vaadin:user', path: 'admin/users/1' },
          { label: 'Earth', icon: 'vaadin:globe-wire', path: 'admin/planets/2' },
        ],
      },
    ],
  },
];

/** Absolute path of a section-relative path */
export const toPath = (path) => `${BASE}${path}`;

/** The first page of a section: the rail item links there, like in StarPass */
export const firstPath = (section) => toPath(section.groups[0].items[0].path);

/** The default route forwards to the first page of the first section */
export const DEFAULT_PATH = firstPath(SECTIONS[0]);

export const sectionOf = (path) =>
  SECTIONS.find((section) => path === toPath(section.id) || path.startsWith(toPath(`${section.id}/`)));

/** The page item that matches the path, also for detail paths like `support/my-messages/2` */
export const pageOf = (path) => {
  const items = SECTIONS.flatMap((section) => section.groups.flatMap((group) => group.items));
  return (
    items.find((item) => toPath(item.path) === path) ||
    items.filter((item) => path.startsWith(`${toPath(item.path)}/`)).sort((a, b) => b.path.length - a.path.length)[0]
  );
};

export function createBadge(count, { dot = false } = {}) {
  const badge = document.createElement('vaadin-badge');
  badge.slot = 'suffix';
  badge.setAttribute('theme', dot ? 'small dot' : 'small');
  if (dot) {
    badge.setAttribute('aria-label', `${count} unread`);
  } else {
    badge.number = count;
  }
  return badge;
}

/** A rail item: one top-level section, linking to its first page */
export function createSectionItem(section, tag = 'vaadin-side-nav-item') {
  const item = document.createElement(tag);
  item.path = firstPath(section);
  item.pathAliases = [toPath(section.id)];
  item.matchNested = true;
  item.innerHTML = `<vaadin-icon icon="${section.icon}" slot="prefix"></vaadin-icon>${section.label}`;
  if (section.badge) {
    item.append(createBadge(section.badge));
  }
  return item;
}

/** The section header: title and one action button, like the StarPass section layouts */
export function createSectionHeader(section, { headingLevel = 2 } = {}) {
  const header = document.createElement('header');
  header.className = 'starpass-section-header';
  const heading = document.createElement(`h${headingLevel}`);
  heading.textContent = section.label;
  const action = document.createElement('vaadin-button');
  action.setAttribute('theme', 'tertiary icon');
  action.setAttribute('aria-label', section.action.label);
  action.innerHTML = `
    <vaadin-icon icon="${section.action.icon}"></vaadin-icon>
    <vaadin-tooltip slot="tooltip" text="${section.action.label}"></vaadin-tooltip>
  `;
  header.append(heading, action);
  return header;
}

/**
 * The section nav: one side-nav per group. Labelled groups are collapsible,
 * like Messages, Issues and Favorites in StarPass.
 */
export function createSectionNavs(section, { onNavigate, location } = {}) {
  return section.groups.map((group) => {
    const nav = document.createElement('vaadin-side-nav');
    nav.className = 'starpass-section-nav';
    if (group.label) {
      nav.collapsible = true;
      nav.innerHTML = `<span slot="label">${group.label}</span>`;
    }
    group.items.forEach((page) => {
      const item = document.createElement('vaadin-side-nav-item');
      item.path = toPath(page.path);
      item.matchNested = true;
      item.innerHTML = `<vaadin-icon icon="${page.icon}" slot="prefix"></vaadin-icon>${page.label}`;
      if (page.badge !== undefined) {
        item.append(createBadge(page.badge));
      }
      nav.append(item);
    });
    if (onNavigate) {
      nav.onNavigate = onNavigate;
    }
    if (location) {
      nav.location = location;
    }
    return nav;
  });
}

/** Placeholder view: breadcrumb and an empty card, no content */
export function renderPlaceholder(container, path, { breadcrumb = true } = {}) {
  const section = sectionOf(path);
  const page = pageOf(path);
  const crumb = section && breadcrumb ? `<span class="starpass-crumb">${section.label} › </span>` : '';
  container.innerHTML = `
    <h1 class="starpass-view-title">${crumb}${page ? page.label : 'StarPass'}</h1>
    <div class="starpass-placeholder"></div>
  `;
}

const style = document.createElement('style');
style.textContent = `
  .starpass-section-header {
    display: flex;
    align-items: center;
    gap: var(--vaadin-gap-s);
    padding: var(--vaadin-padding-s);
  }

  .starpass-section-header :is(h1, h2, h3) {
    flex: 1;
    margin: 0;
    font-size: 1.125rem;
  }

  .starpass-section-nav + .starpass-section-nav {
    margin-top: var(--vaadin-gap-m, 0.75rem);
  }

  .starpass-view-title {
    margin: 0 0 1rem;
    font-size: 1.25rem;
  }

  .starpass-crumb {
    color: var(--vaadin-text-color-secondary);
    font-weight: 400;
  }

  .starpass-placeholder {
    min-height: 60vh;
    border-radius: 0.5rem;
    background: linear-gradient(45deg, hsl(0 0% 50% / 0.15), hsl(0 0% 50% / 0.05));
  }
`;
document.head.append(style);
