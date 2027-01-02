import { fixtureSync, nextRender } from '@vaadin/testing-helpers';
import { visualDiff } from '@web/test-runner-visual-regression';
import '@vaadin/badge';
import '@vaadin/icon';
import '@vaadin/icons';
import '@vaadin/side-nav';
import '@vaadin/side-nav/vaadin-side-nav-button.js';
import '@vaadin/text-field';

describe('app-sidebar', () => {
  let div, sidebar;

  beforeEach(() => {
    div = document.createElement('div');
    div.style.display = 'inline-block';
  });

  describe('default', () => {
    beforeEach(async () => {
      sidebar = fixtureSync(
        `
          <vaadin-app-sidebar header-title="App name">
            <vaadin-icon icon="vaadin:vaadin-h" slot="logo"></vaadin-icon>
            <vaadin-text-field slot="header-content" placeholder="Search">
              <vaadin-icon icon="vaadin:search" slot="prefix"></vaadin-icon>
            </vaadin-text-field>
            <vaadin-side-nav>
              <vaadin-side-nav-item>
                <vaadin-icon icon="vaadin:inbox" slot="prefix"></vaadin-icon>
                Inbox
              </vaadin-side-nav-item>
              <vaadin-side-nav-item>
                <vaadin-icon icon="vaadin:calendar" slot="prefix"></vaadin-icon>
                Calendar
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

    it('default', async () => {
      await visualDiff(div, 'default');
    });

    it('overflow top', async () => {
      div.style.height = '240px';
      const scroller = sidebar.shadowRoot.querySelector('[part~="content"]');
      scroller.scrollTop = scroller.scrollHeight;
      await nextRender();
      await visualDiff(div, 'default-overflow-top');
    });

    it('overflow bottom', async () => {
      div.style.height = '240px';
      await nextRender();
      await visualDiff(div, 'default-overflow-bottom');
    });
  });

  describe('content only', () => {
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
      await visualDiff(div, 'content-only');
    });
  });

  describe('multiple side navs', () => {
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
      await visualDiff(div, 'multiple-side-navs');
    });

    it('rail icon-only', async () => {
      sidebar.rail = true;
      await nextRender();
      await visualDiff(div, 'multiple-side-navs-rail-icon-only');
    });

    it('rail icon-on-top', async () => {
      sidebar.rail = true;
      sidebar.railMode = 'icon-on-top';
      await nextRender();
      await visualDiff(div, 'multiple-side-navs-rail-icon-on-top');
    });
  });

  describe('multiple side navs with labels', () => {
    beforeEach(async () => {
      sidebar = fixtureSync(
        `
          <vaadin-app-sidebar>
            <vaadin-side-nav>
              <span slot="label">Label 1</span>
              <vaadin-side-nav-item>Item 1</vaadin-side-nav-item>
              <vaadin-side-nav-item>Item 2</vaadin-side-nav-item>
            </vaadin-side-nav>
            <vaadin-side-nav>
              <span slot="label">Label 2</span>
              <vaadin-side-nav-item>Item 3</vaadin-side-nav-item>
              <vaadin-side-nav-item>Item 4</vaadin-side-nav-item>
            </vaadin-side-nav>
            <vaadin-side-nav slot="footer">
              <span slot="label">Footer label 1</span>
              <vaadin-side-nav-item>Footer item 1</vaadin-side-nav-item>
              <vaadin-side-nav-item>Footer item 2</vaadin-side-nav-item>
            </vaadin-side-nav>
            <vaadin-side-nav slot="footer">
              <span slot="label">Footer label 2</span>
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
      await visualDiff(div, 'multiple-side-navs-with-labels');
    });

    it('rail icon-only', async () => {
      sidebar.rail = true;
      await nextRender();
      await visualDiff(div, 'multiple-side-navs-with-labels-rail-icon-only');
    });

    it('rail icon-on-top', async () => {
      sidebar.rail = true;
      sidebar.railMode = 'icon-on-top';
      await nextRender();
      await visualDiff(div, 'multiple-side-navs-with-labels-rail-icon-on-top');
    });
  });

  describe('rail', () => {
    beforeEach(async () => {
      sidebar = fixtureSync(
        `
          <vaadin-app-sidebar header-title="App name" rail>
            <vaadin-icon icon="vaadin:vaadin-h" slot="logo"></vaadin-icon>
            <vaadin-icon icon="vaadin:search" slot="header-content"></vaadin-icon>
            <vaadin-side-nav>
              <vaadin-side-nav-item>
                <vaadin-icon icon="vaadin:inbox" slot="prefix"></vaadin-icon>
                Inbox
              </vaadin-side-nav-item>
              <vaadin-side-nav-item>
                <vaadin-icon icon="vaadin:calendar" slot="prefix"></vaadin-icon>
                Calendar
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
