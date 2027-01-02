import { expect } from '@vaadin/chai-plugins';
import { fixtureSync, nextRender } from '@vaadin/testing-helpers';
import '../enable-feature-flag.js';
import '../../src/vaadin-app-sidebar-rail-toggle.js';
import { resetUniqueId } from '@vaadin/component-base/src/unique-id-utils.js';

describe('vaadin-app-sidebar-rail-toggle', () => {
  let toggle;

  beforeEach(async () => {
    resetUniqueId();
    toggle = fixtureSync('<vaadin-app-sidebar-rail-toggle></vaadin-app-sidebar-rail-toggle>');
    await nextRender();
  });

  describe('host', () => {
    it('default', async () => {
      await expect(toggle).dom.to.equalSnapshot();
    });

    it('rail icon-only', async () => {
      toggle.rail = true;
      await nextRender();
      await expect(toggle).dom.to.equalSnapshot();
    });

    it('rail icon-on-top', async () => {
      toggle.rail = true;
      toggle.railMode = 'icon-on-top';
      await nextRender();
      await expect(toggle).dom.to.equalSnapshot();
    });
  });

  describe('shadow', () => {
    it('default', async () => {
      await expect(toggle).shadowDom.to.equalSnapshot();
    });

    it('rail', async () => {
      toggle.rail = true;
      await nextRender();
      await expect(toggle).shadowDom.to.equalSnapshot();
    });
  });
});
