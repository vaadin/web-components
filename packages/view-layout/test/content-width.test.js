import { expect } from '@vaadin/chai-plugins';
import { fixtureSync, nextFrame } from '@vaadin/testing-helpers';
import '@vaadin/grid';

window.Vaadin ||= {};
window.Vaadin.featureFlags ||= {};
window.Vaadin.featureFlags.viewLayoutComponent = true;
await import('../vaadin-view-layout.js');

describe('content width', () => {
  let view, content, rule, grid;

  beforeEach(async () => {
    view = fixtureSync(`
      <vaadin-view-layout style="width: 600px; height: 400px; --vaadin-view-layout-content-max-width: 320px; --vaadin-view-layout-padding-inline: 20px">
        <span slot="title">Bookings</span>
        <div>Arrivals</div>
        <hr edge-to-edge>
        <vaadin-grid edge-to-edge all-rows-visible>
          <vaadin-grid-column path="guest"></vaadin-grid-column>
          <vaadin-grid-column path="room"></vaadin-grid-column>
        </vaadin-grid>
        <span slot="footer">Summary</span>
      </vaadin-view-layout>
    `);
    content = view.querySelector('div');
    rule = view.querySelector('hr');
    grid = view.querySelector('vaadin-grid');
    grid.items = [{ guest: 'Alex', room: 'Suite' }];
    await nextFrame();
  });

  it('shows indicators only for overflowing edges with header or footer content', async () => {
    const header = view.shadowRoot.querySelector('[part="header"]');
    const footer = view.shadowRoot.querySelector('[part="footer"]');
    const topOpacity = () => getComputedStyle(header, '::after').opacity;
    const bottomOpacity = () => getComputedStyle(footer, '::before').opacity;
    content.style.height = '800px';
    await nextFrame();
    await nextFrame();
    expect(topOpacity()).to.equal('0');
    expect(bottomOpacity()).to.equal('1');

    view.scrollTop = 100;
    await nextFrame();
    expect(header.getBoundingClientRect().top).to.equal(view.getBoundingClientRect().top);
    expect(footer.getBoundingClientRect().bottom).to.equal(view.getBoundingClientRect().bottom);
    expect(content.getBoundingClientRect().top).to.be.below(header.getBoundingClientRect().top);
    expect(topOpacity()).to.equal('1');
    expect(bottomOpacity()).to.equal('1');

    view.querySelector('[slot="title"]').remove();
    await nextFrame();
    expect(topOpacity()).to.equal('0');
    expect(bottomOpacity()).to.equal('1');

    view.querySelector('[slot="footer"]').slot = 'header-prefix';
    await nextFrame();
    expect(topOpacity()).to.equal('1');
    expect(bottomOpacity()).to.equal('0');
  });

  it('centers the capped content and keeps opted-in elements full width', () => {
    const bounds = view.getBoundingClientRect();
    expect(content.getBoundingClientRect().width).to.equal(320);
    expect(content.getBoundingClientRect().left - bounds.left).to.equal(140);
    for (const child of [rule, grid]) {
      expect(child.getBoundingClientRect().left).to.equal(bounds.left);
      expect(child.getBoundingClientRect().right).to.equal(bounds.right);
    }
    rule.removeAttribute('edge-to-edge');
    expect(rule.getBoundingClientRect().width).to.be.at.most(320);
  });

  it('can constrain either region independently or both together', () => {
    const title = view.querySelector('[slot="title"]');
    const footer = view.querySelector('[slot="footer"]');
    const titleStart = title.getBoundingClientRect().left;
    const footerStart = footer.getBoundingClientRect().left;
    const column = content.getBoundingClientRect();

    for (const theme of ['constrain-header', 'constrain-footer', 'constrain-header constrain-footer']) {
      view.setAttribute('theme', theme);
      for (const part of ['header', 'footer']) {
        const bounds = view.shadowRoot.querySelector(`[part="${part}"]`).getBoundingClientRect();
        expect(bounds.left).to.equal(view.getBoundingClientRect().left);
        expect(bounds.right).to.equal(view.getBoundingClientRect().right);
      }
      expect(title.getBoundingClientRect().left).to.equal(
        theme.includes('constrain-header') ? column.left : titleStart,
      );
      expect(footer.getBoundingClientRect().left).to.equal(
        theme.includes('constrain-footer') ? column.left : footerStart,
      );
      expect(grid.getBoundingClientRect().width).to.equal(600);
    }

    view.style.removeProperty('--vaadin-view-layout-content-max-width');
    expect(title.getBoundingClientRect().left).to.equal(titleStart);
    expect(footer.getBoundingClientRect().left).to.equal(footerStart);
  });

  it('aligns a constrained custom header with both edges of the content column', async () => {
    const header = document.createElement('div');
    header.slot = 'header';
    header.textContent = 'Workshop guide';
    view.append(header);
    view.setAttribute('theme', 'constrain-header');
    await nextFrame();

    for (const width of [300, 350, 600]) {
      view.style.width = `${width}px`;
      const column = content.getBoundingClientRect();
      expect(header.getBoundingClientRect().left).to.equal(column.left);
      expect(header.getBoundingClientRect().right).to.equal(column.right);
    }
  });

  it('aligns the title and footer with the content gutter in a narrow view', () => {
    view.style.width = '300px';
    const left = view.getBoundingClientRect().left + 20;
    for (const child of [view.querySelector('[slot="title"]'), content]) {
      expect(child.getBoundingClientRect().left).to.equal(left);
    }
    const headerStyle = getComputedStyle(view.shadowRoot.querySelector('[part="header"]'));
    expect(headerStyle.paddingInlineStart).to.equal(headerStyle.paddingBlockStart);
    const footer = view.querySelector('[slot="footer"]');
    footer.style.flex = '1';
    for (const theme of ['', 'constrain-footer']) {
      view.setAttribute('theme', theme);
      expect(footer.getBoundingClientRect().left).to.equal(content.getBoundingClientRect().left);
      expect(footer.getBoundingClientRect().right).to.equal(content.getBoundingClientRect().right);
    }
    expect(content.getBoundingClientRect().width).to.equal(260);
    expect(grid.getBoundingClientRect().width).to.equal(300);
  });

  it('places the prefix at the header padding and the title after it', async () => {
    const prefix = document.createElement('button');
    prefix.slot = 'header-prefix';
    prefix.textContent = 'Back';
    view.prepend(prefix);
    await nextFrame();
    const header = view.shadowRoot.querySelector('[part="header"]');
    const title = view.querySelector('[slot="title"]');
    expect(prefix.getBoundingClientRect().left - view.getBoundingClientRect().left).to.equal(
      parseFloat(getComputedStyle(header).paddingBlockStart),
    );
    expect(title.getBoundingClientRect().left - prefix.getBoundingClientRect().right).to.equal(
      parseFloat(getComputedStyle(header).columnGap),
    );
  });

  it('applies logical outer cell padding and keeps the grid sides flush only in edge-to-edge mode', () => {
    const first = grid.shadowRoot.querySelector('#items .first-column-cell slot').assignedElements()[0];
    const last = grid.shadowRoot.querySelector('#items .last-column-cell slot').assignedElements()[0];
    expect(getComputedStyle(first).paddingInlineStart).to.equal('20px');
    expect(getComputedStyle(last).paddingInlineEnd).to.equal('20px');
    expect(parseFloat(getComputedStyle(grid).borderTopWidth)).to.be.above(0);
    expect(parseFloat(getComputedStyle(grid).borderBottomWidth)).to.be.above(0);
    expect(getComputedStyle(grid).borderInlineStartWidth).to.equal('0px');
    expect(getComputedStyle(grid).paddingInlineStart).to.equal('0px');
    expect(getComputedStyle(grid).borderInlineEndWidth).to.equal('0px');
    expect(getComputedStyle(grid).paddingInlineEnd).to.equal('0px');
    grid.removeAttribute('edge-to-edge');
    grid.style.setProperty('--vaadin-grid-cell-padding', '2px 4px 6px 8px');
    expect(getComputedStyle(first).paddingInlineStart).to.equal('8px');
    expect(getComputedStyle(last).paddingInlineEnd).to.equal('4px');
    expect(grid.getBoundingClientRect().width).to.equal(320);
  });
});
