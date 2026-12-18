import { expect } from '@vaadin/chai-plugins';
import { resetMouse, sendKeys, sendMouseToElement } from '@vaadin/test-runner-commands';
import { fixtureSync, nextRender, oneEvent } from '@vaadin/testing-helpers';
import sinon from 'sinon';
import '@vaadin/grid-column-configurator/test/enable-feature-flag.js';
import '@vaadin/button/src/vaadin-button.js';
import '@vaadin/grid/all-imports.js';
import '@vaadin/grid-column-configurator/src/vaadin-grid-column-configurator.js';
import '@vaadin/popover/src/vaadin-popover.js';
import '@vaadin/popover/test/not-animated-styles.css';
import { getDeepActiveElement } from '@vaadin/a11y-base/src/focus-utils.js';
import type { Button } from '@vaadin/button/src/vaadin-button.js';
import type { Checkbox } from '@vaadin/checkbox/src/vaadin-checkbox.js';
import type { Grid } from '@vaadin/grid/src/vaadin-grid.js';
import type { GridColumn } from '@vaadin/grid/src/vaadin-grid-column.js';
import type { GridColumnConfigurator } from '@vaadin/grid-column-configurator/src/vaadin-grid-column-configurator.js';
import {
  getAllColumnsCheckbox,
  getCheckbox,
  getLabels,
  getLabelTree,
  update,
} from '@vaadin/grid-column-configurator/test/helpers.js';
import type { Popover } from '@vaadin/popover/src/vaadin-popover.js';
import type { TextField } from '@vaadin/text-field/src/vaadin-text-field.js';

/** Returns the overlay that fires the open event of the popover. */
function getOverlay(popover: Popover): HTMLElement {
  return (popover as unknown as { _overlayElement: HTMLElement })._overlayElement;
}

describe('grid column configurator in popover', () => {
  let wrapper: HTMLElement;
  let button: Button;
  let popover: Popover;
  let grid: Grid;
  let configurator: GridColumnConfigurator;

  function getColumn(path: string): GridColumn {
    return grid.querySelector<GridColumn>(`[path="${path}"]`)!;
  }

  async function openPopover() {
    const opened = oneEvent(getOverlay(popover), 'vaadin-overlay-open');
    button.click();
    await opened;
    await update(grid);
  }

  /** Clicks the checkbox with the mouse, so that the popover gets the events of a real click. */
  async function clickCheckbox(checkbox: Checkbox) {
    await sendMouseToElement({ type: 'click', element: checkbox.querySelector('input')! });
    await update(grid);
  }

  beforeEach(async () => {
    wrapper = fixtureSync(`
      <div>
        <vaadin-button id="columns-button">Columns</vaadin-button>
        <vaadin-popover for="columns-button" position="bottom-start">
          <vaadin-grid-column-configurator for="grid"></vaadin-grid-column-configurator>
        </vaadin-popover>
        <vaadin-grid id="grid">
          <vaadin-grid-column-group header="Name">
            <vaadin-grid-column path="firstName"></vaadin-grid-column>
            <vaadin-grid-column path="lastName"></vaadin-grid-column>
          </vaadin-grid-column-group>
          <vaadin-grid-column path="email"></vaadin-grid-column>
        </vaadin-grid>
      </div>
    `);
    button = wrapper.querySelector('vaadin-button')!;
    popover = wrapper.querySelector('vaadin-popover')!;
    grid = wrapper.querySelector('vaadin-grid')!;
    configurator = wrapper.querySelector('vaadin-grid-column-configurator')!;
    grid.items = [{ firstName: 'Aria', lastName: 'Smith', email: 'aria@example.com' }];
    await nextRender();
    await openPopover();
  });

  afterEach(async () => {
    await resetMouse();
  });

  describe('listing', () => {
    it('should list the columns of the grid outside the popover', () => {
      expect(getLabelTree(configurator)).to.eql(['Name', ['First name', 'Last name'], 'Email']);
    });

    it('should keep the list when the popover is opened again', async () => {
      popover.opened = false;
      await nextRender();
      await openPopover();
      expect(getLabels(configurator)).to.eql(['Name', 'First name', 'Last name', 'Email']);
    });

    it('should list a column added to the grid while the popover is open', async () => {
      const column = document.createElement('vaadin-grid-column');
      column.path = 'phone';
      grid.appendChild(column);
      await update(grid);
      expect(getLabels(configurator)).to.eql(['Name', 'First name', 'Last name', 'Email', 'Phone']);
    });

    it('should not list a column removed from the grid while the popover is open', async () => {
      getColumn('email').remove();
      await update(grid);
      expect(getLabels(configurator)).to.eql(['Name', 'First name', 'Last name']);
    });

    it('should list a column added to the grid while the popover is closed', async () => {
      popover.opened = false;
      await nextRender();
      const column = document.createElement('vaadin-grid-column');
      column.path = 'phone';
      grid.appendChild(column);
      await update(grid);
      await openPopover();
      expect(getLabels(configurator)).to.eql(['Name', 'First name', 'Last name', 'Email', 'Phone']);
    });
  });

  describe('hiding and showing', () => {
    it('should hide the column when the user clicks its checkbox', async () => {
      await clickCheckbox(getCheckbox(configurator, 'Email'));
      expect(getColumn('email').hidden).to.be.true;
    });

    it('should show a hidden column when the user clicks its checkbox', async () => {
      getColumn('email').hidden = true;
      await update(grid);
      await clickCheckbox(getCheckbox(configurator, 'Email'));
      expect(getColumn('email').hidden).to.be.false;
    });

    it('should hide the columns of the group when the user clicks the group checkbox', async () => {
      await clickCheckbox(getCheckbox(configurator, 'Name'));
      expect(getColumn('firstName').hidden).to.be.true;
      expect(getColumn('lastName').hidden).to.be.true;
    });

    it('should hide all columns when the user clicks the all columns checkbox', async () => {
      await clickCheckbox(getAllColumnsCheckbox(configurator));
      expect([...grid.querySelectorAll<GridColumn>('vaadin-grid-column')].every((column) => column.hidden)).to.be.true;
    });

    it('should keep the popover open when the user clicks a checkbox', async () => {
      await clickCheckbox(getCheckbox(configurator, 'Email'));
      expect(popover.opened).to.be.true;
    });

    it('should keep the popover open when the grid updates its columns', async () => {
      await clickCheckbox(getCheckbox(configurator, 'Name'));
      await clickCheckbox(getCheckbox(configurator, 'Name'));
      expect(popover.opened).to.be.true;
    });

    it('should update the checkbox when the column is hidden from code', async () => {
      getColumn('email').hidden = true;
      await update(grid);
      expect(getCheckbox(configurator, 'Email').checked).to.be.false;
    });
  });

  describe('search and sort', () => {
    let searchField: TextField;

    beforeEach(async () => {
      configurator.searchFieldVisible = true;
      configurator.sortButtonVisible = true;
      await update(grid);
      searchField = configurator.querySelector<TextField>('[slot="search-field"]')!;
    });

    it('should list the matching columns when the user types in the search field', async () => {
      searchField.focus();
      await sendKeys({ type: 'first' });
      await update(grid);
      expect(getLabelTree(configurator)).to.eql(['Name', ['First name']]);
    });

    it('should keep the popover open when the user types in the search field', async () => {
      searchField.focus();
      await sendKeys({ type: 'first' });
      expect(popover.opened).to.be.true;
    });

    it('should sort the list when the user clicks the sort button', async () => {
      await sendMouseToElement({ type: 'click', element: configurator.querySelector('[slot="sort-button"]')! });
      await update(grid);
      expect(getLabels(configurator)).to.eql(['Email', 'Name', 'First name', 'Last name']);
    });

    it('should keep the popover open when the user clicks the sort button', async () => {
      await sendMouseToElement({ type: 'click', element: configurator.querySelector('[slot="sort-button"]')! });
      expect(popover.opened).to.be.true;
    });

    it('should clear the search text on Escape and keep the popover open', async () => {
      searchField.focus();
      await sendKeys({ type: 'first' });
      await sendKeys({ press: 'Escape' });
      await update(grid);
      expect(searchField.value).to.equal('');
      expect(popover.opened).to.be.true;
    });

    it('should close the popover on Escape in the empty search field', async () => {
      searchField.focus();
      await sendKeys({ press: 'Escape' });
      expect(popover.opened).to.be.false;
    });
  });

  describe('focus', () => {
    beforeEach(async () => {
      popover.opened = false;
      await nextRender();
      button.focus();
    });

    it('should move focus to the first column checkbox with focus() on open', async () => {
      popover.addEventListener('opened-changed', (event) => {
        if ((event as CustomEvent).detail.value) {
          configurator.focus();
        }
      });
      await openPopover();
      expect(getDeepActiveElement()).to.equal(getCheckbox(configurator, 'Name').querySelector('input'));
    });

    it('should move focus from the popover to the all columns checkbox on Tab', async () => {
      popover.autofocus = true;
      await openPopover();
      await sendKeys({ press: 'Tab' });
      expect(getDeepActiveElement()).to.equal(getAllColumnsCheckbox(configurator).querySelector('input'));
    });

    it('should move focus back to the button when the popover is closed on Escape', async () => {
      await sendKeys({ press: 'Enter' });
      await nextRender();
      configurator.focus();
      await sendKeys({ press: 'Escape' });
      await nextRender();
      expect(getDeepActiveElement()).to.equal(button);
    });

    it('should move focus between the column checkboxes with arrow keys', async () => {
      await sendKeys({ press: 'Enter' });
      await update(grid);
      configurator.focus();
      await sendKeys({ press: 'ArrowDown' });
      expect(getDeepActiveElement()).to.equal(getCheckbox(configurator, 'First name').querySelector('input'));
    });
  });

  describe('grid created later', () => {
    let latePopover: Popover;
    let lateConfigurator: GridColumnConfigurator;
    let lateGrid: Grid;

    beforeEach(async () => {
      sinon.stub(console, 'warn');
      popover.opened = false;
      latePopover = fixtureSync(`
        <vaadin-popover>
          <vaadin-grid-column-configurator for="late-grid"></vaadin-grid-column-configurator>
        </vaadin-popover>
      `) as Popover;
      latePopover.target = button;
      lateConfigurator = latePopover.querySelector('vaadin-grid-column-configurator')!;
      const opened = oneEvent(getOverlay(latePopover), 'vaadin-overlay-open');
      latePopover.opened = true;
      await opened;
      lateGrid = fixtureSync(`
        <vaadin-grid id="late-grid">
          <vaadin-grid-column path="city"></vaadin-grid-column>
          <vaadin-grid-column path="country"></vaadin-grid-column>
        </vaadin-grid>
      `) as Grid;
      await update(lateGrid);
    });

    afterEach(() => {
      (console.warn as sinon.SinonStub).restore();
    });

    it('should list the columns of a grid added after the popover is opened', () => {
      expect(getLabels(lateConfigurator)).to.eql(['City', 'Country']);
    });

    it('should hide a column of the grid added later', async () => {
      await sendMouseToElement({
        type: 'click',
        element: getCheckbox(lateConfigurator, 'City').querySelector('input')!,
      });
      await update(lateGrid);
      expect(lateGrid.querySelector<GridColumn>('[path="city"]')!.hidden).to.be.true;
    });
  });
});
