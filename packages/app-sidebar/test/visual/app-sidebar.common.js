import { fixtureSync, nextRender } from '@vaadin/testing-helpers';
import { visualDiff } from '@web/test-runner-visual-regression';
import '@vaadin/badge';
import '@vaadin/icon';
import '@vaadin/icons';
import '@vaadin/side-nav';
import '@vaadin/side-nav/vaadin-side-nav-button.js';

describe('app-sidebar', () => {
  let div, sidebar;

  beforeEach(() => {
    div = document.createElement('div');
    div.style.width = '240px';
  });

  describe('default', () => {
    beforeEach(async () => {
      sidebar = fixtureSync(
        `
          <vaadin-app-sidebar>
            <vaadin-side-nav>
              ${Array.from({ length: 5 }, (_, i) => `<vaadin-side-nav-item>Item ${i + 1}</vaadin-side-nav-item>`).join('')}
            </vaadin-side-nav>
          </vaadin-app-sidebar>
        `,
        div,
      );
      await nextRender();
    });

    it('default', async () => {
      await visualDiff(div, 'default');
    });
  });

  describe('header title', () => {
    beforeEach(async () => {
      sidebar = fixtureSync(
        `
          <vaadin-app-sidebar header-title="App name">
            <vaadin-side-nav>
              <vaadin-side-nav-item>
                <vaadin-icon icon="vaadin:home" slot="prefix"></vaadin-icon>
                Item
              </vaadin-side-nav-item>
            </vaadin-side-nav>
          </vaadin-app-sidebar>
        `,
        div,
      );
      await nextRender();
    });

    it('default', async () => {
      await visualDiff(div, 'title');
    });

    it('icon logo', async () => {
      const icon = document.createElement('vaadin-icon');
      icon.setAttribute('icon', 'vaadin:vaadin-h');
      icon.setAttribute('slot', 'logo');
      sidebar.appendChild(icon);
      await nextRender();
      await visualDiff(div, 'title-icon-logo');
    });

    it('img logo', async () => {
      const img = document.createElement('img');
      img.setAttribute('slot', 'logo');
      img.src = `data:image/svg+xml,${encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="100"><rect width="200" height="100" rx="40" fill="teal" /></svg>',
      )}`;
      sidebar.appendChild(img);
      await img.decode();
      await nextRender();
      await visualDiff(div, 'title-img-logo');
    });

    it('header content', async () => {
      const content = document.createElement('div');
      content.setAttribute('slot', 'header-content');
      content.textContent = 'Header content';
      sidebar.appendChild(content);
      await nextRender();
      await visualDiff(div, 'title-header-content');
    });
  });

  describe('header and footer', () => {
    beforeEach(async () => {
      sidebar = fixtureSync(
        `
          <vaadin-app-sidebar>
            <div slot="header-content">Header</div>
            <vaadin-side-nav>
              ${Array.from({ length: 5 }, (_, i) => `<vaadin-side-nav-item>Item ${i + 1}</vaadin-side-nav-item>`).join('')}
            </vaadin-side-nav>
            <vaadin-side-nav slot="footer">
              <vaadin-side-nav-item>Footer item</vaadin-side-nav-item>
            </vaadin-side-nav>
          </vaadin-app-sidebar>
        `,
        div,
      );
      await nextRender();
    });

    it('default', async () => {
      await visualDiff(div, 'header-footer');
    });

    it('overflow top', async () => {
      div.style.height = '200px';
      const scroller = sidebar.shadowRoot.querySelector('[part~="content"]');
      scroller.scrollTop = scroller.scrollHeight;
      await nextRender();
      await visualDiff(div, 'header-footer-overflow-top');
    });

    it('overflow bottom', async () => {
      div.style.height = '200px';
      await nextRender();
      await visualDiff(div, 'header-footer-overflow-bottom');
    });
  });

  describe('multiple children', () => {
    beforeEach(async () => {
      sidebar = fixtureSync(
        `
          <vaadin-app-sidebar>
            <vaadin-side-nav>
              <vaadin-side-nav-item>Item 1</vaadin-side-nav-item>
              <vaadin-side-nav-item>Item 2</vaadin-side-nav-item>
            </vaadin-side-nav>
            <vaadin-side-nav>
              <vaadin-side-nav-item>Item 3</vaadin-side-nav-item>
              <vaadin-side-nav-item>Item 4</vaadin-side-nav-item>
            </vaadin-side-nav>
            <vaadin-side-nav slot="footer">
              <vaadin-side-nav-item>Footer item 1</vaadin-side-nav-item>
              <vaadin-side-nav-item>Footer item 2</vaadin-side-nav-item>
            </vaadin-side-nav>
            <vaadin-side-nav slot="footer">
              <vaadin-side-nav-item>Footer item 3</vaadin-side-nav-item>
              <vaadin-side-nav-item>Footer item 4</vaadin-side-nav-item>
            </vaadin-side-nav>
          </vaadin-app-sidebar>
        `,
        div,
      );
      await nextRender();
    });

    it('default', async () => {
      await visualDiff(div, 'multiple-children');
    });

    it('custom gap', async () => {
      sidebar.style.setProperty('--vaadin-app-sidebar-content-gap', '2rem');
      sidebar.style.setProperty('--vaadin-app-sidebar-footer-gap', '3rem');
      await visualDiff(div, 'multiple-children-custom-gap');
    });
  });

  describe('rail', () => {
    beforeEach(async () => {
      div.style.width = 'fit-content';
      sidebar = fixtureSync(
        `
          <vaadin-app-sidebar header-title="App name" rail>
            <vaadin-icon icon="vaadin:vaadin-h" slot="logo"></vaadin-icon>
            <vaadin-side-nav>
              <vaadin-side-nav-item>
                <vaadin-icon icon="vaadin:inbox" slot="prefix"></vaadin-icon>
                Inbox
              </vaadin-side-nav-item>
              <vaadin-side-nav-button>
                <vaadin-icon icon="vaadin:bell" slot="prefix"></vaadin-icon>
                Notifications
                <vaadin-badge slot="suffix" theme="number-only" number="3"></vaadin-badge>
              </vaadin-side-nav-button>
            </vaadin-side-nav>
            <vaadin-side-nav slot="footer">
              <vaadin-side-nav-item>
                <vaadin-icon icon="vaadin:cog" slot="prefix"></vaadin-icon>
                Settings
              </vaadin-side-nav-item>
            </vaadin-side-nav>
          </vaadin-app-sidebar>
        `,
        div,
      );
      await nextRender();
    });

    it('icon-only', async () => {
      await visualDiff(div, 'rail-icon-only');
    });

    it('icon-on-top', async () => {
      sidebar.railMode = 'icon-on-top';
      await nextRender();
      await visualDiff(div, 'rail-icon-on-top');
    });
  });
});
