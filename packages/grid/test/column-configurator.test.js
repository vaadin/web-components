import { expect } from '@vaadin/chai-plugins';
import { fixtureSync, nextFrame } from '@vaadin/testing-helpers';
import sinon from 'sinon';
import './grid-test-styles.js';
import '../all-imports.js';
import '../vaadin-grid-column-configurator.js';
import { clearWarnings } from '@vaadin/component-base/src/warnings.js';
import { flushGrid } from './helpers.js';

function getCheckboxes(configurator) {
  return [...configurator.querySelectorAll(':scope > li vaadin-checkbox')];
}

function getLabels(configurator) {
  return getCheckboxes(configurator).map((checkbox) => checkbox.label);
}

function getCheckbox(configurator, label) {
  return getCheckboxes(configurator).find((checkbox) => checkbox.label === label);
}

function getToggleAll(configurator) {
  return configurator.querySelector(':scope > [slot="toggle-all"]');
}

function toggle(checkbox) {
  checkbox.querySelector('input').click();
}

describe('column configurator', () => {
  let wrapper, grid, configurator;

  async function update() {
    flushGrid(grid);
    await nextFrame();
  }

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
    grid = wrapper.querySelector('vaadin-grid');
    configurator = wrapper.querySelector('vaadin-grid-column-configurator');
    await update();
  });

  describe('target', () => {
    beforeEach(() => {
      sinon.stub(console, 'warn');
    });

    afterEach(() => {
      console.warn.restore();
      clearWarnings();
    });

    it('should set target to the grid referenced with for', () => {
      expect(configurator.target).to.equal(grid);
    });

    it('should list the columns of the grid referenced with for', () => {
      expect(getLabels(configurator)).to.eql(['Name', 'First name', 'Last name', 'Email']);
    });

    it('should list the columns of the grid set as target', async () => {
      const other = fixtureSync(`
        <vaadin-grid>
          <vaadin-grid-column path="city"></vaadin-grid-column>
        </vaadin-grid>
      `);
      flushGrid(other);
      configurator.target = other;
      await nextFrame();
      expect(getLabels(configurator)).to.eql(['City']);
    });

    it('should update target when for changes', async () => {
      const other = fixtureSync(`
        <vaadin-grid id="other">
          <vaadin-grid-column path="city"></vaadin-grid-column>
        </vaadin-grid>
      `);
      flushGrid(other);
      configurator.for = 'other';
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
      expect(configurator.target).to.equal(grid);
    });
  });

  describe('label', () => {
    it('should use the column label instead of the header', async () => {
      grid.querySelector('[path="email"]').label = 'Email address';
      await update();
      expect(getLabels(configurator)).to.include('Email address').and.not.include('Email');
    });

    it('should use the column group label instead of the header', async () => {
      grid.querySelector('vaadin-grid-column-group').label = 'Full name';
      await update();
      expect(getLabels(configurator)).to.include('Full name').and.not.include('Name');
    });

    it('should list a column that only has a label', async () => {
      const column = document.createElement('vaadin-grid-column');
      column.headerRenderer = (root) => {
        root.innerHTML = '<span></span>';
      };
      column.label = 'Actions';
      grid.appendChild(column);
      await update();
      expect(getLabels(configurator)).to.eql(['Name', 'First name', 'Last name', 'Email', 'Actions']);
    });
  });

  describe('title', () => {
    function getTitle() {
      return configurator.querySelector('[slot="title"]');
    }

    it('should not render the title by default', () => {
      expect(getTitle()).to.be.null;
      expect(configurator.shadowRoot.querySelector('[part="header"]').hidden).to.be.true;
    });

    it('should render the title as a heading when titleVisible is set', async () => {
      configurator.titleVisible = true;
      await update();
      expect(getTitle().textContent.trim()).to.equal('Columns');
      expect(getTitle().getAttribute('role')).to.equal('heading');
      expect(getTitle().getAttribute('aria-level')).to.equal('3');
      expect(configurator.shadowRoot.querySelector('[part="header"]').hidden).to.be.false;
    });

    it('should use the default heading level when headingLevel is unset', async () => {
      configurator.titleVisible = true;
      configurator.headingLevel = 2;
      await update();
      expect(getTitle().getAttribute('aria-level')).to.equal('2');

      configurator.headingLevel = null;
      await update();
      expect(getTitle().getAttribute('aria-level')).to.equal('3');
    });

    it('should use the title from i18n', async () => {
      configurator.titleVisible = true;
      configurator.i18n = { title: 'Spalten' };
      await update();
      expect(getTitle().textContent.trim()).to.equal('Spalten');
    });

    it('should name the list with the title text when the title is not shown', () => {
      expect(configurator.shadowRoot.querySelector('[part="list"]').getAttribute('aria-label')).to.equal('Columns');
    });

    it('should keep the search field expanded when the title is not shown', async () => {
      configurator.searchFieldVisible = true;
      await update();
      expect(configurator.hasAttribute('search-expanded')).to.be.true;

      configurator.titleVisible = true;
      await update();
      expect(configurator.hasAttribute('search-expanded')).to.be.false;
    });
  });

  describe('all columns checkbox', () => {
    it('should not render the checkbox by default', () => {
      expect(getToggleAll(configurator)).to.be.null;
    });

    it('should render the checkbox when allColumnsCheckboxVisible is set', async () => {
      configurator.allColumnsCheckboxVisible = true;
      await update();
      expect(getToggleAll(configurator).label).to.equal('All columns');
    });
  });

  describe('list order', () => {
    it('should list the columns in the order of the grid by default', () => {
      expect(configurator.listOrder).to.equal('actual');
      expect(getLabels(configurator)).to.eql(['Name', 'First name', 'Last name', 'Email']);
    });

    it('should follow the order of the grid after the columns are reordered', async () => {
      grid._swapColumnOrders(grid.querySelector('vaadin-grid-column-group'), grid.querySelector('[path="email"]'));
      await update();
      expect(getLabels(configurator)).to.eql(['Email', 'Name', 'First name', 'Last name']);
    });

    it('should sort the columns by name, within their group, when set to alphabetic', async () => {
      configurator.listOrder = 'alphabetic';
      await update();
      expect(getLabels(configurator)).to.eql(['Email', 'Name', 'First name', 'Last name']);
    });

    it('should not change the order of the grid columns when set to alphabetic', async () => {
      configurator.listOrder = 'alphabetic';
      await update();
      expect(grid._getColumnsInOrder().map((column) => column.path)).to.eql(['firstName', 'email']);
    });

    it('should toggle the list order with the sort button', async () => {
      configurator.sortButtonVisible = true;
      await update();
      const button = configurator.querySelector('[slot="sort-button"]');

      button.click();
      await update();
      expect(configurator.listOrder).to.equal('alphabetic');
      expect(button.getAttribute('aria-pressed')).to.equal('true');

      button.click();
      await update();
      expect(configurator.listOrder).to.equal('actual');
      expect(button.getAttribute('aria-pressed')).to.equal('false');
    });

    it('should fire list-order-changed when the list order changes', async () => {
      const spy = sinon.spy();
      configurator.addEventListener('list-order-changed', spy);
      configurator.listOrder = 'alphabetic';
      await update();
      expect(spy).to.be.calledOnce;
      expect(spy.firstCall.args[0].detail.value).to.equal('alphabetic');
    });
  });

  describe('search', () => {
    let searchField;

    beforeEach(async () => {
      configurator.searchFieldVisible = true;
      configurator.allColumnsCheckboxVisible = true;
      await update();
      searchField = configurator.querySelector('[slot="search-field"]');
    });

    it('should not render the search field by default', async () => {
      configurator.searchFieldVisible = false;
      await update();
      expect(configurator.querySelector('[slot="search-field"]')).to.be.null;
    });

    it('should list the matching columns within their groups', async () => {
      searchField.value = 'first';
      await update();
      expect(getLabels(configurator)).to.eql(['Name', 'First name']);
    });

    it('should not change the grid columns', async () => {
      searchField.value = 'first';
      await update();
      expect(grid.querySelector('[path="email"]').hidden).to.be.false;
    });

    it('should label the all columns checkbox differently while searching', async () => {
      expect(getToggleAll(configurator).label).to.equal('All columns');
      searchField.value = 'first';
      await update();
      expect(getToggleAll(configurator).label).to.equal('All matching columns');
    });

    it('should only toggle the matching columns with the all columns checkbox', async () => {
      searchField.value = 'mail';
      await update();
      toggle(getToggleAll(configurator));
      await update();
      expect(grid.querySelector('[path="email"]').hidden).to.be.true;
      expect(grid.querySelector('[path="firstName"]').hidden).to.be.false;
    });
  });

  describe('visibility', () => {
    let firstName, lastName, email, spy;

    beforeEach(async () => {
      firstName = grid.querySelector('[path="firstName"]');
      lastName = grid.querySelector('[path="lastName"]');
      email = grid.querySelector('[path="email"]');
      spy = sinon.spy();
      grid.addEventListener('column-visibility-change', spy);
      configurator.allColumnsCheckboxVisible = true;
      await update();
    });

    it('should check the checkboxes of visible columns', () => {
      expect(getCheckbox(configurator, 'First name').checked).to.be.true;
      expect(getCheckbox(configurator, 'Last name').checked).to.be.false;
      expect(getCheckbox(configurator, 'Name').indeterminate).to.be.true;
      expect(getToggleAll(configurator).indeterminate).to.be.true;
    });

    it('should hide the column when unchecking its checkbox', async () => {
      toggle(getCheckbox(configurator, 'Email'));
      await update();
      expect(email.hidden).to.be.true;
      expect(getCheckbox(configurator, 'Email').checked).to.be.false;
    });

    it('should fire column-visibility-change on the grid with the changed column', () => {
      toggle(getCheckbox(configurator, 'Last name'));
      expect(spy).to.be.calledOnce;
      expect(spy.firstCall.args[0].detail.columns).to.eql([lastName]);
      expect(lastName.hidden).to.be.false;
    });

    it('should fire one column-visibility-change with the changed columns when toggling a group', () => {
      toggle(getCheckbox(configurator, 'Name'));
      expect(spy).to.be.calledOnce;
      expect(spy.firstCall.args[0].detail.columns).to.eql([lastName]);
    });

    it('should fire one column-visibility-change with the changed columns when toggling all columns', async () => {
      toggle(getToggleAll(configurator));
      await update();
      toggle(getToggleAll(configurator));
      expect(spy).to.be.calledTwice;
      expect(spy.firstCall.args[0].detail.columns).to.eql([lastName]);
      expect(spy.secondCall.args[0].detail.columns).to.eql([firstName, lastName, email]);
      expect([firstName, lastName, email].every((column) => column.hidden)).to.be.true;
    });

    it('should not fire column-visibility-change when the column is hidden programmatically', async () => {
      email.hidden = true;
      await update();
      expect(spy).to.be.not.called;
      expect(getCheckbox(configurator, 'Email').checked).to.be.false;
    });

    describe('hiding disabled', () => {
      beforeEach(async () => {
        email.hidingDisabled = true;
        await update();
      });

      it('should disable the checkbox of the column', () => {
        expect(getCheckbox(configurator, 'Email').disabled).to.be.true;
        expect(getCheckbox(configurator, 'Email').checked).to.be.true;
      });

      it('should enable the checkbox when hiding is enabled again', async () => {
        email.hidingDisabled = false;
        await update();
        expect(getCheckbox(configurator, 'Email').disabled).to.be.false;
      });

      it('should not hide the column when toggling all columns', async () => {
        toggle(getToggleAll(configurator));
        await update();
        toggle(getToggleAll(configurator));
        expect(email.hidden).to.be.false;
        expect(spy.secondCall.args[0].detail.columns).to.eql([firstName, lastName]);
      });

      it('should not count the column in the state of the all columns checkbox', async () => {
        firstName.hidden = true;
        await update();
        expect(getToggleAll(configurator).checked).to.be.false;
        expect(getToggleAll(configurator).indeterminate).to.be.false;
      });

      it('should disable the group checkbox when all its columns have hiding disabled', async () => {
        firstName.hidingDisabled = true;
        lastName.hidingDisabled = true;
        await update();
        expect(getCheckbox(configurator, 'Name').disabled).to.be.true;
        expect(getToggleAll(configurator).disabled).to.be.true;
      });
    });
  });

  describe('provided items', () => {
    let spy, gridSpy;

    beforeEach(async () => {
      configurator.allColumnsCheckboxVisible = true;
      configurator._items = [
        {
          key: 'address',
          name: 'Address',
          children: [
            { key: 'street', name: 'Street', hidden: false },
            { key: 'city', name: 'City', hidden: true },
          ],
        },
        { key: 'id', name: 'Id', hidden: false, hidingDisabled: true },
      ];
      spy = sinon.spy();
      configurator.addEventListener('items-visibility-change', spy);
      gridSpy = sinon.spy();
      grid.addEventListener('column-visibility-change', gridSpy);
      await update();
    });

    it('should list the provided items instead of the grid columns', () => {
      expect(getLabels(configurator)).to.eql(['Address', 'Street', 'City', 'Id']);
    });

    it('should set the checkbox states from the provided items', () => {
      expect(getCheckbox(configurator, 'Street').checked).to.be.true;
      expect(getCheckbox(configurator, 'City').checked).to.be.false;
      expect(getCheckbox(configurator, 'Address').indeterminate).to.be.true;
      expect(getCheckbox(configurator, 'Id').disabled).to.be.true;
    });

    it('should fire items-visibility-change with the key of the toggled item', async () => {
      toggle(getCheckbox(configurator, 'Street'));
      await update();
      expect(spy).to.be.calledOnce;
      expect(spy.firstCall.args[0].detail).to.eql({ keys: ['street'], hidden: true });
      expect(getCheckbox(configurator, 'Street').checked).to.be.false;
    });

    it('should fire one items-visibility-change with the keys of the changed items when toggling all', () => {
      toggle(getToggleAll(configurator));
      expect(spy).to.be.calledOnce;
      expect(spy.firstCall.args[0].detail).to.eql({ keys: ['city'], hidden: false });
    });

    it('should replace the provided items with a copy that has the new state', () => {
      const items = configurator._items;
      toggle(getCheckbox(configurator, 'Street'));
      expect(items[0].children[0].hidden).to.be.false;
      expect(configurator._items).to.eql([
        {
          key: 'address',
          name: 'Address',
          children: [
            { key: 'street', name: 'Street', hidden: true },
            { key: 'city', name: 'City', hidden: true },
          ],
        },
        { key: 'id', name: 'Id', hidden: false, hidingDisabled: true },
      ]);
    });

    it('should not change the grid columns', () => {
      toggle(getToggleAll(configurator));
      expect(gridSpy).to.be.not.called;
      expect(grid.querySelector('[path="lastName"]').hidden).to.be.true;
    });

    it('should update the list when new items are provided', async () => {
      configurator._items = [{ key: 'id', name: 'Id', hidden: true }];
      await update();
      expect(getLabels(configurator)).to.eql(['Id']);
      expect(getCheckbox(configurator, 'Id').checked).to.be.false;
    });

    it('should list the grid columns again when the provided items are cleared', async () => {
      configurator._items = undefined;
      await update();
      expect(getLabels(configurator)).to.eql(['Name', 'First name', 'Last name', 'Email']);
    });
  });
});
