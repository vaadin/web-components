import { expect } from '@vaadin/chai-plugins';
import { fixtureSync, nextFrame, nextRender, nextResize } from '@vaadin/testing-helpers';
import './enable-feature-flag.js';
import '@vaadin/app-layout/vaadin-app-layout.js';
import '../vaadin-view-layout.js';

describe('drawer toggle', () => {
  let appLayout, layout;

  function getToggle() {
    return layout.querySelector(':scope > vaadin-drawer-toggle');
  }

  async function setOverlay(overlay) {
    appLayout.style.setProperty('--vaadin-app-layout-drawer-overlay', String(overlay));
    appLayout.__setOverlayMode(overlay);
    // The overlay mode changes the App Layout padding, and the App Layout reads
    // the overlay state again on the next frame after it resizes.
    await nextFrame();
    await nextFrame();
  }

  describe('outside an App Layout', () => {
    beforeEach(async () => {
      layout = fixtureSync('<vaadin-view-layout></vaadin-view-layout>');
      await nextRender();
    });

    it('should not add a drawer toggle', () => {
      expect(getToggle()).to.be.null;
    });
  });

  describe('inside an App Layout', () => {
    beforeEach(async () => {
      appLayout = fixtureSync(`
        <vaadin-app-layout style="width: 800px; height: 400px; --vaadin-app-layout-drawer-overlay: false; --vaadin-app-layout-transition-duration: 0s;">
          <div slot="drawer">Drawer</div>
          <vaadin-view-layout>
            <h2 slot="header">Title</h2>
          </vaadin-view-layout>
        </vaadin-app-layout>
      `);
      layout = appLayout.querySelector('vaadin-view-layout');
      // Wait for the App Layout to apply the overlay state of its first resize.
      await nextResize(appLayout);
      await nextFrame();
    });

    it('should not add a drawer toggle when the drawer is not an overlay', () => {
      expect(getToggle()).to.be.null;
      expect(layout.hasAttribute('has-header-start')).to.be.false;
    });

    it('should add a drawer toggle to the header start slot when the drawer becomes an overlay', async () => {
      await setOverlay(true);
      const toggle = getToggle();
      expect(toggle).to.be.ok;
      expect(toggle.slot).to.equal('header-start');
      expect(layout.hasAttribute('has-header-start')).to.be.true;
    });

    it('should add the drawer toggle as the first child', async () => {
      await setOverlay(true);
      expect(layout.firstElementChild).to.equal(getToggle());
    });

    it('should remove the drawer toggle when the drawer is no longer an overlay', async () => {
      await setOverlay(true);
      await setOverlay(false);
      expect(getToggle()).to.be.null;
      expect(layout.hasAttribute('has-header-start')).to.be.false;
    });

    it('should reuse the same drawer toggle', async () => {
      await setOverlay(true);
      const toggle = getToggle();
      await setOverlay(false);
      await setOverlay(true);
      expect(getToggle()).to.equal(toggle);
    });

    it('should open the drawer when the drawer toggle is clicked', async () => {
      await setOverlay(true);
      appLayout.drawerOpened = false;
      getToggle().click();
      expect(appLayout.drawerOpened).to.be.true;
    });

    it('should remove the drawer toggle when the layout is moved out of the App Layout', async () => {
      await setOverlay(true);
      appLayout.after(layout);
      await setOverlay(false);
      await setOverlay(true);
      expect(getToggle()).to.be.null;
      layout.remove();
    });

    describe('header start content', () => {
      let button;

      beforeEach(() => {
        button = document.createElement('button');
        button.slot = 'header-start';
        button.textContent = 'Back';
      });

      it('should not add a drawer toggle when the header start slot has content', async () => {
        layout.append(button);
        await nextFrame();
        await setOverlay(true);
        expect(getToggle()).to.be.null;
      });

      it('should remove the drawer toggle when content is added to the header start slot', async () => {
        await setOverlay(true);
        layout.append(button);
        await nextFrame();
        expect(getToggle()).to.be.null;
        expect(button.assignedSlot).to.be.ok;
      });

      it('should restore the drawer toggle when the header start content is removed', async () => {
        layout.append(button);
        await nextFrame();
        await setOverlay(true);
        button.remove();
        await nextFrame();
        expect(getToggle()).to.be.ok;
      });
    });

    describe('custom drawer toggle', () => {
      it('should not add a drawer toggle when the layout has another drawer toggle', async () => {
        const header = document.createElement('div');
        header.slot = 'header';
        header.innerHTML = '<vaadin-drawer-toggle></vaadin-drawer-toggle>';
        layout.append(header);
        await setOverlay(true);
        expect(getToggle()).to.be.null;
        expect(layout.querySelectorAll('vaadin-drawer-toggle').length).to.equal(1);
      });

      it('should not add a drawer toggle when another listener adds a drawer toggle', async () => {
        const custom = document.createElement('vaadin-drawer-toggle');
        custom.slot = 'header';
        appLayout.addEventListener('overlay-changed', () => layout.append(custom), { once: true });
        await setOverlay(true);
        expect(getToggle()).to.equal(custom);
        expect(layout.querySelectorAll('vaadin-drawer-toggle').length).to.equal(1);
      });
    });
  });
});
