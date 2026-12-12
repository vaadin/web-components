import { expect } from '@vaadin/chai-plugins';
import { fixtureSync, nextFrame } from '@vaadin/testing-helpers';
import sinon from 'sinon';
import '../all-imports.js';
import type { Grid, GridColumnVisibilityChangeEvent } from '../vaadin-grid.js';
import type { GridColumn } from '../vaadin-grid-column.js';
import type { GridColumnGroup } from '../vaadin-grid-column-group.js';
import { flushGrid } from './helpers.js';

type TestGrid = Grid & {
  _setColumnsHidden(columns: GridColumn[], hidden: boolean): void;
};

describe('column hiding', () => {
  let grid: TestGrid;
  let columns: GridColumn[];

  beforeEach(async () => {
    grid = fixtureSync(`
      <vaadin-grid>
        <vaadin-grid-column path="first"></vaadin-grid-column>
        <vaadin-grid-column-group header="Address">
          <vaadin-grid-column path="street"></vaadin-grid-column>
          <vaadin-grid-column path="city"></vaadin-grid-column>
        </vaadin-grid-column-group>
        <vaadin-grid-column path="last"></vaadin-grid-column>
      </vaadin-grid>
    `);
    columns = [...grid.querySelectorAll('vaadin-grid-column')];
    flushGrid(grid);
    await nextFrame();
  });

  describe('hidingDisabled', () => {
    it('should be false by default', () => {
      expect(columns[0].hidingDisabled).to.be.false;
    });

    it('should set hidingDisabled from the hiding-disabled attribute', () => {
      columns[0].setAttribute('hiding-disabled', '');
      expect(columns[0].hidingDisabled).to.be.true;
    });

    it('should not prevent hiding the column with the hidden property', () => {
      columns[0].hidingDisabled = true;
      columns[0].hidden = true;
      expect(columns[0].hidden).to.be.true;
    });
  });

  describe('setting columns hidden on behalf of the user', () => {
    let spy: sinon.SinonSpy;

    beforeEach(() => {
      spy = sinon.spy();
      grid.addEventListener('column-visibility-change', spy);
    });

    function getEventColumns(): GridColumn[] {
      return (spy.firstCall.args[0] as GridColumnVisibilityChangeEvent<unknown>).detail.columns;
    }

    it('should hide the columns', () => {
      grid._setColumnsHidden([columns[0], columns[3]], true);
      expect(columns[0].hidden).to.be.true;
      expect(columns[3].hidden).to.be.true;
    });

    it('should show the columns', () => {
      columns[0].hidden = true;
      columns[3].hidden = true;
      grid._setColumnsHidden([columns[0], columns[3]], false);
      expect(columns[0].hidden).to.be.false;
      expect(columns[3].hidden).to.be.false;
    });

    it('should fire one column-visibility-change event with the changed columns', () => {
      grid._setColumnsHidden([columns[0], columns[3]], true);
      expect(spy).to.be.calledOnce;
      expect(getEventColumns()).to.eql([columns[0], columns[3]]);
    });

    it('should not bubble the column-visibility-change event', () => {
      grid._setColumnsHidden([columns[0]], true);
      expect(spy.firstCall.args[0].bubbles).to.be.false;
    });

    it('should not change columns with hidingDisabled', () => {
      columns[0].hidingDisabled = true;
      grid._setColumnsHidden([columns[0], columns[3]], true);
      expect(columns[0].hidden).to.be.false;
      expect(getEventColumns()).to.eql([columns[3]]);
    });

    it('should not show a hidden column with hidingDisabled', () => {
      columns[0].hidden = true;
      columns[0].hidingDisabled = true;
      grid._setColumnsHidden([columns[0]], false);
      expect(columns[0].hidden).to.be.true;
    });

    it('should leave out columns that are already in the requested state', () => {
      columns[0].hidden = true;
      grid._setColumnsHidden([columns[0], columns[3]], true);
      expect(getEventColumns()).to.eql([columns[3]]);
    });

    it('should not fire column-visibility-change event when no column changes', () => {
      columns[0].hidden = true;
      columns[3].hidingDisabled = true;
      grid._setColumnsHidden([columns[0], columns[3]], true);
      expect(spy).to.be.not.called;
    });

    it('should not fire column-visibility-change event when the hidden property is set', () => {
      columns[0].hidden = true;
      expect(spy).to.be.not.called;
    });

    it('should hide the column group when all of its columns are hidden', () => {
      const group = grid.querySelector<GridColumnGroup>('vaadin-grid-column-group')!;
      grid._setColumnsHidden([columns[1], columns[2]], true);
      expect(group.hidden).to.be.true;
      expect(getEventColumns()).to.eql([columns[1], columns[2]]);
    });

    it('should update the visible columns of the grid', () => {
      grid._setColumnsHidden([columns[1]], true);
      flushGrid(grid);
      const headerRow = grid.shadowRoot!.querySelector('#header tr:last-child')!;
      expect(headerRow.querySelectorAll('[part~="cell"]')).to.have.lengthOf(3);
    });
  });
});
