import { expect } from '@vaadin/chai-plugins';
import { fixtureSync, nextFrame, nextRender, nextUpdate } from '@vaadin/testing-helpers';
import '../enable-feature-flag.js';
import '../../src/vaadin-app-sidebar.js';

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

    it('header', async () => {
      const header = document.createElement('div');
      header.setAttribute('slot', 'header');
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
  });

  describe('shadow', () => {
    it('default', async () => {
      await expect(sidebar).shadowDom.to.equalSnapshot();
    });

    it('header title', async () => {
      sidebar.headerTitle = 'My App';
      await nextUpdate(sidebar);
      await expect(sidebar).shadowDom.to.equalSnapshot();
    });
  });
});
