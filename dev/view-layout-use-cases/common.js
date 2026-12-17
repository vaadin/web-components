import '@vaadin/app-layout';
import '@vaadin/app-layout/vaadin-drawer-toggle.js';
import '@vaadin/icon';
import '@vaadin/icons';
import '@vaadin/side-nav';

window.Vaadin ||= {};
window.Vaadin.featureFlags ||= {};
window.Vaadin.featureFlags.viewLayoutComponent = true;

const pages = [
  { path: 'bookings.html', label: 'Bookings', icon: 'vaadin:calendar' },
  { path: 'booking-details.html', label: 'Booking details', icon: 'vaadin:file-text-o' },
  { path: 'guests.html', label: 'Guests', icon: 'vaadin:users' },
  { path: 'guest-profile.html', label: 'Guest profile', icon: 'vaadin:user' },
  { path: 'settings.html', label: 'Settings', icon: 'vaadin:cog' },
  { path: 'hotel-details.html', label: 'Hotel details', icon: 'vaadin:home-o' },
];

/** Links to another use case, keeping the theme query parameter. */
export function href(path) {
  return `${path}${location.search}`;
}

/**
 * Wraps the view layout of the page in an App Layout with the navigation in the drawer.
 * There is no navbar. The View Layout shows a drawer toggle in its header when the drawer is
 * an overlay. Views that place the toggle elsewhere get the same behavior from this function.
 */
function renderAppLayout() {
  const layout = document.createElement('vaadin-app-layout');
  layout.innerHTML = `
    <div class="app-nav" slot="drawer">
      <a class="app-brand" href="${href('index.html')}">
        <vaadin-icon icon="vaadin:building-o"></vaadin-icon>
        Seaside Hotel
      </a>
      <vaadin-side-nav>
        ${pages
          .map(
            ({ path, label, icon }) => `
              <vaadin-side-nav-item path="${href(path)}">
                <vaadin-icon icon="${icon}" slot="prefix"></vaadin-icon>
                ${label}
              </vaadin-side-nav-item>`,
          )
          .join('')}
      </vaadin-side-nav>
    </div>
  `;
  layout.append(document.querySelector('vaadin-view-layout'));
  document.body.prepend(layout);

  // Drawer toggles placed by the views are only in the DOM when the drawer is an overlay. Hiding
  // them with CSS would leave their slots marked as having content, which keeps the space for them.
  const toggles = [...layout.querySelectorAll('vaadin-drawer-toggle:not(vaadin-view-layout > *)')].map((toggle) => {
    const placeholder = document.createComment('drawer toggle');
    toggle.before(placeholder);
    return { toggle, placeholder };
  });
  const updateToggles = () => {
    toggles.forEach(({ toggle, placeholder }) => {
      if (layout.overlay) {
        placeholder.after(toggle);
      } else {
        toggle.remove();
      }
    });
  };
  layout.addEventListener('overlay-changed', updateToggles);
  updateToggles();
}

/** Adds or removes a theme variant of the element, keeping its other variants. */
export function toggleTheme(element, variant, force) {
  const variants = new Set((element.getAttribute('theme') ?? '').split(' ').filter(Boolean));
  if (force) {
    variants.add(variant);
  } else {
    variants.delete(variant);
  }
  if (variants.size) {
    element.setAttribute('theme', [...variants].join(' '));
  } else {
    element.removeAttribute('theme');
  }
}

/** Options that every use case has, after its own options. */
const commonOptions = [
  {
    label: 'Header and footer',
    values: [
      ['', 'Inset by the gutter'],
      ['aligned-bars', 'Aligned with the content column'],
    ],
    value: '',
    onChange(value) {
      toggleTheme(document.querySelector('vaadin-view-layout'), 'aligned-bars', !!value);
    },
  },
  {
    label: 'Header and footer scrolling',
    values: [
      ['', 'Sticky'],
      ['static-bars', 'Scroll with the content'],
    ],
    value: '',
    onChange(value) {
      toggleTheme(document.querySelector('vaadin-view-layout'), 'static-bars', !!value);
    },
  },
];

/**
 * Adds a panel of options next to the theme switcher. Each option is a select:
 * `{ label, values: [[value, text], …], value, onChange(value) }`.
 */
export function addOptions(options) {
  const panel = document.createElement('form');
  panel.className = 'use-case-options';
  [...options, ...commonOptions].forEach(({ label, values, value, onChange }) => {
    const field = document.createElement('label');
    field.textContent = label;
    const select = document.createElement('select');
    select.innerHTML = values.map(([v, text]) => `<option value="${v}">${text}</option>`).join('');
    select.value = value;
    select.addEventListener('change', () => onChange(select.value));
    field.append(select);
    panel.append(field);
    onChange(value);
  });
  document.body.append(panel);
}

const firstNames = ['Ada', 'Alan', 'Grace', 'Linus', 'Margaret', 'Tim', 'Hedy', 'Katherine', 'Dennis', 'Barbara'];
const lastNames = ['Lovelace', 'Turing', 'Hopper', 'Torvalds', 'Hamilton', 'Berners-Lee', 'Lamarr', 'Johnson'];
const countries = ['Finland', 'Germany', 'United Kingdom', 'United States', 'Japan', 'Brazil', 'Spain'];
const rooms = ['Sea view 204', 'Garden 112', 'Suite 301', 'Standard 105', 'Sea view 210', 'Family 118'];
const statuses = [
  ['Confirmed', 'success'],
  ['Checked in', ''],
  ['Pending', 'warning'],
  ['Cancelled', 'error'],
];

export const guests = Array.from({ length: 100 }, (_, i) => {
  const first = firstNames[i % firstNames.length];
  const last = lastNames[(i * 3) % lastNames.length];
  return {
    name: `${first} ${last}`,
    email: `${first}.${last}${i}@example.com`.toLowerCase().replace("'", ''),
    country: countries[(i * 5) % countries.length],
    stays: (i * 7) % 12,
    lastStay: `2027-0${(i % 9) + 1}-${String((i % 27) + 1).padStart(2, '0')}`,
  };
});

export const bookings = Array.from({ length: 40 }, (_, i) => {
  const [status, theme] = statuses[(i * 7) % statuses.length];
  const day = (i % 27) + 1;
  return {
    id: `BK-${2041 + i}`,
    guest: guests[(i * 3) % guests.length].name,
    room: rooms[i % rooms.length],
    arrival: `May ${day}, 2027`,
    nights: (i % 5) + 1,
    total: `€${((i % 5) + 1) * 140}`,
    status,
    theme,
  };
});

renderAppLayout();
