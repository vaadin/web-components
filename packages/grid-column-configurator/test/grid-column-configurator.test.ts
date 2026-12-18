import { expect } from '@vaadin/chai-plugins';
import { fixtureSync, nextFrame } from '@vaadin/testing-helpers';
import sinon from 'sinon';
import './enable-feature-flag.js';
import '@vaadin/grid/all-imports.js';
import '../vaadin-grid-column-configurator.js';
import { clearWarnings } from '@vaadin/component-base/src/warnings.js';
import { flushGrid } from '@vaadin/grid/test/helpers.js';
import type { Grid } from '@vaadin/grid/vaadin-grid.js';
import type { GridColumn } from '@vaadin/grid/vaadin-grid-column.js';
import type { GridColumnConfigurator } from '../vaadin-grid-column-configurator.js';
import { getCheckbox, getLabels, update } from './helpers.js';

describe('vaadin-grid-column-configurator', () => {
  let wrapper: HTMLElement;
  let grid: Grid;
  let configurator: GridColumnConfigurator;

  beforeEach(async () => {
    wrapper = fixtureSync(`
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
    grid = wrapper.querySelector('vaadin-grid')!;
    configurator = wrapper.querySelector('vaadin-grid-column-configurator')!;
    await update(grid);
  });

  function getColumn(path: string): GridColumn {
    return grid.querySelector<GridColumn>(`vaadin-grid-column[path="${path}"]`)!;
  }

  describe('custom element definition', () => {
    let tagName: string;

    beforeEach(() => {
      tagName = configurator.tagName.toLowerCase();
    });

    it('should be defined in custom element registry', () => {
      expect(customElements.get(tagName)).to.be.ok;
    });

    it('should have a valid static "is" getter', () => {
      expect((customElements.get(tagName) as any).is).to.equal(tagName);
    });
  });

  describe('target', () => {
    const lateGrid = `
      <vaadin-grid id="late">
        <vaadin-grid-column path="city"></vaadin-grid-column>
      </vaadin-grid>
    `;

    beforeEach(() => {
      sinon.stub(console, 'warn');
    });

    afterEach(() => {
      (console.warn as sinon.SinonStub).restore();
      clearWarnings();
    });

    it('should set target to the grid referenced with for', () => {
      expect(configurator.target).to.equal(grid);
    });

    it('should list the columns of the grid referenced with for', () => {
      expect(getLabels(configurator)).to.eql(['Name', 'First name', 'Last name', 'Email']);
    });

    it('should list the columns of the grid set as target', async () => {
      const other = fixtureSync<Grid>(lateGrid);
      flushGrid(other);
      configurator.target = other;
      await nextFrame();
      expect(getLabels(configurator)).to.eql(['City']);
    });

    it('should update target when for changes', async () => {
      const other = fixtureSync<Grid>(lateGrid);
      flushGrid(other);
      configurator.for = 'late';
      await nextFrame();
      expect(configurator.target).to.equal(other);
      expect(getLabels(configurator)).to.eql(['City']);
    });

    it('should set target when connected after setting for', async () => {
      const other = document.createElement('vaadin-grid-column-configurator');
      other.for = 'grid';
      wrapper.appendChild(other);
      await nextFrame();
      expect(other.target).to.equal(grid);
    });

    it('should warn when the element referenced with for is not found', async () => {
      configurator.for = 'missing';
      await nextFrame();
      expect(console.warn).to.be.calledOnce;
    });

    it('should keep the previous target when the element referenced with for is not found', async () => {
      configurator.for = 'missing';
      await nextFrame();
      expect(configurator.target).to.equal(grid);
    });

    it('should set target when the grid is added after setting for', async () => {
      configurator.for = 'late';
      await nextFrame();
      const other = fixtureSync<Grid>(lateGrid);
      flushGrid(other);
      await nextFrame();
      expect(configurator.target).to.equal(other);
      expect(getLabels(configurator)).to.eql(['City']);
    });

    it('should set target when the grid is added inside another element', async () => {
      configurator.for = 'late';
      await nextFrame();
      const other = fixtureSync(`<div>${lateGrid}</div>`).firstElementChild;
      await nextFrame();
      expect(configurator.target).to.equal(other);
    });

    it('should set target when the grid gets the id after setting for', async () => {
      const other = fixtureSync<Grid>('<vaadin-grid></vaadin-grid>');
      configurator.for = 'late';
      await nextFrame();
      other.id = 'late';
      await nextFrame();
      expect(configurator.target).to.equal(other);
    });

    it('should not set target when the grid is added after clearing for', async () => {
      configurator.for = 'late';
      await nextFrame();
      configurator.for = undefined;
      await nextFrame();
      fixtureSync(lateGrid);
      await nextFrame();
      expect(configurator.target).to.equal(grid);
    });

    it('should not replace a target set after setting for', async () => {
      configurator.for = 'late';
      await nextFrame();
      const other = fixtureSync<Grid>('<vaadin-grid></vaadin-grid>');
      configurator.target = other;
      await nextFrame();
      fixtureSync(lateGrid);
      await nextFrame();
      expect(configurator.target).to.equal(other);
    });

    it('should clear target and the list when the grid is removed', async () => {
      grid.remove();
      await nextFrame();
      expect(configurator.target).to.be.undefined;
      expect(getLabels(configurator)).to.be.empty;
    });

    it('should not warn when the grid is removed', async () => {
      grid.remove();
      await nextFrame();
      expect(console.warn).to.be.not.called;
    });

    it('should keep target when the grid is moved', async () => {
      wrapper.appendChild(grid);
      await nextFrame();
      expect(configurator.target).to.equal(grid);
    });

    it('should keep a target not set with for when it is removed', async () => {
      const other = fixtureSync<Grid>('<vaadin-grid></vaadin-grid>');
      configurator.target = other;
      await nextFrame();
      other.remove();
      await nextFrame();
      expect(configurator.target).to.equal(other);
    });

    it('should keep a target set after for when connected again', async () => {
      const other = fixtureSync<Grid>('<vaadin-grid></vaadin-grid>');
      configurator.target = other;
      await nextFrame();
      wrapper.appendChild(configurator);
      await nextFrame();
      expect(configurator.target).to.equal(other);
    });

    it('should set target to a grid added with the id of the removed grid', async () => {
      grid.remove();
      await nextFrame();
      const other = fixtureSync<Grid>(lateGrid);
      other.id = 'grid';
      flushGrid(other);
      await nextFrame();
      expect(configurator.target).to.equal(other);
      expect(getLabels(configurator)).to.eql(['City']);
    });

    it('should set target when connected again after the grid is added', async () => {
      configurator.for = 'late';
      await nextFrame();
      configurator.remove();
      const other = fixtureSync(lateGrid);
      await nextFrame();
      wrapper.appendChild(configurator);
      await nextFrame();
      expect(configurator.target).to.equal(other);
    });

    describe('lookup', () => {
      let getElementById: sinon.SinonSpy;

      beforeEach(() => {
        getElementById = sinon.spy(document, 'getElementById');
      });

      afterEach(() => {
        getElementById.restore();
      });

      it('should look for the grid on DOM changes while it is not found', async () => {
        configurator.for = 'late';
        await nextFrame();
        getElementById.resetHistory();
        fixtureSync('<div></div>');
        await nextFrame();
        expect(getElementById).to.be.calledWith('late');
      });

      it('should not look for the grid on DOM changes after it is found', async () => {
        configurator.for = 'late';
        await nextFrame();
        fixtureSync(lateGrid);
        await nextFrame();
        getElementById.resetHistory();
        fixtureSync('<div id="other"></div>');
        await nextFrame();
        expect(getElementById).to.be.not.called;
      });

      it('should not look for the grid on DOM changes after for is cleared', async () => {
        configurator.for = 'late';
        await nextFrame();
        configurator.for = undefined;
        await nextFrame();
        getElementById.resetHistory();
        fixtureSync('<div></div>');
        await nextFrame();
        expect(getElementById).to.be.not.called;
      });

      it('should not look for the grid on DOM changes after target is set', async () => {
        configurator.for = 'late';
        await nextFrame();
        configurator.target = fixtureSync<Grid>('<vaadin-grid></vaadin-grid>');
        await nextFrame();
        getElementById.resetHistory();
        fixtureSync('<div></div>');
        await nextFrame();
        expect(getElementById).to.be.not.called;
      });

      it('should not look for the grid on DOM changes while disconnected', async () => {
        configurator.for = 'late';
        await nextFrame();
        configurator.remove();
        getElementById.resetHistory();
        fixtureSync('<div></div>');
        await nextFrame();
        expect(getElementById).to.be.not.called;
      });
    });
  });

  describe('property order', () => {
    let other: GridColumnConfigurator;

    beforeEach(async () => {
      other = document.createElement('vaadin-grid-column-configurator');
      other.titleHidden = true;
      other.allColumnsCheckboxHidden = true;
      other.listOrder = 'alphabetic';
      other.target = grid;
      wrapper.appendChild(other);
      await update(grid);
    });

    it('should apply properties set before the element is attached', () => {
      expect(other.querySelector('[slot="title"]')).to.be.null;
      expect(other.querySelector('[slot="toggle-all"]')).to.be.null;
      expect(getLabels(other)).to.eql(['Email', 'Name', 'First name', 'Last name']);
    });
  });

  describe('updates', () => {
    it('should list a column added to the grid', async () => {
      const column = document.createElement('vaadin-grid-column');
      column.path = 'phone';
      grid.appendChild(column);
      await update(grid);
      expect(getLabels(configurator)).to.eql(['Name', 'First name', 'Last name', 'Email', 'Phone']);
    });

    it('should not list a column removed from the grid', async () => {
      getColumn('email').remove();
      await update(grid);
      expect(getLabels(configurator)).to.eql(['Name', 'First name', 'Last name']);
    });

    it('should update the name when the column label changes', async () => {
      getColumn('email').label = 'Email address';
      await update(grid);
      expect(getLabels(configurator)).to.eql(['Name', 'First name', 'Last name', 'Email address']);
    });

    it('should update the checkbox when the column is hidden from code', async () => {
      getColumn('email').hidden = true;
      await update(grid);
      expect(getCheckbox(configurator, 'Email').checked).to.be.false;
    });

    it('should follow the order of the grid after the columns are reordered', async () => {
      (grid as any)._swapColumnOrders(
        grid.querySelector('vaadin-grid-column-group'),
        grid.querySelector('vaadin-grid-column[path="email"]'),
      );
      await update(grid);
      expect(getLabels(configurator)).to.eql(['Email', 'Name', 'First name', 'Last name']);
    });
  });

  describe('title', () => {
    function getTitle() {
      return configurator.querySelector('[slot="title"]')!;
    }

    it('should use the title from i18n', async () => {
      configurator.i18n = { title: 'Spalten' };
      await update(grid);
      expect(getTitle().textContent!.trim()).to.equal('Spalten');
    });

    it('should not render the title when titleHidden is set', async () => {
      configurator.titleHidden = true;
      await update(grid);
      expect(getTitle()).to.be.null;
    });

    it('should hide the header when nothing is shown in it', async () => {
      configurator.titleHidden = true;
      await update(grid);
      const header = configurator.shadowRoot!.querySelector('[part~="header"]')!;
      expect(getComputedStyle(header).display).to.equal('none');
    });
  });

  describe('all columns checkbox', () => {
    it('should not render the checkbox when allColumnsCheckboxHidden is set', async () => {
      configurator.allColumnsCheckboxHidden = true;
      await update(grid);
      expect(configurator.querySelector('[slot="toggle-all"]')).to.be.null;
    });

    it('should use the label from i18n', async () => {
      configurator.i18n = { allColumns: 'Alle Spalten' };
      await update(grid);
      expect(configurator.querySelector<any>('[slot="toggle-all"]').label).to.equal('Alle Spalten');
    });
  });

  describe('focus', () => {
    it('should focus the checkbox of the first listed column', async () => {
      configurator.searchFieldVisible = true;
      configurator.sortButtonVisible = true;
      await update(grid);
      configurator.focus();
      expect(document.activeElement).to.equal(getCheckbox(configurator, 'Name').inputElement);
    });

    it('should skip the columns that the user cannot hide', async () => {
      getColumn('firstName').hidingDisabled = true;
      getColumn('lastName').hidingDisabled = true;
      await update(grid);
      configurator.focus();
      expect(document.activeElement).to.equal(getCheckbox(configurator, 'Email').inputElement);
    });

    it('should not throw when not connected', () => {
      configurator.remove();
      expect(() => configurator.focus()).to.not.throw();
    });
  });

  describe('footer', () => {
    let footer: HTMLElement;

    beforeEach(async () => {
      footer = document.createElement('div');
      footer.slot = 'footer';
      footer.textContent = 'Footer';
      configurator.appendChild(footer);
      await update(grid);
    });

    it('should show slotted footer content below the list', () => {
      const list = configurator.shadowRoot!.querySelector('[part~="list"]')!;
      expect(footer.getBoundingClientRect().top).to.be.at.least(list.getBoundingClientRect().bottom);
    });

    it('should keep the footer content when the list is rendered again', async () => {
      configurator.listOrder = 'alphabetic';
      await update(grid);
      expect(footer.parentElement).to.equal(configurator);
    });
  });
});
