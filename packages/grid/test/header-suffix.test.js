import { expect } from '@vaadin/chai-plugins';
import { sendKeys } from '@vaadin/test-runner-commands';
import { fixtureSync, nextFrame } from '@vaadin/testing-helpers';
import sinon from 'sinon';
import './grid-test-styles.js';
import '../all-imports.js';
import { flushGrid } from './helpers.js';

describe('header suffix', () => {
  let wrapper, grid, button;

  beforeEach(async () => {
    wrapper = fixtureSync(`
      <div>
        <input id="before" />
        <vaadin-grid style="width: 400px; height: 200px;">
          <vaadin-grid-column path="foo"></vaadin-grid-column>
          <vaadin-grid-column path="bar"></vaadin-grid-column>
          <button slot="header-suffix">Columns</button>
        </vaadin-grid>
        <input id="after" />
      </div>
    `);
    grid = wrapper.querySelector('vaadin-grid');
    grid.items = Array.from({ length: 50 }, (_, i) => ({ foo: `foo${i}`, bar: `bar${i}` }));
    flushGrid(grid);
    button = grid.querySelector('button');
    await nextFrame();
  });

  it('should not treat the content as a column', () => {
    expect(grid._columnTree.at(-1)).to.have.lengthOf(2);
  });

  it('should show the content at the end of the header', () => {
    const buttonRect = button.getBoundingClientRect();
    const tableRect = grid.$.table.getBoundingClientRect();
    expect(buttonRect.top).to.be.closeTo(grid.$.header.getBoundingClientRect().top, 1);
    // The end of the header is where the vertical scrollbar starts
    expect(buttonRect.right).to.be.closeTo(tableRect.left + grid.$.table.clientWidth, 1);
  });

  it('should show the content on top of the header cells', () => {
    const { left, top, width, height } = button.getBoundingClientRect();
    expect(document.elementFromPoint(left + width / 2, top + height / 2)).to.equal(button);
  });

  it('should keep the content in place when the grid is scrolled', async () => {
    const { top, right } = button.getBoundingClientRect();
    grid.$.table.scrollTop = 500;
    await nextFrame();
    expect(button.getBoundingClientRect().top).to.equal(top);
    expect(button.getBoundingClientRect().right).to.equal(right);
  });

  it('should show the content at the start of the header in RTL', async () => {
    grid.setAttribute('dir', 'rtl');
    await nextFrame();
    flushGrid(grid);
    const tableRect = grid.$.table.getBoundingClientRect();
    const scrollbarWidth = grid.$.table.offsetWidth - grid.$.table.clientWidth;
    expect(button.getBoundingClientRect().left).to.be.closeTo(tableRect.left + scrollbarWidth, 1);
  });

  describe('keyboard', () => {
    it('should focus the content before the header on Tab', async () => {
      wrapper.querySelector('#before').focus();
      await sendKeys({ press: 'Tab' });
      expect(document.activeElement).to.equal(button);

      await sendKeys({ press: 'Tab' });
      expect(grid.shadowRoot.activeElement).to.equal(grid._headerFocusable);
    });

    it('should focus the content after the header on Shift+Tab', async () => {
      grid._headerFocusable.focus();
      await sendKeys({ press: 'Shift+Tab' });
      expect(document.activeElement).to.equal(button);
    });

    it('should leave the grid from the content on Shift+Tab', async () => {
      button.focus();
      await sendKeys({ press: 'Shift+Tab' });
      expect(document.activeElement).to.equal(wrapper.querySelector('#before'));
    });

    it('should leave the grid from the footer on Tab', async () => {
      grid._itemsFocusable.focus();
      await sendKeys({ press: 'Tab' });
      expect(document.activeElement).to.equal(wrapper.querySelector('#after'));
    });

    ['Enter', 'Space'].forEach((key) => {
      it(`should click the content on ${key}`, async () => {
        const spy = sinon.spy();
        button.addEventListener('click', spy);
        button.focus();
        await sendKeys({ press: key });
        expect(spy).to.be.calledOnce;
      });
    });
  });
});
