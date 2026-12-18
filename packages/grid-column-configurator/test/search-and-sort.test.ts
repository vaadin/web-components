import { expect } from '@vaadin/chai-plugins';
import { fixtureSync, nextUpdate } from '@vaadin/testing-helpers';
import sinon from 'sinon';
import './enable-feature-flag.js';
import '@vaadin/grid/all-imports.js';
import '../vaadin-grid-column-configurator.js';
import type { Button } from '@vaadin/button/vaadin-button.js';
import type { Grid } from '@vaadin/grid/vaadin-grid.js';
import type { GridColumn } from '@vaadin/grid/vaadin-grid-column.js';
import type { TextField } from '@vaadin/text-field/vaadin-text-field.js';
import type { GridColumnConfigurator } from '../vaadin-grid-column-configurator.js';
import { getAllColumnsCheckbox, getLabels, getLabelTree, toggle, update } from './helpers.js';

describe('search and sort', () => {
  let grid: Grid;
  let configurator: GridColumnConfigurator;

  beforeEach(async () => {
    const wrapper = fixtureSync(`
      <div>
        <vaadin-grid id="grid">
          <vaadin-grid-column-group header="Name">
            <vaadin-grid-column path="lastName"></vaadin-grid-column>
            <vaadin-grid-column path="firstName"></vaadin-grid-column>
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

  describe('search', () => {
    let searchField: TextField;

    async function search(text: string) {
      searchField.value = text;
      await update(grid);
    }

    beforeEach(async () => {
      configurator.searchFieldVisible = true;
      await update(grid);
      searchField = configurator.querySelector('[slot="search-field"]')!;
    });

    it('should not render the search field by default', async () => {
      configurator.searchFieldVisible = false;
      await update(grid);
      expect(configurator.querySelector('[slot="search-field"]')).to.be.null;
    });

    it('should label the search field with the text from i18n', async () => {
      configurator.i18n = { searchFieldLabel: 'Spalten suchen' };
      await update(grid);
      expect(searchField.accessibleName).to.equal('Spalten suchen');
    });

    it('should list the matching columns within their groups', async () => {
      await search('first');
      expect(getLabelTree(configurator)).to.eql(['Name', ['First name']]);
    });

    it('should ignore the case and surrounding spaces of the search text', async () => {
      await search('  EMAIL ');
      expect(getLabels(configurator)).to.eql(['Email']);
    });

    it('should list all columns of a group whose name matches', async () => {
      await search('name');
      expect(getLabelTree(configurator)).to.eql(['Name', ['Last name', 'First name']]);
    });

    it('should list all columns when the search text is cleared', async () => {
      await search('first');
      await search('');
      expect(getLabels(configurator)).to.eql(['Name', 'Last name', 'First name', 'Email']);
    });

    it('should list all columns when the search field is hidden', async () => {
      await search('first');
      configurator.searchFieldVisible = false;
      await update(grid);
      expect(getLabels(configurator)).to.eql(['Name', 'Last name', 'First name', 'Email']);
    });

    it('should clear the search when the search field is hidden', async () => {
      await search('first');
      configurator.searchFieldVisible = false;
      await update(grid);
      configurator.searchFieldVisible = true;
      await update(grid);
      searchField = configurator.querySelector('[slot="search-field"]')!;
      expect(searchField.value).to.equal('');
      expect(getLabels(configurator)).to.eql(['Name', 'Last name', 'First name', 'Email']);
    });

    it('should not change the grid columns', async () => {
      await search('first');
      expect(grid.querySelector<GridColumn>('vaadin-grid-column[path="email"]')!.hidden).to.be.false;
    });

    it('should label the all columns checkbox with the matching columns text', async () => {
      await search('first');
      expect(getAllColumnsCheckbox(configurator).label).to.equal('All matching columns');
    });

    it('should only toggle the matching columns with the all columns checkbox', async () => {
      await search('mail');
      toggle(getAllColumnsCheckbox(configurator));
      await update(grid);
      expect(grid.querySelector<GridColumn>('vaadin-grid-column[path="email"]')!.hidden).to.be.true;
      expect(grid.querySelector<GridColumn>('vaadin-grid-column[path="firstName"]')!.hidden).to.be.false;
    });

    it('should toggle search-expanded attribute when the search field is focused or has a value', async () => {
      expect(configurator.hasAttribute('search-expanded')).to.be.false;
      searchField.focus();
      await update(grid);
      expect(configurator.hasAttribute('search-expanded')).to.be.true;
      await search('first');
      searchField.blur();
      await update(grid);
      expect(configurator.hasAttribute('search-expanded')).to.be.true;
      await search('');
      expect(configurator.hasAttribute('search-expanded')).to.be.false;
    });

    describe('width', () => {
      let longColumn: GridColumn;

      beforeEach(async () => {
        longColumn = document.createElement('vaadin-grid-column');
        longColumn.header = 'A column with a rather long header';
        grid.appendChild(longColumn);
        configurator.sortButtonVisible = true;
        await update(grid);
      });

      it('should keep its width when the search field is focused', async () => {
        longColumn.remove();
        await update(grid);
        const width = configurator.getBoundingClientRect().width;
        searchField.focus();
        await update(grid);
        expect(configurator.getBoundingClientRect().width).to.equal(width);
      });

      it('should keep its width when the search leaves out the widest column', async () => {
        const width = configurator.getBoundingClientRect().width;
        searchField.focus();
        await search('mail');
        expect(configurator.getBoundingClientRect().width).to.equal(width);
      });

      it('should keep its width when the search field loses focus with a search', async () => {
        const width = configurator.getBoundingClientRect().width;
        searchField.focus();
        await search('mail');
        searchField.blur();
        await update(grid);
        expect(configurator.getBoundingClientRect().width).to.equal(width);
      });

      it('should follow its content again when the search is cleared and left', async () => {
        const width = configurator.getBoundingClientRect().width;
        searchField.focus();
        await search('mail');
        await search('');
        searchField.blur();
        longColumn.remove();
        await update(grid);
        expect(configurator.getBoundingClientRect().width).to.be.below(width);
      });

      it('should follow its content again when the search field is hidden while searching', async () => {
        const width = configurator.getBoundingClientRect().width;
        searchField.focus();
        await search('mail');
        configurator.searchFieldVisible = false;
        longColumn.remove();
        await update(grid);
        expect(configurator.getBoundingClientRect().width).to.be.below(width);
      });
    });

    it('should set search-expanded attribute when the title is hidden', async () => {
      configurator.titleHidden = true;
      await update(grid);
      expect(configurator.hasAttribute('search-expanded')).to.be.true;
    });

    describe('announcement', () => {
      let clock: sinon.SinonFakeTimers;
      let region: Element;

      before(() => {
        region = document.querySelector('body > [aria-live]')!;
      });

      beforeEach(async () => {
        searchField.focus();
        await update(grid);
        clock = sinon.useFakeTimers({ shouldClearNativeTimers: true, toFake: ['setTimeout', 'clearTimeout'] });
      });

      afterEach(() => {
        clock.restore();
        region.textContent = '';
      });

      async function typeAndWait(text: string) {
        searchField.value = text;
        await nextUpdate(configurator);
        // Announced 500 ms after the last change, plus the delay of the live region
        await clock.tickAsync(500 + 150);
      }

      it('should announce the number of matching columns', async () => {
        await typeAndWait('name');
        expect(region.textContent).to.equal('2 matching columns');
      });

      it('should announce one matching column', async () => {
        await typeAndWait('mail');
        expect(region.textContent).to.equal('1 matching column');
      });

      it('should announce that no column matches', async () => {
        await typeAndWait('phone');
        expect(region.textContent).to.equal('No matching columns');
      });

      it('should use the announcements from i18n', async () => {
        configurator.i18n = { searchResult: { many: '{count} Spalten' } };
        await typeAndWait('name');
        expect(region.textContent).to.equal('2 Spalten');
      });

      it('should announce only once the user stops typing', async () => {
        searchField.value = 'n';
        await nextUpdate(configurator);
        await clock.tickAsync(300);
        await typeAndWait('name');
        expect(region.textContent).to.equal('2 matching columns');
      });

      it('should not announce a search made before the configurator was removed', async () => {
        searchField.value = 'name';
        await nextUpdate(configurator);
        const parent = configurator.parentElement!;
        configurator.remove();
        parent.appendChild(configurator);
        searchField.focus();
        await clock.tickAsync(500 + 150);
        expect(region.textContent).to.equal('');
      });

      it('should not announce when the search field is not focused', async () => {
        searchField.value = 'name';
        searchField.blur();
        await clock.tickAsync(500 + 150);
        expect(region.textContent).to.equal('');
      });
    });
  });

  describe('list order', () => {
    it('should list the columns in the order of the grid by default', () => {
      expect(configurator.listOrder).to.equal('actual');
      expect(getLabels(configurator)).to.eql(['Name', 'Last name', 'First name', 'Email']);
    });

    it('should sort the columns by name, within their group, when set to alphabetic', async () => {
      configurator.listOrder = 'alphabetic';
      await update(grid);
      expect(getLabelTree(configurator)).to.eql(['Email', 'Name', ['First name', 'Last name']]);
    });

    it('should not change the order of the grid columns when set to alphabetic', async () => {
      configurator.listOrder = 'alphabetic';
      await update(grid);
      expect((grid as any)._getColumnsInOrder().map((column: GridColumn) => column.path)).to.eql([
        'lastName',
        'firstName',
        'email',
      ]);
    });

    describe('sort button', () => {
      let button: Button;
      let spy: sinon.SinonSpy;

      beforeEach(async () => {
        configurator.sortButtonVisible = true;
        await update(grid);
        button = configurator.querySelector('[slot="sort-button"]')!;
        spy = sinon.spy();
        configurator.addEventListener('list-order-changed', spy);
      });

      it('should not render the sort button by default', async () => {
        configurator.sortButtonVisible = false;
        await update(grid);
        expect(configurator.querySelector('[slot="sort-button"]')).to.be.null;
      });

      it('should set the list order to alphabetic when clicked', async () => {
        button.click();
        await update(grid);
        expect(configurator.listOrder).to.equal('alphabetic');
      });

      it('should set the list order back to actual when clicked again', async () => {
        button.click();
        await update(grid);
        button.click();
        await update(grid);
        expect(configurator.listOrder).to.equal('actual');
      });

      it('should fire list-order-changed when clicked', async () => {
        button.click();
        await update(grid);
        expect(spy).to.be.calledOnce;
        expect(spy.firstCall.args[0].detail.value).to.equal('alphabetic');
      });

      it('should name the button with the text from i18n', async () => {
        configurator.i18n = { sortAlphabetically: 'Alphabetisch sortieren' };
        await update(grid);
        expect(button.querySelector<any>('vaadin-tooltip').text).to.equal('Alphabetisch sortieren');
      });
    });
  });
});
