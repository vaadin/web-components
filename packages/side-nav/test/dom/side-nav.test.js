import { expect } from '@vaadin/chai-plugins';
import { fixtureSync, nextFrame, nextRender } from '@vaadin/testing-helpers';
import '../../src/vaadin-side-nav.js';
import { resetUniqueId } from '@vaadin/component-base/src/unique-id-utils.js';

describe('vaadin-side-nav', () => {
  let sideNav;

  beforeEach(async () => {
    resetUniqueId();
    sideNav = fixtureSync(
      `
        <vaadin-side-nav>
          <span slot="label">Main menu</span>
          <vaadin-side-nav-item>Item 1</vaadin-side-nav-item>
          <vaadin-side-nav-item>Item 2</vaadin-side-nav-item>
        </vaadin-side-nav>
            `,
    );
    await nextFrame();
  });

  describe('host', () => {
    it('default', async () => {
      await expect(sideNav).dom.to.equalSnapshot();
    });

    it('collapsible', async () => {
      sideNav.collapsible = true;
      await nextRender();
      await expect(sideNav).dom.to.equalSnapshot();
    });

    it('collapsed', async () => {
      sideNav.collapsible = true;
      sideNav.collapsed = true;
      await nextRender();
      await expect(sideNav).dom.to.equalSnapshot();
    });

    it('icon-only', async () => {
      sideNav.collapsible = true;
      sideNav.mode = 'icon-only';
      await nextRender();
      await expect(sideNav).dom.to.equalSnapshot();
    });

    it('icon-on-top', async () => {
      sideNav.collapsible = true;
      sideNav.mode = 'icon-on-top';
      await nextRender();
      await expect(sideNav).dom.to.equalSnapshot();
    });
  });

  describe('shadow', () => {
    it('default', async () => {
      await expect(sideNav).shadowDom.to.equalSnapshot();
    });

    it('collapsible', async () => {
      sideNav.collapsible = true;
      await nextRender();
      await expect(sideNav).shadowDom.to.equalSnapshot();
    });

    it('collapsed', async () => {
      sideNav.collapsible = true;
      sideNav.collapsed = true;
      await nextRender();
      await expect(sideNav).shadowDom.to.equalSnapshot();
    });

    it('icon-only', async () => {
      sideNav.collapsible = true;
      sideNav.mode = 'icon-only';
      await nextRender();
      await expect(sideNav).shadowDom.to.equalSnapshot();
    });

    it('icon-on-top', async () => {
      sideNav.collapsible = true;
      sideNav.mode = 'icon-on-top';
      await nextRender();
      await expect(sideNav).shadowDom.to.equalSnapshot();
    });
  });
});
