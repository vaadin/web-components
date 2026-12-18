import { fixtureSync, nextRender } from '@vaadin/testing-helpers';
import { visualDiff } from '@web/test-runner-visual-regression';
import '@vaadin/side-nav';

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

  describe('header and footer', () => {
    beforeEach(async () => {
      sidebar = fixtureSync(
        `
          <vaadin-app-sidebar>
            <div slot="header">Header</div>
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
});
