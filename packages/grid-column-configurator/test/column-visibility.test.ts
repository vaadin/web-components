import { expect } from '@vaadin/chai-plugins';
import { fixtureSync } from '@vaadin/testing-helpers';
import sinon from 'sinon';
import './enable-feature-flag.js';
import '@vaadin/grid/all-imports.js';
import '../vaadin-grid-column-configurator.js';
import type { Grid, GridColumnVisibilityChangeEvent } from '@vaadin/grid/vaadin-grid.js';
import type { GridColumn } from '@vaadin/grid/vaadin-grid-column.js';
import type { GridColumnConfigurator } from '../vaadin-grid-column-configurator.js';
import { getAllColumnsCheckbox, getCheckbox, toggle, update } from './helpers.js';

type TestGrid = Grid & {
  _setColumnsHidden(columns: GridColumn[], hidden: boolean): void;
};

describe('column visibility', () => {
  let grid: TestGrid;
  let configurator: GridColumnConfigurator;
  let firstName: GridColumn;
  let lastName: GridColumn;
  let email: GridColumn;
  let spy: sinon.SinonSpy;

  function getEventColumns(call: sinon.SinonSpyCall): GridColumn[] {
    return (call.args[0] as GridColumnVisibilityChangeEvent<unknown>).detail.columns;
  }

  beforeEach(async () => {
    const wrapper = fixtureSync(`
      <div>
        <vaadin-grid id="grid">
          <vaadin-grid-column-group header="Name">
            <vaadin-grid-column path="firstName"></vaadin-grid-column>
            <vaadin-grid-column path="lastName" hidden></vaadin-grid-column>
          </vaadin-grid-column-group>
          <vaadin-grid-column path="email"></vaadin-grid-column>
        </vaadin-grid>
        <vaadin-grid-column-configurator for="grid"></vaadin-grid-column-configurator>
      </div>
    `);
    grid = wrapper.querySelector('vaadin-grid') as TestGrid;
    configurator = wrapper.querySelector('vaadin-grid-column-configurator')!;
    [firstName, lastName, email] = grid.querySelectorAll('vaadin-grid-column');
    spy = sinon.spy();
    grid.addEventListener('column-visibility-change', spy);
    await update(grid);
  });

  describe('checkbox state', () => {
    it('should check the checkbox of a visible column', () => {
      expect(getCheckbox(configurator, 'First name').checked).to.be.true;
    });

    it('should uncheck the checkbox of a hidden column', () => {
      expect(getCheckbox(configurator, 'Last name').checked).to.be.false;
    });

    it('should set the group checkbox indeterminate when some of its columns are hidden', () => {
      expect(getCheckbox(configurator, 'Name').indeterminate).to.be.true;
    });

    it('should check the group checkbox when all of its columns are visible', async () => {
      lastName.hidden = false;
      await update(grid);
      expect(getCheckbox(configurator, 'Name').checked).to.be.true;
      expect(getCheckbox(configurator, 'Name').indeterminate).to.be.false;
    });

    it('should uncheck the group checkbox when all of its columns are hidden', async () => {
      firstName.hidden = true;
      await update(grid);
      expect(getCheckbox(configurator, 'Name').checked).to.be.false;
      expect(getCheckbox(configurator, 'Name').indeterminate).to.be.false;
    });

    it('should set the all columns checkbox indeterminate when some columns are hidden', () => {
      expect(getAllColumnsCheckbox(configurator).indeterminate).to.be.true;
    });
  });

  describe('column', () => {
    it('should hide the column when the user unchecks its checkbox', async () => {
      toggle(getCheckbox(configurator, 'Email'));
      await update(grid);
      expect(email.hidden).to.be.true;
      expect(getCheckbox(configurator, 'Email').checked).to.be.false;
    });

    it('should show the column when the user checks its checkbox', async () => {
      toggle(getCheckbox(configurator, 'Last name'));
      await update(grid);
      expect(lastName.hidden).to.be.false;
    });

    it('should fire column-visibility-change on the grid with the changed column', () => {
      toggle(getCheckbox(configurator, 'Last name'));
      expect(spy).to.be.calledOnce;
      expect(getEventColumns(spy.firstCall)).to.eql([lastName]);
    });

    it('should not fire column-visibility-change when the column is hidden from code', async () => {
      email.hidden = true;
      await update(grid);
      expect(spy).to.be.not.called;
    });
  });

  describe('group', () => {
    it('should show the hidden columns of the group when the user checks the group checkbox', async () => {
      toggle(getCheckbox(configurator, 'Name'));
      await update(grid);
      expect(lastName.hidden).to.be.false;
      expect(firstName.hidden).to.be.false;
    });

    it('should fire one column-visibility-change with the changed columns', () => {
      toggle(getCheckbox(configurator, 'Name'));
      expect(spy).to.be.calledOnce;
      expect(getEventColumns(spy.firstCall)).to.eql([lastName]);
    });

    it('should hide all columns of the group when the user unchecks the group checkbox', async () => {
      lastName.hidden = false;
      await update(grid);
      toggle(getCheckbox(configurator, 'Name'));
      await update(grid);
      expect(firstName.hidden).to.be.true;
      expect(lastName.hidden).to.be.true;
      expect(getEventColumns(spy.firstCall)).to.eql([firstName, lastName]);
    });

    it('should change the columns of the group with one call to the grid', () => {
      const setColumnsHidden = sinon.spy(grid, '_setColumnsHidden');
      toggle(getCheckbox(configurator, 'Name'));
      expect(setColumnsHidden).to.be.calledOnce;
      expect(setColumnsHidden.firstCall.args).to.eql([[lastName], false]);
    });
  });

  describe('all columns', () => {
    it('should show all columns when the user checks the all columns checkbox', async () => {
      toggle(getAllColumnsCheckbox(configurator));
      await update(grid);
      expect([firstName, lastName, email].every((column) => !column.hidden)).to.be.true;
      expect(getEventColumns(spy.firstCall)).to.eql([lastName]);
    });

    it('should hide all columns when the user unchecks the all columns checkbox', async () => {
      lastName.hidden = false;
      await update(grid);
      toggle(getAllColumnsCheckbox(configurator));
      await update(grid);
      expect([firstName, lastName, email].every((column) => column.hidden)).to.be.true;
      expect(spy).to.be.calledOnce;
      expect(getEventColumns(spy.firstCall)).to.eql([firstName, lastName, email]);
    });

    it('should change all columns with one call to the grid', async () => {
      lastName.hidden = false;
      await update(grid);
      const setColumnsHidden = sinon.spy(grid, '_setColumnsHidden');
      toggle(getAllColumnsCheckbox(configurator));
      expect(setColumnsHidden).to.be.calledOnce;
      expect(setColumnsHidden.firstCall.args).to.eql([[firstName, lastName, email], true]);
    });
  });

  describe('hiding disabled', () => {
    beforeEach(async () => {
      email.hidingDisabled = true;
      await update(grid);
    });

    it('should disable the checkbox of the column', () => {
      expect(getCheckbox(configurator, 'Email').disabled).to.be.true;
    });

    it('should keep the checkbox checked for a visible column', () => {
      expect(getCheckbox(configurator, 'Email').checked).to.be.true;
    });

    it('should enable the checkbox when hiding is enabled again', async () => {
      email.hidingDisabled = false;
      await update(grid);
      expect(getCheckbox(configurator, 'Email').disabled).to.be.false;
    });

    it('should not hide the column when the user unchecks the all columns checkbox', async () => {
      lastName.hidden = false;
      await update(grid);
      toggle(getAllColumnsCheckbox(configurator));
      await update(grid);
      expect(email.hidden).to.be.false;
      expect(getEventColumns(spy.firstCall)).to.eql([firstName, lastName]);
    });

    it('should not show a hidden column when the user checks the all columns checkbox', async () => {
      email.hidden = true;
      await update(grid);
      toggle(getAllColumnsCheckbox(configurator));
      await update(grid);
      expect(email.hidden).to.be.true;
    });

    it('should not count the column in the state of the all columns checkbox', async () => {
      firstName.hidden = true;
      await update(grid);
      expect(getAllColumnsCheckbox(configurator).checked).to.be.false;
      expect(getAllColumnsCheckbox(configurator).indeterminate).to.be.false;
    });

    it('should not count the column in the state of the group checkbox', async () => {
      grid.querySelector('vaadin-grid-column-group')!.appendChild(email);
      firstName.hidden = true;
      await update(grid);
      expect(getCheckbox(configurator, 'Name').checked).to.be.false;
      expect(getCheckbox(configurator, 'Name').indeterminate).to.be.false;
    });

    it('should disable the group checkbox when none of its columns can be hidden', async () => {
      firstName.hidingDisabled = true;
      lastName.hidingDisabled = true;
      await update(grid);
      expect(getCheckbox(configurator, 'Name').disabled).to.be.true;
    });

    it('should disable the all columns checkbox when no column can be hidden', async () => {
      firstName.hidingDisabled = true;
      lastName.hidingDisabled = true;
      await update(grid);
      expect(getAllColumnsCheckbox(configurator).disabled).to.be.true;
    });

    it('should show the state of the columns on a disabled group checkbox', async () => {
      firstName.hidingDisabled = true;
      lastName.hidingDisabled = true;
      await update(grid);
      expect(getCheckbox(configurator, 'Name').indeterminate).to.be.true;
    });
  });
});
