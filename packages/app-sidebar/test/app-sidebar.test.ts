import { expect } from '@vaadin/chai-plugins';
import { fixtureSync, nextFrame, nextRender } from '@vaadin/testing-helpers';
import './enable-feature-flag.js';
import '../vaadin-app-sidebar.js';
import type { AppSidebar } from '../vaadin-app-sidebar.js';

describe('vaadin-app-sidebar', () => {
  let sidebar: AppSidebar;

  beforeEach(async () => {
    sidebar = fixtureSync(`
      <vaadin-app-sidebar>
        <div slot="header">Header</div>
        <div>Content</div>
        <div slot="footer">Footer</div>
      </vaadin-app-sidebar>
    `);
    await nextRender();
  });

  describe('custom element definition', () => {
    let tagName: string;

    beforeEach(() => {
      tagName = sidebar.tagName.toLowerCase();
    });

    it('should be defined in custom element registry', () => {
      expect(customElements.get(tagName)).to.be.ok;
    });

    it('should have a valid static "is" getter', () => {
      expect((customElements.get(tagName) as any).is).to.equal(tagName);
    });
  });

  describe('state attributes', () => {
    it('should toggle has-header attribute on header slot content', async () => {
      expect(sidebar.hasAttribute('has-header')).to.be.true;

      const header = sidebar.querySelector('[slot="header"]')!;
      header.remove();
      await nextFrame();
      expect(sidebar.hasAttribute('has-header')).to.be.false;

      sidebar.appendChild(header);
      await nextFrame();
      expect(sidebar.hasAttribute('has-header')).to.be.true;
    });

    it('should toggle has-footer attribute on footer slot content', async () => {
      expect(sidebar.hasAttribute('has-footer')).to.be.true;

      const footer = sidebar.querySelector('[slot="footer"]')!;
      footer.remove();
      await nextFrame();
      expect(sidebar.hasAttribute('has-footer')).to.be.false;

      sidebar.appendChild(footer);
      await nextFrame();
      expect(sidebar.hasAttribute('has-footer')).to.be.true;
    });
  });

  describe('header', () => {
    let header: HTMLElement;

    beforeEach(() => {
      header = sidebar.shadowRoot!.querySelector('[part~="header"]')!;
    });

    it('should hide header part when there is no header content', async () => {
      expect(getComputedStyle(header).display).to.not.equal('none');

      sidebar.querySelector('[slot="header"]')!.remove();
      await nextFrame();
      expect(getComputedStyle(header).display).to.equal('none');
    });
  });
});
