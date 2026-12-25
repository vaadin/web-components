import { expect } from '@vaadin/chai-plugins';
import { fixtureSync, nextFrame, nextRender } from '@vaadin/testing-helpers';
import '../enable-feature-flag.js';
import '@vaadin/side-nav/src/vaadin-side-nav-button.js';
import '../../src/vaadin-app-sidebar.js';
import { resetUniqueId } from '@vaadin/component-base/src/unique-id-utils.js';

describe('vaadin-app-sidebar', () => {
  let sidebar;

  beforeEach(async () => {
    sidebar = fixtureSync('<vaadin-app-sidebar></vaadin-app-sidebar>');
    await nextRender();
  });

  describe('host', () => {
    it('default', async () => {
      await expect(sidebar).dom.to.equalSnapshot();
    });

    it('logo', async () => {
      const logo = document.createElement('img');
      logo.setAttribute('slot', 'logo');
      sidebar.appendChild(logo);
      await nextFrame();
      await expect(sidebar).dom.to.equalSnapshot();
    });

    it('header title', async () => {
      sidebar.headerTitle = 'My App';
      await nextFrame();
      await expect(sidebar).dom.to.equalSnapshot();
    });

    it('header content', async () => {
      const header = document.createElement('div');
      header.setAttribute('slot', 'header-content');
      header.textContent = 'Header';
      sidebar.appendChild(header);
      await nextFrame();
      await expect(sidebar).dom.to.equalSnapshot();
    });

    it('footer', async () => {
      const footer = document.createElement('div');
      footer.setAttribute('slot', 'footer');
      footer.textContent = 'Footer';
      sidebar.appendChild(footer);
      await nextFrame();
      await expect(sidebar).dom.to.equalSnapshot();
    });

    describe('rail', () => {
      beforeEach(async () => {
        resetUniqueId();
        sidebar = fixtureSync(`
          <vaadin-app-sidebar rail>
            <vaadin-side-nav>
              <vaadin-side-nav-item>Item</vaadin-side-nav-item>
              <vaadin-side-nav-button>Button</vaadin-side-nav-button>
            </vaadin-side-nav>
            <div slot="footer">Footer</div>
          </vaadin-app-sidebar>
        `);
        await nextRender();
      });

      it('icon-only', async () => {
        await expect(sidebar).dom.to.equalSnapshot();
      });

      it('icon-on-top', async () => {
        sidebar.railMode = 'icon-on-top';
        await nextRender();
        await expect(sidebar).dom.to.equalSnapshot();
      });

      it('disabled', async () => {
        sidebar.rail = false;
        await nextRender();
        await expect(sidebar).dom.to.equalSnapshot();
      });
    });
  });

  describe('shadow', () => {
    it('default', async () => {
      await expect(sidebar).shadowDom.to.equalSnapshot();
    });

    it('rail icon-only', async () => {
      sidebar.rail = true;
      await nextFrame();
      await expect(sidebar).shadowDom.to.equalSnapshot();
    });

    it('rail icon-on-top', async () => {
      sidebar.rail = true;
      sidebar.railMode = 'icon-on-top';
      await nextFrame();
      await expect(sidebar).shadowDom.to.equalSnapshot();
    });
  });
});
