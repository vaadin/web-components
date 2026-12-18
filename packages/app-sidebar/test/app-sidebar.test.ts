import { expect } from '@vaadin/chai-plugins';
import { sendKeys } from '@vaadin/test-runner-commands';
import { fixtureSync, nextFrame, nextRender, nextResize } from '@vaadin/testing-helpers';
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

  describe('keyboard navigation', () => {
    let header: HTMLElement, footer: HTMLElement, content: HTMLElement;
    let before: HTMLElement, target: HTMLElement, after: HTMLElement;

    function createSpacer() {
      const spacer = document.createElement('div');
      spacer.style.height = '500px';
      return spacer;
    }

    // Scroll so that the target is fully covered, next to the inner edge of the header
    function scrollTargetUnderHeader() {
      content.scrollTop += target.getBoundingClientRect().bottom - header.getBoundingClientRect().bottom + 2;
    }

    // Scroll so that the target is fully covered, next to the inner edge of the footer
    function scrollTargetUnderFooter() {
      content.scrollTop += target.getBoundingClientRect().top - footer.getBoundingClientRect().top - 2;
    }

    beforeEach(() => {
      sidebar.style.height = '300px';
      header = sidebar.shadowRoot!.querySelector<HTMLElement>('[part~="header"]')!;
      footer = sidebar.shadowRoot!.querySelector<HTMLElement>('[part~="footer"]')!;
      content = sidebar.shadowRoot!.querySelector<HTMLElement>('[part~="content"]')!;

      [before, target, after] = Array.from({ length: 3 }, () => {
        const item = document.createElement('div');
        item.tabIndex = 0;
        item.textContent = 'Item';
        return item;
      });
      sidebar.append(before, createSpacer(), target, createSpacer(), after);
    });

    it('should scroll the element focused under the header into view', async () => {
      scrollTargetUnderHeader();
      after.focus({ preventScroll: true });
      await sendKeys({ press: 'Shift+Tab' });
      expect(target.getBoundingClientRect().top).to.be.at.least(header.getBoundingClientRect().bottom - 1);
    });

    it('should scroll the element focused under the footer into view', async () => {
      scrollTargetUnderFooter();
      before.focus({ preventScroll: true });
      await sendKeys({ press: 'Tab' });
      expect(target.getBoundingClientRect().bottom).to.be.at.most(footer.getBoundingClientRect().top + 1);
    });

    it('should scroll the element focused under the resized header into view', async () => {
      sidebar.querySelector<HTMLElement>('[slot="header"]')!.style.height = '100px';
      await nextResize(header);

      scrollTargetUnderHeader();
      after.focus({ preventScroll: true });
      await sendKeys({ press: 'Shift+Tab' });
      expect(target.getBoundingClientRect().top).to.be.at.least(header.getBoundingClientRect().bottom - 1);
    });

    it('should scroll the element focused under the resized footer into view', async () => {
      sidebar.querySelector<HTMLElement>('[slot="footer"]')!.style.height = '100px';
      await nextResize(footer);

      scrollTargetUnderFooter();
      before.focus({ preventScroll: true });
      await sendKeys({ press: 'Tab' });
      expect(target.getBoundingClientRect().bottom).to.be.at.most(footer.getBoundingClientRect().top + 1);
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
});
