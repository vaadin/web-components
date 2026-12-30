import { expect } from '@vaadin/chai-plugins';
import { fixtureSync, nextRender } from '@vaadin/testing-helpers';
import '../enable-feature-flag.js';
import '../../src/vaadin-app-sidebar.js';
import '../../src/vaadin-app-sidebar-rail-toggle.js';

describe('vaadin-app-sidebar-rail-toggle', () => {
  let sidebar, toggle;

  beforeEach(async () => {
    sidebar = fixtureSync(`
      <vaadin-app-sidebar>
        <vaadin-app-sidebar-rail-toggle slot="footer"></vaadin-app-sidebar-rail-toggle>
      </vaadin-app-sidebar>
    `);
    await nextRender();
    toggle = sidebar.querySelector('vaadin-app-sidebar-rail-toggle');
  });

  describe('host', () => {
    it('default', async () => {
      await expect(toggle).dom.to.equalSnapshot();
    });

    it('rail icon-only', async () => {
      sidebar.rail = true;
      await nextRender();
      await expect(toggle).dom.to.equalSnapshot();
    });

    it('rail icon-on-top', async () => {
      sidebar.rail = true;
      sidebar.railMode = 'icon-on-top';
      await nextRender();
      await expect(toggle).dom.to.equalSnapshot();
    });
  });

  describe('shadow', () => {
    it('default', async () => {
      await expect(toggle).shadowDom.to.equalSnapshot();
    });

    it('rail', async () => {
      sidebar.rail = true;
      await nextRender();
      await expect(toggle).shadowDom.to.equalSnapshot();
    });
  });
});
