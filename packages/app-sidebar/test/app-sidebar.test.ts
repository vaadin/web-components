import { expect } from '@vaadin/chai-plugins';
import { fixtureSync, nextFrame, nextRender } from '@vaadin/testing-helpers';
import './enable-feature-flag.js';
import '../vaadin-app-sidebar.js';
import type { SideNav } from '@vaadin/side-nav/src/vaadin-side-nav.js';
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

    ['logo', 'title'].forEach((slotName) => {
      it(`should toggle has-header attribute on ${slotName} slot content`, async () => {
        sidebar.querySelector('[slot="header"]')!.remove();

        const element = document.createElement('span');
        element.slot = slotName;
        sidebar.appendChild(element);
        await nextFrame();
        expect(sidebar.hasAttribute('has-header')).to.be.true;

        element.remove();
        await nextFrame();
        expect(sidebar.hasAttribute('has-header')).to.be.false;
      });
    });

    it('should toggle has-header attribute on headerTitle property change', async () => {
      sidebar.querySelector('[slot="header"]')!.remove();

      sidebar.headerTitle = 'My App';
      await nextFrame();
      expect(sidebar.hasAttribute('has-header')).to.be.true;

      sidebar.headerTitle = null;
      await nextFrame();
      expect(sidebar.hasAttribute('has-header')).to.be.false;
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

  describe('header title', () => {
    it('should render headerTitle only while title slot has no custom element', async () => {
      sidebar.headerTitle = 'My App';
      await nextFrame();
      expect(sidebar.querySelector('[slot="title"]')!.textContent).to.equal('My App');

      const title = document.createElement('span');
      title.slot = 'title';
      sidebar.appendChild(title);
      await nextFrame();
      expect([...sidebar.querySelectorAll('[slot="title"]')]).to.eql([title]);

      title.remove();
      await nextFrame();
      expect(sidebar.querySelector('[slot="title"]')!.textContent).to.equal('My App');
    });
  });

  describe('overflow', () => {
    let content: HTMLElement;

    function addItems(count: number) {
      const items = Array.from({ length: count }, () => {
        const item = document.createElement('div');
        item.textContent = 'Item';
        item.className = 'item';
        return item;
      });
      sidebar.append(...items);
    }

    beforeEach(async () => {
      sidebar.style.height = '300px';
      content = sidebar.shadowRoot!.querySelector<HTMLElement>('[part~="content"]')!;
      await nextFrame();
    });

    it('should not set overflow attribute when content fits', () => {
      expect(sidebar.hasAttribute('overflow')).to.be.false;
    });

    it('should set overflow attribute to bottom when content is added', async () => {
      addItems(50);
      await nextFrame();
      await nextFrame();
      expect(sidebar.getAttribute('overflow')).to.equal('bottom');
    });

    it('should remove overflow attribute when content is removed', async () => {
      addItems(50);
      await nextFrame();
      await nextFrame();

      sidebar.querySelectorAll('.item').forEach((item) => item.remove());
      await nextFrame();
      await nextFrame();
      expect(sidebar.hasAttribute('overflow')).to.be.false;
    });

    it('should update overflow attribute when content grows', async () => {
      const item = sidebar.querySelector<HTMLElement>(':scope > :not([slot])')!;
      item.style.height = '1000px';
      await nextFrame();
      await nextFrame();
      expect(sidebar.getAttribute('overflow')).to.equal('bottom');
    });

    it('should update overflow attribute on scroll', async () => {
      addItems(50);
      await nextFrame();
      await nextFrame();

      content.scrollTop = 10;
      content.dispatchEvent(new Event('scroll'));
      expect(sidebar.getAttribute('overflow')).to.equal('top bottom');

      content.scrollTop = content.scrollHeight;
      content.dispatchEvent(new Event('scroll'));
      expect(sidebar.getAttribute('overflow')).to.equal('top');
    });
  });

  describe('header and footer', () => {
    it('should hide header part when there is no header content', async () => {
      const header = sidebar.shadowRoot!.querySelector<HTMLElement>('[part~="header"]')!;
      expect(getComputedStyle(header).display).to.not.equal('none');

      sidebar.querySelector('[slot="header"]')!.remove();
      await nextFrame();
      expect(getComputedStyle(header).display).to.equal('none');
    });

    it('should hide footer part when there is no footer content', async () => {
      const footer = sidebar.shadowRoot!.querySelector<HTMLElement>('[part~="footer"]')!;
      expect(getComputedStyle(footer).display).to.not.equal('none');

      sidebar.querySelector('[slot="footer"]')!.remove();
      await nextFrame();
      expect(getComputedStyle(footer).display).to.equal('none');
    });
  });

  describe('rail', () => {
    let sideNavs: SideNav[];

    beforeEach(async () => {
      sidebar = fixtureSync(`
        <vaadin-app-sidebar>
          <vaadin-side-nav slot="header"></vaadin-side-nav>
          <vaadin-side-nav></vaadin-side-nav>
          <vaadin-side-nav slot="footer"></vaadin-side-nav>
        </vaadin-app-sidebar>
      `);
      await nextRender();
      sideNavs = [...sidebar.querySelectorAll('vaadin-side-nav')];
    });

    it('should not set mode on side navs by default', () => {
      sideNavs.forEach((sideNav) => {
        expect(sideNav.mode).to.be.undefined;
      });
    });

    it('should toggle mode on side navs when toggling rail', async () => {
      sidebar.rail = true;
      await nextRender();
      sideNavs.forEach((sideNav) => {
        expect(sideNav.mode).to.equal('icon-only');
      });

      sidebar.rail = false;
      await nextRender();
      sideNavs.forEach((sideNav) => {
        expect(sideNav.mode).to.be.undefined;
      });
    });

    it('should update mode on side navs when changing railMode', async () => {
      sidebar.rail = true;
      sidebar.railMode = 'icon-on-top';
      await nextRender();
      sideNavs.forEach((sideNav) => {
        expect(sideNav.mode).to.equal('icon-on-top');
      });
    });

    it('should set mode on a side nav added dynamically', async () => {
      sidebar.rail = true;
      await nextRender();

      const sideNav = document.createElement('vaadin-side-nav');
      sidebar.appendChild(sideNav);
      await nextRender();
      expect(sideNav.mode).to.equal('icon-only');
    });
  });

  describe('rail header', () => {
    let header: HTMLElement;

    beforeEach(async () => {
      sidebar = fixtureSync('<vaadin-app-sidebar header-title="My App" rail></vaadin-app-sidebar>');
      await nextRender();
      header = sidebar.shadowRoot!.querySelector<HTMLElement>('[part~="header"]')!;
    });

    it('should toggle visually hidden header part with only a title when toggling rail', async () => {
      expect(getComputedStyle(header).position).to.equal('absolute');

      sidebar.rail = false;
      await nextRender();
      expect(getComputedStyle(header).position).to.equal('static');
    });

    it('should not visually hide header part with only a title in icon-on-top mode', async () => {
      sidebar.railMode = 'icon-on-top';
      await nextRender();
      expect(getComputedStyle(header).position).to.equal('static');
    });

    ['logo', 'header'].forEach((slotName) => {
      it(`should toggle visually hidden header part on ${slotName} slot content`, async () => {
        const element = document.createElement('span');
        element.slot = slotName;
        sidebar.appendChild(element);
        await nextRender();
        expect(getComputedStyle(header).position).to.equal('static');

        element.remove();
        await nextRender();
        expect(getComputedStyle(header).position).to.equal('absolute');
      });
    });
  });
});
