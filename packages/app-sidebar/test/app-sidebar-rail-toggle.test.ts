import { expect } from '@vaadin/chai-plugins';
import { sendKeys } from '@vaadin/test-runner-commands';
import { fixtureSync, nextRender } from '@vaadin/testing-helpers';
import './enable-feature-flag.js';
import '../vaadin-app-sidebar-rail-toggle.js';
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

    it('should toggle mode attribute when toggling rail on the sidebar', async () => {
      sidebar.rail = true;
      await nextRender();
      expect(toggle.getAttribute('mode')).to.equal('icon-only');

      sidebar.rail = false;
      await nextRender();
      expect(toggle.hasAttribute('mode')).to.be.false;
    });

    it('should update mode attribute when changing railMode on the sidebar', async () => {
      sidebar.rail = true;
      sidebar.railMode = 'icon-on-top';
      await nextRender();
      expect(toggle.getAttribute('mode')).to.equal('icon-on-top');
    });
  });

  describe('standalone', () => {
    beforeEach(async () => {
      toggle = fixtureSync('<vaadin-app-sidebar-rail-toggle></vaadin-app-sidebar-rail-toggle>');
      await nextRender();
      label = toggle.shadowRoot!.querySelector('[part="label"]')!;
    });

    it('should reflect rail property to attribute', async () => {
      toggle.rail = true;
      await nextRender();
      expect(toggle.hasAttribute('rail')).to.be.true;
    });

    it('should set mode attribute to icon-only by default when rail is set', async () => {
      toggle.rail = true;
      await nextRender();
      expect(toggle.getAttribute('mode')).to.equal('icon-only');
    });

    it('should set mode attribute to railMode when rail is set', async () => {
      toggle.rail = true;
      toggle.railMode = 'icon-on-top';
      await nextRender();
      expect(toggle.getAttribute('mode')).to.equal('icon-on-top');
    });

    it('should not set mode attribute when only railMode is set', async () => {
      toggle.railMode = 'icon-on-top';
      await nextRender();
      expect(toggle.hasAttribute('mode')).to.be.false;
    });

    it('should show the expand label when rail is set', async () => {
      toggle.rail = true;
      await nextRender();
      expect(label.textContent).to.equal('Expand sidebar');
    });
  });

  describe('i18n', () => {
    it('should show the collapse label by default', () => {
      expect(label.textContent).to.equal('Collapse sidebar');
    });

    it('should show the expand label when the sidebar is a rail', async () => {
      sidebar.rail = true;
      await nextRender();
      expect(label.textContent).to.equal('Expand sidebar');
    });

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

  describe('moving between sidebars', () => {
    let wrapper: HTMLElement;
    let sidebars: AppSidebar[];

    beforeEach(async () => {
      wrapper = fixtureSync(`
        <div>
          <vaadin-app-sidebar>
            <vaadin-app-sidebar-rail-toggle slot="footer"></vaadin-app-sidebar-rail-toggle>
          </vaadin-app-sidebar>
          <vaadin-app-sidebar></vaadin-app-sidebar>
        </div>
      `);
      await nextRender();
      sidebars = [...wrapper.querySelectorAll('vaadin-app-sidebar')];
      toggle = wrapper.querySelector('vaadin-app-sidebar-rail-toggle')!;
    });

    it('should toggle rail on the new sidebar on click when moved to it', () => {
      sidebars[1].appendChild(toggle);
      toggle.click();
      expect(sidebars[1].rail).to.be.true;
    });

    it('should follow the new sidebar when moved to it', async () => {
      sidebars[1].rail = true;
      sidebars[1].appendChild(toggle);
      await nextRender();
      expect(toggle.hasAttribute('rail')).to.be.true;
    });

    it('should not follow the previous sidebar when moved to another one', async () => {
      sidebars[1].appendChild(toggle);
      sidebars[0].rail = true;
      await nextRender();
      expect(toggle.hasAttribute('rail')).to.be.false;
    });
  });
});
