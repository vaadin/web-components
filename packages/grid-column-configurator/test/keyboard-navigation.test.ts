import { expect } from '@vaadin/chai-plugins';
import { sendKeys } from '@vaadin/test-runner-commands';
import { fixtureSync } from '@vaadin/testing-helpers';
import './enable-feature-flag.js';
import '@vaadin/grid/all-imports.js';
import '../vaadin-grid-column-configurator.js';
import type { Grid } from '@vaadin/grid/vaadin-grid.js';
import type { GridColumn } from '@vaadin/grid/vaadin-grid-column.js';
import type { TextField } from '@vaadin/text-field/vaadin-text-field.js';
import type { GridColumnConfigurator } from '../vaadin-grid-column-configurator.js';
import { getAllColumnsCheckbox, getCheckbox, getCheckboxes, update } from './helpers.js';

type TestGrid = Grid & {
  _columnConfiguratorItems?: { revision: number; items: unknown[] };
};

describe('keyboard navigation', () => {
  let wrapper: HTMLElement;
  let grid: TestGrid;
  let configurator: GridColumnConfigurator;

  function getColumn(path: string): GridColumn {
    return grid.querySelector<GridColumn>(`vaadin-grid-column[path="${path}"]`)!;
  }

  function getFocusedLabel(): string | null | undefined {
    return getCheckboxes(configurator).find((checkbox) => checkbox.inputElement === document.activeElement)?.label;
  }

  beforeEach(async () => {
    wrapper = fixtureSync(`
      <div>
        <vaadin-grid id="grid">
          <vaadin-grid-column-group header="Name">
            <vaadin-grid-column path="firstName"></vaadin-grid-column>
            <vaadin-grid-column path="lastName"></vaadin-grid-column>
          </vaadin-grid-column-group>
          <vaadin-grid-column path="email"></vaadin-grid-column>
          <vaadin-grid-column path="phone"></vaadin-grid-column>
        </vaadin-grid>
        <vaadin-grid-column-configurator for="grid"></vaadin-grid-column-configurator>
      </div>
    `);
    grid = wrapper.querySelector('vaadin-grid') as TestGrid;
    configurator = wrapper.querySelector('vaadin-grid-column-configurator')!;
    await update(grid);
  });

  describe('arrow keys', () => {
    beforeEach(() => {
      getCheckbox(configurator, 'Name').focus();
    });

    it('should move focus to the next checkbox, into a group, on ArrowDown', async () => {
      await sendKeys({ press: 'ArrowDown' });
      expect(getFocusedLabel()).to.equal('First name');
    });

    it('should move focus to the next checkbox, out of a group, on ArrowDown', async () => {
      getCheckbox(configurator, 'Last name').focus();
      await sendKeys({ press: 'ArrowDown' });
      expect(getFocusedLabel()).to.equal('Email');
    });

    it('should move focus to the previous checkbox on ArrowUp', async () => {
      getCheckbox(configurator, 'Email').focus();
      await sendKeys({ press: 'ArrowUp' });
      expect(getFocusedLabel()).to.equal('Last name');
    });

    it('should move focus to the last checkbox on End', async () => {
      await sendKeys({ press: 'End' });
      expect(getFocusedLabel()).to.equal('Phone');
    });

    it('should move focus to the first checkbox on Home', async () => {
      getCheckbox(configurator, 'Phone').focus();
      await sendKeys({ press: 'Home' });
      expect(getFocusedLabel()).to.equal('Name');
    });

    it('should show the focus ring on the checkbox focused with an arrow key', async () => {
      await sendKeys({ press: 'ArrowDown' });
      expect(getCheckbox(configurator, 'First name').hasAttribute('focus-ring')).to.be.true;
    });

    it('should not move focus to the all columns checkbox', async () => {
      getCheckbox(configurator, 'First name').focus();
      await sendKeys({ press: 'Home' });
      expect(document.activeElement).to.not.equal(getAllColumnsCheckbox(configurator).inputElement);
    });

    it('should not toggle the checkbox', async () => {
      await sendKeys({ press: 'ArrowDown' });
      expect(getCheckbox(configurator, 'Name').checked).to.be.true;
    });

    it('should skip the checkboxes of columns that the user cannot hide', async () => {
      getColumn('firstName').hidingDisabled = true;
      getColumn('lastName').hidingDisabled = true;
      await update(grid);
      getCheckbox(configurator, 'Email').focus();
      await sendKeys({ press: 'ArrowUp' });
      expect(getFocusedLabel()).to.equal('Phone');
    });

    it('should not change the vertical keys when the direction is RTL', async () => {
      configurator.setAttribute('dir', 'rtl');
      await sendKeys({ press: 'ArrowDown' });
      expect(getFocusedLabel()).to.equal('First name');
    });

    it('should not move focus on ArrowRight', async () => {
      await sendKeys({ press: 'ArrowRight' });
      expect(getFocusedLabel()).to.equal('Name');
    });

    it('should scroll the focused checkbox into view', async () => {
      configurator.style.maxHeight = '100px';
      await update(grid);
      await sendKeys({ press: 'End' });
      const list = configurator.shadowRoot!.querySelector('[part~="list"]')!;
      const listRect = list.getBoundingClientRect();
      const checkboxRect = getCheckbox(configurator, 'Phone').getBoundingClientRect();
      expect(checkboxRect.bottom).to.be.at.most(listRect.bottom);
    });
  });

  describe('Tab', () => {
    it('should move focus to each checkbox in turn', async () => {
      getCheckbox(configurator, 'Name').focus();
      await sendKeys({ press: 'Tab' });
      expect(getFocusedLabel()).to.equal('First name');
    });
  });

  describe('search field', () => {
    let searchField: TextField;

    beforeEach(async () => {
      configurator.searchFieldVisible = true;
      await update(grid);
      searchField = configurator.querySelector<TextField>('[slot="search-field"]')!;
      searchField.focus();
      await sendKeys({ type: 'name' });
      await update(grid);
    });

    it('should not move focus from the search field on ArrowDown', async () => {
      await sendKeys({ press: 'ArrowDown' });
      expect(document.activeElement).to.equal(searchField.inputElement);
    });

    it('should keep Home in the search field', async () => {
      await sendKeys({ press: 'Home' });
      expect(document.activeElement).to.equal(searchField.inputElement);
    });

    it('should only move focus between the matching columns', async () => {
      getCheckbox(configurator, 'Last name').focus();
      await sendKeys({ press: 'End' });
      expect(getFocusedLabel()).to.equal('Last name');
    });
  });

  describe('focus on list changes', () => {
    beforeEach(() => {
      getCheckbox(configurator, 'Email').focus();
    });

    it('should keep focus on the checkbox when its column is hidden', async () => {
      await sendKeys({ press: 'Space' });
      await update(grid);
      expect(getFocusedLabel()).to.equal('Email');
    });

    it('should keep focus on the checkbox when the list order changes', async () => {
      configurator.listOrder = 'alphabetic';
      await update(grid);
      expect(getFocusedLabel()).to.equal('Email');
    });

    it('should move focus to the next checkbox when the column is removed', async () => {
      getColumn('email').remove();
      await update(grid);
      expect(getFocusedLabel()).to.equal('Phone');
    });

    it('should move focus to the previous checkbox when the last column is removed', async () => {
      getCheckbox(configurator, 'Phone').focus();
      getColumn('phone').remove();
      await update(grid);
      expect(getFocusedLabel()).to.equal('Email');
    });

    it('should move focus to the next checkbox when the user can no longer hide the column', async () => {
      getColumn('email').hidingDisabled = true;
      await update(grid);
      expect(getFocusedLabel()).to.equal('Phone');
    });

    it('should not move focus into the list when a column is removed while focus is elsewhere', async () => {
      getAllColumnsCheckbox(configurator).focus();
      getColumn('email').remove();
      await update(grid);
      expect(document.activeElement).to.equal(getAllColumnsCheckbox(configurator).inputElement);
    });
  });

  describe('list provided by the grid', () => {
    async function setServerItems(revision: number, keys: string[]) {
      const items = keys.map((key) => ({ key, name: key, hidden: false, hidingDisabled: false }));
      grid._columnConfiguratorItems = { revision, items };
      await update(grid);
    }

    beforeEach(async () => {
      await setServerItems(1, ['A', 'B', 'C']);
      getCheckbox(configurator, 'B').focus();
    });

    it('should move focus between the provided items', async () => {
      await sendKeys({ press: 'ArrowDown' });
      expect(getFocusedLabel()).to.equal('C');
    });

    it('should keep focus on the checkbox of an item that is in the new revision', async () => {
      await setServerItems(2, ['A', 'B', 'C', 'D']);
      expect(getFocusedLabel()).to.equal('B');
    });

    it('should move focus to the next checkbox when the new revision removes the item', async () => {
      await setServerItems(2, ['A', 'C']);
      expect(getFocusedLabel()).to.equal('C');
    });
  });
});
