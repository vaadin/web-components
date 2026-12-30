import { expect } from '@vaadin/chai-plugins';
import { sendKeys } from '@vaadin/test-runner-commands';
import { fire, fixtureSync, nextRender } from '@vaadin/testing-helpers';
import './enable-feature-flag.js';
import '../vaadin-app-sidebar.js';
import '../vaadin-app-sidebar-rail-toggle.js';
import { Tooltip } from '@vaadin/tooltip/src/vaadin-tooltip.js';
import type { AppSidebar } from '../vaadin-app-sidebar.js';
import type { AppSidebarRailToggle } from '../vaadin-app-sidebar-rail-toggle.js';

describe('vaadin-app-sidebar-rail-toggle', () => {
  let sidebar: AppSidebar;
  let toggle: AppSidebarRailToggle;
  let label: HTMLElement;

  beforeEach(async () => {
    sidebar = fixtureSync(`
      <vaadin-app-sidebar>
        <vaadin-app-sidebar-rail-toggle slot="footer"></vaadin-app-sidebar-rail-toggle>
      </vaadin-app-sidebar>
    `);
    await nextRender();
    toggle = sidebar.querySelector('vaadin-app-sidebar-rail-toggle')!;
    label = toggle.shadowRoot!.querySelector('[part="label"]')!;
  });

  describe('custom element definition', () => {
    let tagName: string;

    beforeEach(() => {
      tagName = toggle.tagName.toLowerCase();
    });

    it('should be defined in custom element registry', () => {
      expect(customElements.get(tagName)).to.be.ok;
    });

    it('should have a valid static "is" getter', () => {
      expect((customElements.get(tagName) as any).is).to.equal(tagName);
    });
  });

  describe('toggling', () => {
    it('should enable rail on the sidebar on click', () => {
      toggle.click();
      expect(sidebar.rail).to.be.true;
    });

    it('should disable rail on the sidebar on click', async () => {
      sidebar.rail = true;
      await nextRender();
      toggle.click();
      expect(sidebar.rail).to.be.false;
    });

    it('should enable rail on the sidebar on Enter', async () => {
      toggle.focus();
      await sendKeys({ press: 'Enter' });
      expect(sidebar.rail).to.be.true;
    });
  });

  describe('sidebar state', () => {
    it('should toggle rail attribute when toggling rail on the sidebar', async () => {
      sidebar.rail = true;
      await nextRender();
      expect(toggle.hasAttribute('rail')).to.be.true;

      sidebar.rail = false;
      await nextRender();
      expect(toggle.hasAttribute('rail')).to.be.false;
    });
  });

  describe('tooltip', () => {
    let tooltip: Tooltip;

    before(() => {
      Tooltip.setDefaultFocusDelay(0);
      Tooltip.setDefaultHoverDelay(0);
      Tooltip.setDefaultHideDelay(0);
    });

    beforeEach(async () => {
      sidebar.rail = true;
      await nextRender();
      tooltip = toggle.querySelector('vaadin-tooltip')!;
    });

    it('should show the label in a tooltip on mouseenter', () => {
      fire(toggle, 'mouseenter');
      expect(tooltip.opened).to.be.true;
      expect(tooltip.text).to.equal('Expand sidebar');
    });

    it('should show the tooltip on keyboard focus', async () => {
      await sendKeys({ press: 'Tab' });
      expect(tooltip.opened).to.be.true;
    });
  });

  describe('i18n', () => {
    it('should use the custom collapse label', async () => {
      toggle.i18n = { collapse: 'Custom collapse' };
      await nextRender();
      expect(label.textContent).to.equal('Custom collapse');
    });

    it('should use the custom expand label', async () => {
      toggle.i18n = { expand: 'Custom expand' };
      sidebar.rail = true;
      await nextRender();
      expect(label.textContent).to.equal('Custom expand');
    });
  });
});
