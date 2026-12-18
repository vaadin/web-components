import { expect } from '@vaadin/chai-plugins';
import { resetMouse, sendKeys, sendMouseToElement } from '@vaadin/test-runner-commands';
import { fixtureSync, nextFrame, oneEvent } from '@vaadin/testing-helpers';
import sinon from 'sinon';
import '@vaadin/grid-column-configurator/test/enable-feature-flag.js';
import '@vaadin/dialog/src/vaadin-dialog.js';
import '@vaadin/grid/all-imports.js';
import '@vaadin/grid-column-configurator/src/vaadin-grid-column-configurator.js';
import '@vaadin/dialog/test/not-animated-styles.css';
import { getDeepActiveElement } from '@vaadin/a11y-base/src/focus-utils.js';
import type { Checkbox } from '@vaadin/checkbox/src/vaadin-checkbox.js';
import type { Dialog } from '@vaadin/dialog/src/vaadin-dialog.js';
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
import type { TextField } from '@vaadin/text-field/src/vaadin-text-field.js';

const columns = `
  <vaadin-grid-column-group header="Name">
    <vaadin-grid-column path="firstName"></vaadin-grid-column>
    <vaadin-grid-column path="lastName"></vaadin-grid-column>
  </vaadin-grid-column-group>
  <vaadin-grid-column path="email"></vaadin-grid-column>
`;

/** Clicks the checkbox with the mouse, so that the dialog gets the events of a real click. */
async function clickCheckbox(checkbox: Checkbox, grid: Grid) {
  await sendMouseToElement({ type: 'click', element: checkbox.querySelector('input')! });
  await update(grid);
}

async function openDialog(dialog: Dialog) {
  const { overlay } = (dialog as unknown as { $: { overlay: HTMLElement } }).$;
  const opened = oneEvent(overlay, 'vaadin-overlay-open');
  dialog.opened = true;
  await opened;
}

describe('grid column configurator in dialog', () => {
  let dialog: Dialog;
  let grid: Grid;
  let configurator: GridColumnConfigurator;

  function getColumn(path: string): GridColumn {
    return grid.querySelector<GridColumn>(`[path="${path}"]`)!;
  }

  afterEach(async () => {
    await resetMouse();
    dialog.opened = false;
    await nextFrame();
  });

  describe('next to a grid on the page', () => {
    beforeEach(async () => {
      const wrapper = fixtureSync(`
        <div>
          <vaadin-grid id="grid">${columns}</vaadin-grid>
          <vaadin-dialog header-title="Columns">
            <vaadin-grid-column-configurator for="grid" title-hidden></vaadin-grid-column-configurator>
          </vaadin-dialog>
        </div>
      `);
      grid = wrapper.querySelector('vaadin-grid')!;
      dialog = wrapper.querySelector('vaadin-dialog')!;
      configurator = wrapper.querySelector('vaadin-grid-column-configurator')!;
      await openDialog(dialog);
      await update(grid);
    });

    it('should list the columns of the grid outside the dialog', () => {
      expect(getLabelTree(configurator)).to.eql(['Name', ['First name', 'Last name'], 'Email']);
    });

    it('should hide the column of the grid behind the modal dialog when the user clicks its checkbox', async () => {
      await clickCheckbox(getCheckbox(configurator, 'Email'), grid);
      expect(getColumn('email').hidden).to.be.true;
    });

    it('should hide the columns of the group when the user clicks the group checkbox', async () => {
      await clickCheckbox(getCheckbox(configurator, 'Name'), grid);
      expect(getColumn('firstName').hidden).to.be.true;
      expect(getColumn('lastName').hidden).to.be.true;
    });

    it('should show all columns when the user clicks the all columns checkbox', async () => {
      getColumn('email').hidden = true;
      await update(grid);
      await clickCheckbox(getAllColumnsCheckbox(configurator), grid);
      expect(getColumn('email').hidden).to.be.false;
    });

    it('should keep the dialog open when the user clicks a checkbox', async () => {
      await clickCheckbox(getCheckbox(configurator, 'Email'), grid);
      expect(dialog.opened).to.be.true;
    });

    it('should list a column added to the grid while the dialog is open', async () => {
      const column = document.createElement('vaadin-grid-column');
      column.path = 'phone';
      grid.appendChild(column);
      await update(grid);
      expect(getLabels(configurator)).to.eql(['Name', 'First name', 'Last name', 'Email', 'Phone']);
    });

    it('should list the remaining column in place of its group when a column is removed', async () => {
      getColumn('firstName').remove();
      await update(grid);
      expect(getLabels(configurator)).to.eql(['Name', 'Email']);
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
        await sendKeys({ type: 'mail' });
        await update(grid);
        expect(getLabels(configurator)).to.eql(['Email']);
      });

      it('should sort the list when the user clicks the sort button', async () => {
        await sendMouseToElement({ type: 'click', element: configurator.querySelector('[slot="sort-button"]')! });
        await update(grid);
        expect(getLabels(configurator)).to.eql(['Email', 'Name', 'First name', 'Last name']);
      });

      it('should clear the search text on Escape and keep the dialog open', async () => {
        searchField.focus();
        await sendKeys({ type: 'mail' });
        await sendKeys({ press: 'Escape' });
        expect(searchField.value).to.equal('');
        expect(dialog.opened).to.be.true;
      });
    });

    describe('focus', () => {
      it('should move focus to the first column checkbox with focus()', () => {
        configurator.focus();
        expect(getDeepActiveElement()).to.equal(getCheckbox(configurator, 'Name').querySelector('input'));
      });

      it('should move focus to the all columns checkbox on Tab from the dialog', async () => {
        await sendKeys({ press: 'Tab' });
        expect(getDeepActiveElement()).to.equal(getAllColumnsCheckbox(configurator).querySelector('input'));
      });

      it('should move focus between the column checkboxes with arrow keys', async () => {
        configurator.focus();
        await sendKeys({ press: 'ArrowDown' });
        expect(getDeepActiveElement()).to.equal(getCheckbox(configurator, 'First name').querySelector('input'));
      });

      it('should keep focus in the dialog when the focused checkbox hides its column', async () => {
        configurator.focus();
        await sendKeys({ press: 'Space' });
        await update(grid);
        expect(getDeepActiveElement()).to.equal(getCheckbox(configurator, 'Name').querySelector('input'));
      });

      it('should close the dialog on Escape from a column checkbox', async () => {
        configurator.focus();
        await sendKeys({ press: 'Escape' });
        expect(dialog.opened).to.be.false;
      });
    });
  });

  describe('next to a grid in the dialog', () => {
    beforeEach(async () => {
      dialog = fixtureSync('<vaadin-dialog></vaadin-dialog>') as Dialog;
      dialog.renderer = (root) => {
        if (root.firstChild) {
          return;
        }
        root.innerHTML = `
          <vaadin-grid id="dialog-grid">${columns}</vaadin-grid>
          <vaadin-grid-column-configurator for="dialog-grid"></vaadin-grid-column-configurator>
        `;
      };
      await openDialog(dialog);
      grid = dialog.querySelector('vaadin-grid')!;
      configurator = dialog.querySelector('vaadin-grid-column-configurator')!;
      await update(grid);
    });

    it('should list the columns of the grid in the dialog', () => {
      expect(getLabelTree(configurator)).to.eql(['Name', ['First name', 'Last name'], 'Email']);
    });

    it('should hide the column when the user clicks its checkbox', async () => {
      await clickCheckbox(getCheckbox(configurator, 'Email'), grid);
      expect(getColumn('email').hidden).to.be.true;
    });

    it('should keep the list when the dialog is opened again', async () => {
      getColumn('email').hidden = true;
      dialog.opened = false;
      await nextFrame();
      await openDialog(dialog);
      await update(grid);
      expect(getCheckbox(configurator, 'Email').checked).to.be.false;
    });
  });

  describe('grid created later', () => {
    let lateGrid: Grid;

    beforeEach(async () => {
      sinon.stub(console, 'warn');
      dialog = fixtureSync(`
        <vaadin-dialog>
          <vaadin-grid-column-configurator for="late-grid"></vaadin-grid-column-configurator>
        </vaadin-dialog>
      `) as Dialog;
      configurator = dialog.querySelector('vaadin-grid-column-configurator')!;
      await openDialog(dialog);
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

    it('should list the columns of a grid added after the dialog is opened', () => {
      expect(getLabels(configurator)).to.eql(['City', 'Country']);
    });

    it('should hide a column of the grid added later', async () => {
      await clickCheckbox(getCheckbox(configurator, 'City'), lateGrid);
      expect(lateGrid.querySelector<GridColumn>('[path="city"]')!.hidden).to.be.true;
    });
  });
});
