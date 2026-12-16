import { expect } from '@vaadin/chai-plugins';
import { fixtureSync, nextRender } from '@vaadin/testing-helpers';
import '../enable-feature-flag.js';
import '../../src/vaadin-app-sidebar.js';

describe('vaadin-app-sidebar', () => {
  let sidebar;

  beforeEach(async () => {
    sidebar = fixtureSync('<vaadin-app-sidebar></vaadin-app-sidebar>');
    await nextRender();
  });

  it('shadow', async () => {
    await expect(sidebar).shadowDom.to.equalSnapshot();
  });
});
