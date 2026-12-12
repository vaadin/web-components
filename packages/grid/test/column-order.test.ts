import { expect } from '@vaadin/chai-plugins';
import { fixtureSync, nextFrame } from '@vaadin/testing-helpers';
import sinon from 'sinon';
import '../all-imports.js';
import type { Grid, GridColumnReorderEvent } from '../vaadin-grid.js';
import type { GridColumn } from '../vaadin-grid-column.js';
import type { GridColumnGroup } from '../vaadin-grid-column-group.js';
import { dragAndDropOver, flushGrid, getHeaderCellContent } from './helpers.js';

describe('column order', () => {
  let grid: Grid;
  let columns: GridColumn[];

  function getIndexes(cols: Array<GridColumn | GridColumnGroup>): Array<string | null> {
    return cols.map((column) => column.getAttribute('index'));
  }

  beforeEach(async () => {
    grid = fixtureSync(`
      <vaadin-grid style="width: 400px" column-reordering-allowed>
        <vaadin-grid-column index="1" header="1"></vaadin-grid-column>
        <vaadin-grid-column-group index="group" header="Group">
          <vaadin-grid-column index="2" header="2"></vaadin-grid-column>
          <vaadin-grid-column index="3" header="3"></vaadin-grid-column>
        </vaadin-grid-column-group>
        <vaadin-grid-column index="4" header="4"></vaadin-grid-column>
      </vaadin-grid>
    `);
    columns = [...grid.querySelectorAll('vaadin-grid-column')];
    flushGrid(grid);
    await nextFrame();
  });

  describe('column-reorder event', () => {
    let spy: sinon.SinonSpy;

    beforeEach(() => {
      spy = sinon.spy();
      grid.addEventListener('column-reorder', spy);
    });

    function getEventDetail(): GridColumnReorderEvent<unknown>['detail'] {
      return (spy.firstCall.args[0] as GridColumnReorderEvent<unknown>).detail;
    }

    it('should have all leaf columns in the new order in allColumns', () => {
      dragAndDropOver(getHeaderCellContent(grid, 0, 0), getHeaderCellContent(grid, 0, 2));
      expect(getIndexes(getEventDetail().allColumns)).to.eql(['2', '3', '4', '1']);
    });

    it('should have hidden columns in allColumns but not in columns', () => {
      columns[1].hidden = true;
      flushGrid(grid);
      dragAndDropOver(getHeaderCellContent(grid, 0, 0), getHeaderCellContent(grid, 0, 2));
      const { columns: visibleColumns, allColumns } = getEventDetail();
      expect(getIndexes(visibleColumns)).to.eql(['3', '4', '1']);
      expect(getIndexes(allColumns)).to.eql(['2', '3', '4', '1']);
    });
  });
});
