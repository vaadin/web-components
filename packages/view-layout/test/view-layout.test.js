import { expect } from '@vaadin/chai-plugins';
import { fixtureSync, nextRender, nextResize } from '@vaadin/testing-helpers';
import './enable-feature-flag.js';
import '../vaadin-view-layout.js';
import { Scroller } from '@vaadin/scroller/src/vaadin-scroller.js';

describe('vaadin-view-layout', () => {
  let layout;

  describe('custom element definition', () => {
    beforeEach(async () => {
      layout = fixtureSync('<vaadin-view-layout></vaadin-view-layout>');
      await nextRender();
    });

    it('should be defined in custom element registry', () => {
      expect(customElements.get('vaadin-view-layout')).to.be.ok;
    });

    it('should have a valid static "is" getter', () => {
      expect(customElements.get('vaadin-view-layout').is).to.equal('vaadin-view-layout');
    });

    it('should extend Scroller', () => {
      expect(layout).to.be.instanceOf(Scroller);
    });
  });

  describe('slots', () => {
    beforeEach(async () => {
      layout = fixtureSync(`
        <vaadin-view-layout>
          <div slot="header-start">Header start</div>
          <div slot="header">Header</div>
          <div slot="header-end">Header end</div>
          <div id="content">Content</div>
          <div slot="footer-start">Footer start</div>
          <div slot="footer">Footer</div>
          <div slot="footer-end">Footer end</div>
        </vaadin-view-layout>
      `);
      await nextRender();
    });

    ['header-start', 'header', 'header-end'].forEach((name) => {
      it(`should render ${name} slot content in the header part`, () => {
        const child = layout.querySelector(`[slot="${name}"]`);
        expect(child.assignedSlot.name).to.equal(name);
        expect(child.assignedSlot.parentElement.getAttribute('part')).to.equal('header');
      });
    });

    ['footer-start', 'footer', 'footer-end'].forEach((name) => {
      it(`should render ${name} slot content in the footer part`, () => {
        const child = layout.querySelector(`[slot="${name}"]`);
        expect(child.assignedSlot.name).to.equal(name);
        expect(child.assignedSlot.parentElement.getAttribute('part')).to.equal('footer');
      });
    });

    it('should render default slot content in the content part', () => {
      const child = layout.querySelector('#content');
      expect(child.assignedSlot.name).to.equal('');
      expect(child.assignedSlot.parentElement.getAttribute('part')).to.equal('content');
    });
  });

  describe('scroll padding', () => {
    const paddingBlock = 10;
    let header, footer, items;

    beforeEach(async () => {
      layout = fixtureSync(`
        <vaadin-view-layout style="height: 300px; --vaadin-view-layout-padding-block: ${paddingBlock}px">
          <div slot="header" style="height: 40px">Header</div>
          ${Array.from({ length: 20 }, (_, i) => `<div style="height: 50px">Item ${i}</div>`).join('')}
          <div slot="footer" style="height: 30px">Footer</div>
        </vaadin-view-layout>
      `);
      await nextRender();
      header = layout.shadowRoot.querySelector('[part="header"]');
      footer = layout.shadowRoot.querySelector('[part="footer"]');
      items = [...layout.querySelectorAll(':scope > :not([slot])')];
    });

    it('should keep an element scrolled into view at the start below the header', () => {
      items[10].scrollIntoView({ block: 'start' });
      const itemTop = items[10].getBoundingClientRect().top;
      expect(itemTop).to.be.closeTo(header.getBoundingClientRect().bottom + paddingBlock, 1);
    });

    it('should keep an element scrolled into view at the end above the footer', () => {
      items[10].scrollIntoView({ block: 'end' });
      const itemBottom = items[10].getBoundingClientRect().bottom;
      expect(itemBottom).to.be.closeTo(footer.getBoundingClientRect().top - paddingBlock, 1);
    });

    it('should update the scroll padding when the header height changes', async () => {
      const headerContent = layout.querySelector('[slot="header"]');
      headerContent.style.height = '80px';
      await nextResize(header);

      items[10].scrollIntoView({ block: 'start' });
      const itemTop = items[10].getBoundingClientRect().top;
      expect(itemTop).to.be.closeTo(header.getBoundingClientRect().bottom + paddingBlock, 1);
    });

    it('should update the scroll padding when the header content is removed', async () => {
      layout.querySelector('[slot="header"]').remove();
      await nextResize(header);

      items[10].scrollIntoView({ block: 'start' });
      const itemTop = items[10].getBoundingClientRect().top;
      expect(itemTop).to.be.closeTo(layout.getBoundingClientRect().top + paddingBlock, 1);
    });
  });
});
