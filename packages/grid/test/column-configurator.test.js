import { expect } from '@vaadin/chai-plugins';
import { fixtureSync, nextFrame, nextRender } from '@vaadin/testing-helpers';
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

function getOptionsButton(configurator, label) {
  return getCheckbox(configurator, label).parentElement.querySelector('vaadin-button');
}

function getOptionsMenu(configurator) {
  return configurator.querySelector(':scope > vaadin-context-menu');
}

function getOptions(configurator) {
  return [...getOptionsMenu(configurator).querySelectorAll(':scope > [slot="overlay"] vaadin-context-menu-item')];
}

function getOption(configurator, text) {
  return getOptions(configurator).find((option) => option.textContent === text);
}

async function openOptions(configurator, label) {
  getOptionsButton(configurator, label).click();
  await nextRender();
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

    describe('grid not in the DOM', () => {
      const lateGrid = `
        <vaadin-grid id="late">
          <vaadin-grid-column path="city"></vaadin-grid-column>
        </vaadin-grid>
      `;

      it('should set target when the grid is added after setting for', async () => {
        configurator.for = 'late';
        await nextFrame();
        const other = fixtureSync(lateGrid);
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
        const other = fixtureSync('<vaadin-grid></vaadin-grid>');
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
        const other = fixtureSync('<vaadin-grid></vaadin-grid>');
        configurator.target = other;
        await nextFrame();
        fixtureSync(lateGrid);
        await nextFrame();
        expect(configurator.target).to.equal(other);
      });

      it('should clear target when the grid is removed', async () => {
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
        const other = fixtureSync('<vaadin-grid></vaadin-grid>');
        configurator.target = other;
        await nextFrame();
        other.remove();
        await nextFrame();
        expect(configurator.target).to.equal(other);
      });

      it('should set target to a grid added with the id of the removed grid', async () => {
        grid.remove();
        await nextFrame();
        const other = fixtureSync(lateGrid);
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
        expect(configurator.target).to.equal(grid);
        wrapper.appendChild(configurator);
        await nextFrame();
        expect(configurator.target).to.equal(other);
      });

      describe('lookup', () => {
        beforeEach(() => {
          sinon.spy(document, 'getElementById');
        });

        afterEach(() => {
          document.getElementById.restore();
        });

        it('should look for the grid on DOM changes while it is not found', async () => {
          configurator.for = 'late';
          await nextFrame();
          document.getElementById.resetHistory();
          fixtureSync('<div></div>');
          await nextFrame();
          expect(document.getElementById).to.be.calledWith('late');
        });

        it('should not look for the grid on DOM changes after it is found', async () => {
          configurator.for = 'late';
          await nextFrame();
          fixtureSync(lateGrid);
          await nextFrame();
          document.getElementById.resetHistory();
          fixtureSync('<div id="other"></div>');
          await nextFrame();
          expect(document.getElementById).to.be.not.called;
        });

        it('should not look for the grid on DOM changes after for is cleared', async () => {
          configurator.for = 'late';
          await nextFrame();
          configurator.for = undefined;
          await nextFrame();
          document.getElementById.resetHistory();
          fixtureSync('<div></div>');
          await nextFrame();
          expect(document.getElementById).to.be.not.called;
        });

        it('should not look for the grid on DOM changes after target is set', async () => {
          configurator.for = 'late';
          await nextFrame();
          configurator.target = fixtureSync('<vaadin-grid></vaadin-grid>');
          await nextFrame();
          document.getElementById.resetHistory();
          fixtureSync('<div></div>');
          await nextFrame();
          expect(document.getElementById).to.be.not.called;
        });

        it('should not look for the grid on DOM changes while disconnected', async () => {
          configurator.for = 'late';
          await nextFrame();
          configurator.remove();
          document.getElementById.resetHistory();
          fixtureSync('<div></div>');
          await nextFrame();
          expect(document.getElementById).to.be.not.called;
        });
      });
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

  describe('focus', () => {
    it('should focus the checkbox of the first listed column', async () => {
      configurator.allColumnsCheckboxVisible = true;
      configurator.searchFieldVisible = true;
      await update();
      configurator.focus();
      expect(document.activeElement).to.equal(getCheckbox(configurator, 'Name').inputElement);
    });

    it('should skip the columns that the user cannot hide', async () => {
      grid.querySelector('[path="firstName"]').hidingDisabled = true;
      grid.querySelector('[path="lastName"]').hidingDisabled = true;
      await update();
      configurator.focus();
      expect(document.activeElement).to.equal(getCheckbox(configurator, 'Email').inputElement);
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

describe('column configurator options', () => {
  let wrapper, grid, configurator, firstName, lastName, email;

  async function update() {
    flushGrid(grid);
    await nextFrame();
  }

  function getOrder() {
    return grid._getChildColumnsInOrder().map((column) => column.path);
  }

  beforeEach(async () => {
    wrapper = fixtureSync(`
      <div>
        <vaadin-grid id="grid" style="width: 600px" column-reordering-allowed>
          <vaadin-grid-column path="firstName" resizable freezable></vaadin-grid-column>
          <vaadin-grid-column path="lastName" resizable></vaadin-grid-column>
          <vaadin-grid-column path="email" freezable></vaadin-grid-column>
        </vaadin-grid>
        <vaadin-grid-column-configurator for="grid" column-options-visible></vaadin-grid-column-configurator>
      </div>
    `);
    grid = wrapper.querySelector('vaadin-grid');
    grid.items = [{ firstName: 'Jane', lastName: 'Doe', email: 'jane@example.com' }];
    configurator = wrapper.querySelector('vaadin-grid-column-configurator');
    [firstName, lastName, email] = grid.querySelectorAll('vaadin-grid-column');
    await update();
  });

  describe('button', () => {
    it('should not render the options buttons by default', async () => {
      configurator.columnOptionsVisible = false;
      await update();
      expect(configurator.querySelector('li vaadin-button')).to.be.null;
      expect(getOptionsMenu(configurator)).to.be.null;
    });

    it('should render an options button for each column', () => {
      expect(getOptionsButton(configurator, 'First name')).to.be.ok;
      expect(getOptionsButton(configurator, 'Last name')).to.be.ok;
      expect(getOptionsButton(configurator, 'Email')).to.be.ok;
    });

    it('should name the button after the column', () => {
      const button = getOptionsButton(configurator, 'First name');
      expect(button.getAttribute('aria-label')).to.equal('First name options');
      expect(button.getAttribute('aria-haspopup')).to.equal('menu');
      expect(button.getAttribute('aria-expanded')).to.equal('false');
    });

    it('should use the button name from i18n', async () => {
      configurator.i18n = { columnOptions: 'Optionen für {column}' };
      await update();
      expect(getOptionsButton(configurator, 'Email').getAttribute('aria-label')).to.equal('Optionen für Email');
    });

    it('should not render the button for a column without options', async () => {
      grid.columnReorderingAllowed = false;
      email.freezable = false;
      await update();
      expect(getOptionsButton(configurator, 'Email')).to.be.null;
      expect(getOptionsButton(configurator, 'First name')).to.be.ok;
    });

    it('should not render the button when the only options are disabled', async () => {
      grid.columnReorderingAllowed = false;
      lastName.hidden = true;
      await update();
      expect(getOptionsButton(configurator, 'Last name')).to.be.null;
    });

    it('should set aria-expanded while the menu is open', async () => {
      await openOptions(configurator, 'Email');
      expect(getOptionsButton(configurator, 'Email').getAttribute('aria-expanded')).to.equal('true');
      getOptionsMenu(configurator).close();
      await nextRender();
      expect(getOptionsButton(configurator, 'Email').getAttribute('aria-expanded')).to.equal('false');
    });

    it('should move focus between the options buttons with arrow keys', () => {
      const first = getOptionsButton(configurator, 'First name');
      first.focus();
      first.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, composed: true }));
      expect(document.activeElement).to.equal(getOptionsButton(configurator, 'Last name'));
    });
  });

  describe('menu', () => {
    it('should list the options that the grid allows for the column', async () => {
      await openOptions(configurator, 'First name');
      expect(getOptions(configurator).map((option) => option.textContent)).to.eql([
        'Move left',
        'Move right',
        'Grow',
        'Shrink',
        'Auto width',
        'Freeze to left',
        'Freeze to right',
      ]);
    });

    it('should not list the resize options for a column that is not resizable', async () => {
      await openOptions(configurator, 'Email');
      expect(getOptions(configurator).map((option) => option.textContent)).to.eql([
        'Move left',
        'Move right',
        'Freeze to left',
        'Freeze to right',
      ]);
    });

    it('should not list the freeze options for a column that is not freezable', async () => {
      await openOptions(configurator, 'Last name');
      expect(getOption(configurator, 'Freeze to left')).to.be.undefined;
      expect(getOption(configurator, 'Grow')).to.be.ok;
    });

    it('should not list the move options when reordering is not allowed', async () => {
      grid.columnReorderingAllowed = false;
      await update();
      await openOptions(configurator, 'First name');
      expect(getOption(configurator, 'Move left')).to.be.undefined;
    });

    it('should use the option texts from i18n', async () => {
      configurator.i18n = { grow: 'Breiter' };
      await update();
      await openOptions(configurator, 'First name');
      expect(getOption(configurator, 'Breiter')).to.be.ok;
    });

    it('should disable moving the first column towards the start', async () => {
      await openOptions(configurator, 'First name');
      expect(getOption(configurator, 'Move left').hasAttribute('disabled')).to.be.true;
      expect(getOption(configurator, 'Move right').hasAttribute('disabled')).to.be.false;
    });
  });

  describe('moving', () => {
    it('should move the column and fire column-reorder on the grid', async () => {
      const spy = sinon.spy();
      grid.addEventListener('column-reorder', spy);
      await openOptions(configurator, 'First name');
      getOption(configurator, 'Move right').click();
      await update();
      expect(getOrder()).to.eql(['lastName', 'firstName', 'email']);
      expect(spy).to.be.calledOnce;
      expect(getLabels(configurator)).to.eql(['Last name', 'First name', 'Email']);
    });

    it('should keep the menu open and update the options', async () => {
      await openOptions(configurator, 'First name');
      getOption(configurator, 'Move right').click();
      await update();
      expect(getOptionsMenu(configurator).opened).to.be.true;
      expect(getOption(configurator, 'Move left').hasAttribute('disabled')).to.be.false;

      getOption(configurator, 'Move right').click();
      await update();
      expect(getOrder()).to.eql(['lastName', 'email', 'firstName']);
      expect(getOption(configurator, 'Move right').hasAttribute('disabled')).to.be.true;
    });

    it('should move a column group with its columns', async () => {
      wrapper = fixtureSync(`
        <div>
          <vaadin-grid id="grouped" column-reordering-allowed>
            <vaadin-grid-column-group header="Name">
              <vaadin-grid-column path="firstName"></vaadin-grid-column>
              <vaadin-grid-column path="lastName"></vaadin-grid-column>
            </vaadin-grid-column-group>
            <vaadin-grid-column path="email"></vaadin-grid-column>
          </vaadin-grid>
          <vaadin-grid-column-configurator for="grouped" column-options-visible></vaadin-grid-column-configurator>
        </div>
      `);
      grid = wrapper.querySelector('vaadin-grid');
      configurator = wrapper.querySelector('vaadin-grid-column-configurator');
      await update();

      await openOptions(configurator, 'Name');
      getOption(configurator, 'Move right').click();
      await update();
      expect(getLabels(configurator)).to.eql(['Email', 'Name', 'First name', 'Last name']);

      getOptionsMenu(configurator).close();
      await openOptions(configurator, 'Last name');
      getOption(configurator, 'Move left').click();
      await update();
      expect(getLabels(configurator)).to.eql(['Email', 'Name', 'Last name', 'First name']);
    });
  });

  describe('resizing', () => {
    it('should grow the column by the resize step and fire column-resize on the grid', async () => {
      const spy = sinon.spy();
      grid.addEventListener('column-resize', spy);
      const width = firstName._sizerCell.offsetWidth;
      await openOptions(configurator, 'First name');
      getOption(configurator, 'Grow').click();
      await update();
      expect(firstName._sizerCell.offsetWidth).to.equal(width + 50);
      expect(spy).to.be.calledOnce;
      expect(getOptionsMenu(configurator).opened).to.be.true;
    });

    it('should shrink the column by the resize step', async () => {
      configurator.resizeStep = 20;
      const width = firstName._sizerCell.offsetWidth;
      await openOptions(configurator, 'First name');
      getOption(configurator, 'Shrink').click();
      await update();
      expect(firstName._sizerCell.offsetWidth).to.equal(width - 20);
    });

    it('should set the width to fit the content and disable the option', async () => {
      await openOptions(configurator, 'First name');
      getOption(configurator, 'Grow').click();
      await update();
      const width = firstName._sizerCell.offsetWidth;

      getOption(configurator, 'Auto width').click();
      await update();
      expect(firstName._sizerCell.offsetWidth).to.be.below(width);
      expect(getOption(configurator, 'Auto width').hasAttribute('disabled')).to.be.true;

      getOption(configurator, 'Grow').click();
      await update();
      expect(getOption(configurator, 'Auto width').hasAttribute('disabled')).to.be.false;
    });
  });

  describe('freezing', () => {
    it('should freeze the column and fire column-freeze on the grid', async () => {
      const spy = sinon.spy();
      grid.addEventListener('column-freeze', spy);
      await openOptions(configurator, 'Email');
      getOption(configurator, 'Freeze to left').click();
      await update();
      expect(email.frozen).to.be.true;
      expect(getOrder()).to.eql(['email', 'firstName', 'lastName']);
      expect(spy).to.be.calledOnce;
      expect(getOptionsMenu(configurator).opened).to.be.false;
    });

    it('should keep focus on the options button when its column moves in the list', async () => {
      getOptionsButton(configurator, 'Email').focus();
      await openOptions(configurator, 'Email');
      getOption(configurator, 'Freeze to left').click();
      await update();
      expect(getLabels(configurator)).to.eql(['Email', 'First name', 'Last name']);
      expect(document.activeElement).to.equal(getOptionsButton(configurator, 'Email'));
    });

    it('should offer to unfreeze a frozen column', async () => {
      email.frozenToEnd = true;
      await update();
      await openOptions(configurator, 'Email');
      expect(getOption(configurator, 'Freeze to right')).to.be.undefined;
      expect(getOption(configurator, 'Freeze to left')).to.be.ok;

      getOption(configurator, 'Unfreeze').click();
      await update();
      expect(email.frozenToEnd).to.be.false;
    });
  });

  describe('provided items', () => {
    beforeEach(async () => {
      firstName._flowId = 'col0';
      lastName._flowId = 'col1';
      email._flowId = 'col2';
      configurator._items = [
        { key: 'col0', name: 'Given name' },
        { key: 'col1', name: 'Family name' },
        { key: 'col2', name: 'Email address' },
        { key: 'other', name: 'Other' },
      ];
      await update();
    });

    it('should render the options button for the items that match a column', () => {
      expect(getOptionsButton(configurator, 'Given name')).to.be.ok;
      expect(getOptionsButton(configurator, 'Other')).to.be.null;
    });

    it('should apply the option to the matching column', async () => {
      await openOptions(configurator, 'Email address');
      getOption(configurator, 'Move left').click();
      await update();
      expect(getOrder()).to.eql(['firstName', 'email', 'lastName']);
    });

    it('should keep the order of the provided items', async () => {
      await openOptions(configurator, 'Email address');
      getOption(configurator, 'Move left').click();
      await update();
      expect(getLabels(configurator)).to.eql(['Given name', 'Family name', 'Email address', 'Other']);
    });
  });

  describe('footer', () => {
    it('should show slotted footer content below the list', async () => {
      const footer = document.createElement('div');
      footer.slot = 'footer';
      footer.textContent = 'Footer';
      configurator.appendChild(footer);
      await update();
      const list = configurator.shadowRoot.querySelector('[part="list"]');
      expect(footer.getBoundingClientRect().top).to.be.at.least(list.getBoundingClientRect().bottom);
    });
  });
});
