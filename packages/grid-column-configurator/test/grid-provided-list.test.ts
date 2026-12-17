import { expect } from '@vaadin/chai-plugins';
import { fixtureSync } from '@vaadin/testing-helpers';
import sinon from 'sinon';
import './enable-feature-flag.js';
import '@vaadin/grid/all-imports.js';
import '../vaadin-grid-column-configurator.js';
import { clearWarnings } from '@vaadin/component-base/src/warnings.js';
import type { Grid } from '@vaadin/grid/vaadin-grid.js';
import type { GridColumn } from '@vaadin/grid/vaadin-grid-column.js';
import type { GridColumnConfigurator } from '../vaadin-grid-column-configurator.js';
import { getAllColumnsCheckbox, getCheckbox, getLabels, getLabelTree, toggle, update } from './helpers.js';

interface ServerItem {
  key: string;
  name?: string;
  hidden?: boolean;
  hidingDisabled?: boolean;
  children?: ServerItem[];
}

type TestGrid = Grid & {
  _columnConfiguratorItems?: { revision: number; lastChangeId: number; items: ServerItem[] };
  _setColumnsHidden(columns: GridColumn[], hidden: boolean): void;
  requestUpdate(): void;
};

type VisibilityChangeEvent = CustomEvent<{ id: number; changes: Array<{ key: string; hidden: boolean }> }>;

function createItems(): ServerItem[] {
  return [
    {
      key: 'group-0-1',
      name: 'Name',
      children: [
        { key: '1', name: 'First name', hidden: false, hidingDisabled: false },
        { key: '2', name: 'Last name', hidden: true, hidingDisabled: false },
      ],
    },
    { key: '3', name: 'Email', hidden: false, hidingDisabled: false },
    { key: '4', name: 'Id', hidden: false, hidingDisabled: true },
  ];
}

describe('list provided by the grid', () => {
  let grid: TestGrid;
  let configurator: GridColumnConfigurator;
  let revision: number;
  let spy: sinon.SinonSpy;

  function getChanges(call: sinon.SinonSpyCall) {
    return (call.args[0] as VisibilityChangeEvent).detail.changes;
  }

  function getChangeId(call: sinon.SinonSpyCall) {
    return (call.args[0] as VisibilityChangeEvent).detail.id;
  }

  /** The id of the last event fired, as the server would have handled it */
  function getLastChangeId() {
    return spy.lastCall ? getChangeId(spy.lastCall) : 0;
  }

  async function setServerItems(items: ServerItem[], lastChangeId = getLastChangeId()) {
    revision += 1;
    grid._columnConfiguratorItems = { revision, lastChangeId, items };
    await update(grid);
  }

  beforeEach(async () => {
    const wrapper = fixtureSync(`
      <div>
        <vaadin-grid id="grid">
          <vaadin-grid-column path="firstName"></vaadin-grid-column>
          <vaadin-grid-column path="lastName"></vaadin-grid-column>
          <vaadin-grid-column path="email"></vaadin-grid-column>
          <vaadin-grid-column path="id"></vaadin-grid-column>
        </vaadin-grid>
        <vaadin-grid-column-configurator for="grid"></vaadin-grid-column-configurator>
      </div>
    `);
    grid = wrapper.querySelector('vaadin-grid') as TestGrid;
    configurator = wrapper.querySelector('vaadin-grid-column-configurator')!;
    revision = 0;
    spy = sinon.spy();
    (grid as HTMLElement).addEventListener('column-configurator-visibility-change', spy);
    await update(grid);
    await setServerItems(createItems());
  });

  describe('listing', () => {
    it('should list the provided items instead of the columns', () => {
      expect(getLabelTree(configurator)).to.eql(['Name', ['First name', 'Last name'], 'Email', 'Id']);
    });

    it('should show the provided state of the items', () => {
      expect(getCheckbox(configurator, 'First name').checked).to.be.true;
      expect(getCheckbox(configurator, 'Last name').checked).to.be.false;
      expect(getCheckbox(configurator, 'Name').indeterminate).to.be.true;
      expect(getCheckbox(configurator, 'Id').disabled).to.be.true;
    });

    it('should update the list when the grid gets a new list', async () => {
      const items = createItems();
      items[1].name = 'E-mail';
      items.pop();
      await setServerItems(items);
      expect(getLabelTree(configurator)).to.eql(['Name', ['First name', 'Last name'], 'E-mail']);
    });

    it('should update the state when the grid gets a new list', async () => {
      const items = createItems();
      items[1].hidden = true;
      await setServerItems(items);
      expect(getCheckbox(configurator, 'Email').checked).to.be.false;
    });

    it('should not update the list when a column of the grid changes', async () => {
      grid.querySelector<GridColumn>('[path="email"]')!.hidden = true;
      grid.querySelector<GridColumn>('[path="id"]')!.remove();
      await update(grid);
      expect(getLabelTree(configurator)).to.eql(['Name', ['First name', 'Last name'], 'Email', 'Id']);
      expect(getCheckbox(configurator, 'Email').checked).to.be.true;
    });

    it('should list the columns again when the grid list is cleared', async () => {
      grid._columnConfiguratorItems = undefined;
      await update(grid);
      expect(getLabels(configurator)).to.eql(['First name', 'Last name', 'Email', 'Id']);
    });

    it('should list the items of a grid that gets the list before the configurator targets it', async () => {
      const otherGrid = fixtureSync('<vaadin-grid></vaadin-grid>') as TestGrid;
      otherGrid._columnConfiguratorItems = { revision: 1, lastChangeId: 0, items: createItems() };
      configurator.target = otherGrid;
      await update(otherGrid);
      expect(getLabelTree(configurator)).to.eql(['Name', ['First name', 'Last name'], 'Email', 'Id']);
    });
  });

  describe('item without a name', () => {
    beforeEach(async () => {
      sinon.stub(console, 'warn');
      const items = createItems();
      delete items[1].name;
      await setServerItems(items);
    });

    afterEach(() => {
      (console.warn as sinon.SinonStub).restore();
      clearWarnings();
    });

    it('should search the list', async () => {
      configurator.searchFieldVisible = true;
      await update(grid);
      const searchField = configurator.querySelector<HTMLInputElement>('[slot="search-field"]')!;
      searchField.value = 'name';
      await update(grid);
      expect(getLabelTree(configurator)).to.eql(['Name', ['First name', 'Last name']]);
    });

    it('should sort the list', async () => {
      configurator.listOrder = 'alphabetic';
      await update(grid);
      expect(getLabelTree(configurator)).to.eql(['', 'Id', 'Name', ['First name', 'Last name']]);
    });
  });

  describe('visibility change', () => {
    it('should fire one event on the grid with the change of a column', () => {
      toggle(getCheckbox(configurator, 'Email'));
      expect(spy).to.be.calledOnce;
      expect(getChanges(spy.firstCall)).to.eql([{ key: '3', hidden: true }]);
    });

    it('should fire the events with increasing ids', () => {
      toggle(getCheckbox(configurator, 'Email'));
      toggle(getCheckbox(configurator, 'First name'));
      expect(getChangeId(spy.secondCall)).to.be.above(getChangeId(spy.firstCall));
    });

    it('should not bubble the event', () => {
      toggle(getCheckbox(configurator, 'Email'));
      expect((spy.firstCall.args[0] as Event).bubbles).to.be.false;
    });

    it('should fire one event with the changed columns of a group', () => {
      toggle(getCheckbox(configurator, 'Name'));
      expect(spy).to.be.calledOnce;
      expect(getChanges(spy.firstCall)).to.eql([{ key: '2', hidden: false }]);
    });

    it('should fire one event with the changed columns for the all columns checkbox', () => {
      toggle(getAllColumnsCheckbox(configurator));
      expect(spy).to.be.calledOnce;
      expect(getChanges(spy.firstCall)).to.eql([{ key: '2', hidden: false }]);
    });

    it('should leave out columns that the user cannot hide', async () => {
      const items = createItems();
      items[0].children![1].hidden = false;
      await setServerItems(items);
      toggle(getAllColumnsCheckbox(configurator));
      expect(spy).to.be.calledOnce;
      expect(getChanges(spy.firstCall)).to.eql([
        { key: '1', hidden: true },
        { key: '2', hidden: true },
        { key: '3', hidden: true },
      ]);
    });

    it('should not change the columns of the grid', () => {
      const setColumnsHidden = sinon.spy(grid, '_setColumnsHidden');
      const visibilitySpy = sinon.spy();
      grid.addEventListener('column-visibility-change', visibilitySpy);
      toggle(getCheckbox(configurator, 'Email'));
      expect(setColumnsHidden).to.be.not.called;
      expect(visibilitySpy).to.be.not.called;
      expect(grid.querySelector<GridColumn>('[path="email"]')!.hidden).to.be.not.ok;
    });

    it('should not change the list of the grid', () => {
      const list = grid._columnConfiguratorItems;
      toggle(getCheckbox(configurator, 'Email'));
      expect(grid._columnConfiguratorItems).to.equal(list);
      expect(list!.items[1].hidden).to.be.false;
    });

    it('should show the change at once', async () => {
      toggle(getCheckbox(configurator, 'Email'));
      await update(grid);
      expect(getCheckbox(configurator, 'Email').checked).to.be.false;
      expect(getAllColumnsCheckbox(configurator).indeterminate).to.be.true;
    });

    it('should show the change of a group at once', async () => {
      toggle(getCheckbox(configurator, 'Name'));
      await update(grid);
      expect(getCheckbox(configurator, 'Last name').checked).to.be.true;
      expect(getCheckbox(configurator, 'Name').checked).to.be.true;
    });

    it('should report the next change based on the shown state', async () => {
      toggle(getCheckbox(configurator, 'Email'));
      await update(grid);
      toggle(getCheckbox(configurator, 'Email'));
      expect(spy).to.be.calledTwice;
      expect(getChanges(spy.secondCall)).to.eql([{ key: '3', hidden: false }]);
    });

    it('should restore the provided state when the grid gets a new revision of the same list', async () => {
      toggle(getCheckbox(configurator, 'Email'));
      await update(grid);
      await setServerItems(createItems());
      expect(getCheckbox(configurator, 'Email').checked).to.be.true;
    });

    it('should update the list when the grid gets a new revision of the same list object', async () => {
      toggle(getCheckbox(configurator, 'Email'));
      await update(grid);
      const list = grid._columnConfiguratorItems!;
      list.revision += 1;
      list.lastChangeId = getLastChangeId();
      list.items = createItems();
      grid.requestUpdate();
      await update(grid);
      expect(getCheckbox(configurator, 'Email').checked).to.be.true;
    });

    it('should keep showing a change that a new list does not include yet', async () => {
      toggle(getCheckbox(configurator, 'Email'));
      await update(grid);
      await setServerItems(createItems(), 0);
      expect(getCheckbox(configurator, 'Email').checked).to.be.false;
    });

    it('should keep showing a later change when the grid gets the list for an earlier one', async () => {
      toggle(getCheckbox(configurator, 'Email'));
      const emailChangeId = getChangeId(spy.lastCall);
      toggle(getCheckbox(configurator, 'First name'));
      await update(grid);
      const items = createItems();
      items[1].hidden = true;
      await setServerItems(items, emailChangeId);
      expect(getCheckbox(configurator, 'Email').checked).to.be.false;
      expect(getCheckbox(configurator, 'First name').checked).to.be.false;
    });

    it('should report the next change of a column based on its later change', async () => {
      toggle(getCheckbox(configurator, 'Email'));
      const emailChangeId = getChangeId(spy.lastCall);
      toggle(getCheckbox(configurator, 'First name'));
      await update(grid);
      const items = createItems();
      items[1].hidden = true;
      await setServerItems(items, emailChangeId);
      toggle(getCheckbox(configurator, 'First name'));
      expect(getChanges(spy.lastCall)).to.eql([{ key: '1', hidden: false }]);
    });

    it('should show the state of a new list that confirms the change', async () => {
      toggle(getCheckbox(configurator, 'Email'));
      await update(grid);
      const items = createItems();
      items[1].hidden = true;
      await setServerItems(items);
      expect(getCheckbox(configurator, 'Email').checked).to.be.false;
    });

    it('should not fire an event for a column that the user cannot hide', async () => {
      const items = createItems();
      items[1].hidingDisabled = true;
      await setServerItems(items);
      getCheckbox(configurator, 'Email').disabled = false;
      toggle(getCheckbox(configurator, 'Email'));
      await update(grid);
      expect(spy).to.be.not.called;
      expect(getCheckbox(configurator, 'Email').checked).to.be.true;
    });
  });

  describe('several configurators', () => {
    let otherConfigurator: GridColumnConfigurator;

    beforeEach(async () => {
      otherConfigurator = fixtureSync('<vaadin-grid-column-configurator></vaadin-grid-column-configurator>');
      otherConfigurator.target = grid;
      await update(grid);
    });

    it('should show a change in the other configurators at once', async () => {
      toggle(getCheckbox(configurator, 'Email'));
      await update(grid);
      expect(getCheckbox(otherConfigurator, 'Email').checked).to.be.false;
    });

    it('should report the next change in another configurator based on the shown state', async () => {
      toggle(getCheckbox(configurator, 'Email'));
      await update(grid);
      toggle(getCheckbox(otherConfigurator, 'Email'));
      expect(spy).to.be.calledTwice;
      expect(getChanges(spy.secondCall)).to.eql([{ key: '3', hidden: false }]);
    });

    it('should show the state of a new list in all configurators', async () => {
      toggle(getCheckbox(configurator, 'Email'));
      await update(grid);
      await setServerItems(createItems());
      expect(getCheckbox(configurator, 'Email').checked).to.be.true;
      expect(getCheckbox(otherConfigurator, 'Email').checked).to.be.true;
    });
  });

  describe('grid without a list', () => {
    beforeEach(async () => {
      grid._columnConfiguratorItems = undefined;
      await update(grid);
    });

    it('should show and hide the columns of the grid', async () => {
      toggle(getCheckbox(configurator, 'Email'));
      await update(grid);
      expect(grid.querySelector<GridColumn>('[path="email"]')!.hidden).to.be.true;
      expect(spy).to.be.not.called;
    });

    it('should update the list when a column changes', async () => {
      grid.querySelector<GridColumn>('[path="email"]')!.hidden = true;
      await update(grid);
      expect(getCheckbox(configurator, 'Email').checked).to.be.false;
    });
  });
});
