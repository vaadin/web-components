import { expect } from '@vaadin/chai-plugins';
import { fixtureSync } from '@vaadin/testing-helpers';
import sinon from 'sinon';
import '@vaadin/grid-column-configurator/test/enable-feature-flag.js';
import '@vaadin/grid/all-imports.js';
import '@vaadin/grid-pro/src/vaadin-grid-pro.js';
import '@vaadin/grid-pro/src/vaadin-grid-pro-edit-column.js';
import '@vaadin/grid-column-configurator/src/vaadin-grid-column-configurator.js';
import { clearWarnings } from '@vaadin/component-base/src/warnings.js';
import type { Grid } from '@vaadin/grid/src/vaadin-grid.js';
import type { GridColumn } from '@vaadin/grid/src/vaadin-grid-column.js';
import { dragAndDropOver, getHeaderCellContent, getRowCells, getRows } from '@vaadin/grid/test/helpers.js';
import type { GridColumnConfigurator } from '@vaadin/grid-column-configurator/src/vaadin-grid-column-configurator.js';
import {
  getAllColumnsCheckbox,
  getCheckbox,
  getLabels,
  toggle,
  update,
} from '@vaadin/grid-column-configurator/test/helpers.js';

describe('grid column configurator with special columns', () => {
  let grid: Grid;
  let configurator: GridColumnConfigurator;

  async function setup(gridTag: string, columns: string) {
    const wrapper = fixtureSync(`
      <div>
        <${gridTag} id="grid">${columns}</${gridTag}>
        <vaadin-grid-column-configurator for="grid"></vaadin-grid-column-configurator>
      </div>
    `);
    grid = wrapper.querySelector<Grid>('#grid')!;
    configurator = wrapper.querySelector('vaadin-grid-column-configurator')!;
    grid.items = [{ name: 'Aria', email: 'aria@example.com', children: false }];
    await update(grid);
  }

  describe('grid pro', () => {
    beforeEach(async () => {
      await setup(
        'vaadin-grid-pro',
        `
          <vaadin-grid-pro-edit-column path="name"></vaadin-grid-pro-edit-column>
          <vaadin-grid-column path="email"></vaadin-grid-column>
        `,
      );
    });

    it('should list the edit columns', () => {
      expect(getLabels(configurator)).to.eql(['Name', 'Email']);
    });

    it('should hide an edit column when the user unchecks its checkbox', async () => {
      toggle(getCheckbox(configurator, 'Name'));
      await update(grid);
      expect(grid.querySelector<GridColumn>('[path="name"]')!.hidden).to.be.true;
    });

    it('should stop editing when the user hides the edited column', async () => {
      const [cell] = getRowCells(getRows(grid.shadowRoot!.querySelector('#items')!)[0]);
      cell.dispatchEvent(new CustomEvent('dblclick', { bubbles: true, composed: true }));
      toggle(getCheckbox(configurator, 'Name'));
      await update(grid);
      expect(grid.querySelector('vaadin-grid-pro-edit-text-field')).to.be.null;
    });
  });

  describe('tree column', () => {
    beforeEach(async () => {
      await setup(
        'vaadin-grid',
        `
          <vaadin-grid-tree-column path="name"></vaadin-grid-tree-column>
          <vaadin-grid-column path="email"></vaadin-grid-column>
        `,
      );
    });

    it('should list the tree column', () => {
      expect(getLabels(configurator)).to.eql(['Name', 'Email']);
    });

    it('should hide the tree column when the user unchecks its checkbox', async () => {
      toggle(getCheckbox(configurator, 'Name'));
      await update(grid);
      expect(grid.querySelector<GridColumn>('vaadin-grid-tree-column')!.hidden).to.be.true;
    });
  });

  describe('sort and filter columns', () => {
    beforeEach(async () => {
      await setup(
        'vaadin-grid',
        `
          <vaadin-grid-sort-column path="name"></vaadin-grid-sort-column>
          <vaadin-grid-filter-column path="email"></vaadin-grid-filter-column>
        `,
      );
    });

    it('should list the sort and filter columns', () => {
      expect(getLabels(configurator)).to.eql(['Name', 'Email']);
    });
  });

  describe('selection column', () => {
    beforeEach(async () => {
      clearWarnings();
      sinon.stub(console, 'warn');
      await setup(
        'vaadin-grid',
        `
          <vaadin-grid-selection-column></vaadin-grid-selection-column>
          <vaadin-grid-column path="email"></vaadin-grid-column>
        `,
      );
    });

    afterEach(() => {
      (console.warn as sinon.SinonStub).restore();
    });

    it('should not list the selection column', () => {
      expect(getLabels(configurator)).to.eql(['Email']);
    });

    it('should not warn about the selection column without a name', () => {
      expect(console.warn).to.be.not.called;
    });

    it('should not list the selection column with a label', async () => {
      grid.querySelector<GridColumn>('vaadin-grid-selection-column')!.label = 'Selection';
      await update(grid);
      expect(getLabels(configurator)).to.eql(['Email']);
    });

    it('should not hide the selection column when all columns are hidden', async () => {
      toggle(getAllColumnsCheckbox(configurator));
      await update(grid);
      expect(grid.querySelector<GridColumn>('vaadin-grid-selection-column')!.hidden).to.be.false;
    });
  });

  describe('column reordering', () => {
    beforeEach(async () => {
      await setup(
        'vaadin-grid',
        `
          <vaadin-grid-column path="name"></vaadin-grid-column>
          <vaadin-grid-column path="email"></vaadin-grid-column>
        `,
      );
      grid.columnReorderingAllowed = true;
      await update(grid);
    });

    it('should follow the order of the grid after the user drags a column', async () => {
      dragAndDropOver(getHeaderCellContent(grid, 0, 0), getHeaderCellContent(grid, 0, 1));
      await update(grid);
      expect(getLabels(configurator)).to.eql(['Email', 'Name']);
    });
  });

  describe('columns added later', () => {
    beforeEach(async () => {
      await setup('vaadin-grid', '');
    });

    it('should list the columns added to an empty grid', async () => {
      grid.innerHTML = `
        <vaadin-grid-column path="name"></vaadin-grid-column>
        <vaadin-grid-column path="email"></vaadin-grid-column>
      `;
      await update(grid);
      expect(getLabels(configurator)).to.eql(['Name', 'Email']);
    });

    it('should list a column added to a group', async () => {
      grid.innerHTML = `
        <vaadin-grid-column-group header="Contact">
          <vaadin-grid-column path="email"></vaadin-grid-column>
        </vaadin-grid-column-group>
      `;
      await update(grid);
      const column = document.createElement('vaadin-grid-column');
      column.path = 'phone';
      grid.querySelector('vaadin-grid-column-group')!.appendChild(column);
      await update(grid);
      expect(getLabels(configurator)).to.eql(['Contact', 'Email', 'Phone']);
    });
  });
});
