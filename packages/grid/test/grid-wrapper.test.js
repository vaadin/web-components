import { expect } from '@vaadin/chai-plugins';
import { fixtureSync, nextFrame } from '@vaadin/testing-helpers';
import './grid-test-styles.js';
import '../all-imports.js';
import { flushGrid, getBodyCellContent, getHeaderCell } from './helpers.js';

class GridWrapper extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' }).innerHTML = `
      <vaadin-grid id="grid">
        <vaadin-grid-column-group>
          <slot name="group"></slot>
        </vaadin-grid-column-group>
        <slot></slot>
      </vaadin-grid>
    `;
  }
}

customElements.define('grid-wrapper', GridWrapper);

async function initGrid(wrapper) {
  const grid = wrapper.shadowRoot.querySelector('vaadin-grid');
  grid.items = Array.from({ length: 10 }).map((_, i) => ({ name: `Person ${i}` }));
  flushGrid(grid);
  await nextFrame();
  return grid;
}

describe('columns slotted in custom element', () => {
  it('should render column correctly with auto-width defined', async () => {
    const wrapper = fixtureSync(
      '<grid-wrapper><vaadin-grid-column path="name" auto-width></vaadin-grid-column></grid-wrapper>',
    );
    const grid = await initGrid(wrapper);

    expect(getBodyCellContent(grid, 0, 0).textContent).to.equal('Person 0');
  });

  it('should render column correctly with auto-width inside a column-group', async () => {
    const wrapper = fixtureSync(
      '<grid-wrapper><vaadin-grid-column slot="group" path="name" auto-width></vaadin-grid-column></grid-wrapper>',
    );
    const grid = await initGrid(wrapper);

    expect(getBodyCellContent(grid, 0, 0).textContent).to.equal('Person 0');
  });

  it('should render column correctly when text-align is defined', async () => {
    const wrapper = fixtureSync(
      '<grid-wrapper-delayed><vaadin-grid-column path="name" text-align="end"></vaadin-grid-column></grid-wrapper-delayed>',
    );
    // Delaying the definition of the custom-element so internal <vaadin-grid> is not yet defined
    customElements.define('grid-wrapper-delayed', class extends GridWrapper {});

    const grid = await initGrid(wrapper);

    expect(getBodyCellContent(grid, 0, 0).textContent).to.equal('Person 0');
  });

  it('should update column-group colspan when a slotted column is hidden', async () => {
    const wrapper = fixtureSync(`
      <grid-wrapper>
        <vaadin-grid-column slot="group" path="name"></vaadin-grid-column>
        <vaadin-grid-column slot="group" path="name"></vaadin-grid-column>
      </grid-wrapper>
    `);
    const grid = await initGrid(wrapper);
    expect(getHeaderCell(grid, 0, 0).getAttribute('colspan')).to.equal('2');

    wrapper.firstElementChild.hidden = true;
    flushGrid(grid);
    expect(getHeaderCell(grid, 0, 0).getAttribute('colspan')).to.equal('1');
  });

  it('should update column-group width when a slotted column width changes', async () => {
    const wrapper = fixtureSync(`
      <grid-wrapper>
        <vaadin-grid-column slot="group" path="name"></vaadin-grid-column>
        <vaadin-grid-column slot="group" path="name"></vaadin-grid-column>
      </grid-wrapper>
    `);
    const grid = await initGrid(wrapper);
    const group = grid.querySelector('vaadin-grid-column-group');
    expect(group.width).to.equal('calc(100px + 100px)');

    wrapper.firstElementChild.width = '200px';
    expect(group.width).to.equal('calc(200px + 100px)');
  });

  it('should update column-group flexGrow when a slotted column flexGrow changes', async () => {
    const wrapper = fixtureSync(`
      <grid-wrapper>
        <vaadin-grid-column slot="group" path="name"></vaadin-grid-column>
        <vaadin-grid-column slot="group" path="name"></vaadin-grid-column>
      </grid-wrapper>
    `);
    const grid = await initGrid(wrapper);
    const group = grid.querySelector('vaadin-grid-column-group');
    expect(group.flexGrow).to.equal(2);

    wrapper.firstElementChild.flexGrow = 3;
    expect(group.flexGrow).to.equal(4);
  });

  it('should freeze column-group when a slotted column is frozen', async () => {
    const wrapper = fixtureSync(`
      <grid-wrapper>
        <vaadin-grid-column slot="group" path="name"></vaadin-grid-column>
      </grid-wrapper>
    `);
    const grid = await initGrid(wrapper);

    wrapper.firstElementChild.frozen = true;
    flushGrid(grid);
    expect(getHeaderCell(grid, 0, 0).hasAttribute('frozen')).to.be.true;
    expect(getHeaderCell(grid, 0, 0).hasAttribute('last-frozen')).to.be.true;
  });

  it('should freeze column-group to end when a slotted column is frozen to end', async () => {
    const wrapper = fixtureSync(`
      <grid-wrapper>
        <vaadin-grid-column slot="group" path="name"></vaadin-grid-column>
      </grid-wrapper>
    `);
    const grid = await initGrid(wrapper);

    wrapper.firstElementChild.frozenToEnd = true;
    flushGrid(grid);
    expect(getHeaderCell(grid, 0, 0).hasAttribute('frozen-to-end')).to.be.true;
    expect(getHeaderCell(grid, 0, 0).hasAttribute('first-frozen-to-end')).to.be.true;
  });

  it('should freeze empty column-group when a slotted column is added and frozen', async () => {
    const wrapper = fixtureSync('<grid-wrapper></grid-wrapper>');
    const grid = await initGrid(wrapper);

    const column = document.createElement('vaadin-grid-column');
    column.slot = 'group';
    wrapper.appendChild(column);
    column.frozen = true;
    await nextFrame();

    expect(getHeaderCell(grid, 0, 0).hasAttribute('frozen')).to.be.true;
  });

  it('should freeze empty column-group to end when a slotted column is added and frozen to end', async () => {
    const wrapper = fixtureSync('<grid-wrapper></grid-wrapper>');
    const grid = await initGrid(wrapper);

    const column = document.createElement('vaadin-grid-column');
    column.slot = 'group';
    wrapper.appendChild(column);
    column.frozenToEnd = true;
    await nextFrame();

    expect(getHeaderCell(grid, 0, 0).hasAttribute('frozen-to-end')).to.be.true;
  });
});
