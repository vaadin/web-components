import { expect } from '@vaadin/chai-plugins';
import { fixtureSync, nextFrame } from '@vaadin/testing-helpers';
import '../all-imports.js';
import type { Grid } from '../vaadin-grid.js';
import type { GridColumn } from '../vaadin-grid-column.js';
import type { GridColumnGroup } from '../vaadin-grid-column-group.js';
import { flushGrid, getHeaderCellContent } from './helpers.js';

describe('column label', () => {
  let grid: Grid;
  let group: GridColumnGroup;
  let column: GridColumn;

  beforeEach(async () => {
    grid = fixtureSync(`
      <vaadin-grid>
        <vaadin-grid-column-group header="Address">
          <vaadin-grid-column path="street" header="Street"></vaadin-grid-column>
          <vaadin-grid-column path="city"></vaadin-grid-column>
        </vaadin-grid-column-group>
      </vaadin-grid>
    `);
    group = grid.querySelector('vaadin-grid-column-group')!;
    column = grid.querySelector('vaadin-grid-column')!;
    flushGrid(grid);
    await nextFrame();
  });

  it('should not have a label by default', () => {
    expect(column.label).to.be.undefined;
    expect(group.label).to.be.undefined;
  });

  it('should set column label from the label attribute', () => {
    column.setAttribute('label', 'Street name');
    expect(column.label).to.equal('Street name');
  });

  it('should set column group label from the label attribute', () => {
    group.setAttribute('label', 'Postal address');
    expect(group.label).to.equal('Postal address');
  });

  it('should not render the column label in the header cell', () => {
    column.label = 'Street name';
    flushGrid(grid);
    expect(getHeaderCellContent(grid, 1, 0).textContent).to.equal('Street');
  });

  it('should not render the column group label in the header cell', () => {
    group.label = 'Postal address';
    flushGrid(grid);
    expect(getHeaderCellContent(grid, 0, 0).textContent).to.equal('Address');
  });

  [
    'vaadin-grid-filter-column',
    'vaadin-grid-selection-column',
    'vaadin-grid-sort-column',
    'vaadin-grid-tree-column',
  ].forEach((tagName) => {
    it(`should set label from the label attribute on ${tagName}`, () => {
      const specialColumn = document.createElement(tagName) as GridColumn;
      specialColumn.setAttribute('label', 'Name');
      expect(specialColumn.label).to.equal('Name');
    });
  });
});
