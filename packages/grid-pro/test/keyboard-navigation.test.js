import { expect } from '@vaadin/chai-plugins';
import { resetMouse, sendKeys, sendMouseToElement } from '@vaadin/test-runner-commands';
import { aTimeout, fixtureSync, nextFrame, nextResize } from '@vaadin/testing-helpers';
import sinon from 'sinon';
import '../src/vaadin-grid-pro.js';
import '../src/vaadin-grid-pro-edit-column.js';
import {
  createItems,
  dblclick,
  dragAndDropOver,
  flushGrid,
  getCellEditor,
  getContainerCell,
  getContainerCellContent,
} from './helpers.js';

describe('keyboard navigation', () => {
  let grid;

  beforeEach(async () => {
    grid = fixtureSync(`
      <vaadin-grid-pro>
        <vaadin-grid-pro-edit-column path="name" header="Name"></vaadin-grid-pro-edit-column>
        <vaadin-grid-pro-edit-column path="age"></vaadin-grid-pro-edit-column>
        <vaadin-grid-column path="name"></vaadin-grid-column>
      </vaadin-grid-pro>
    `);
    grid.querySelector('[path="name"]').renderer = (root, _, { index, item }) => {
      root.textContent = `${index} ${item.name}`;
    };

    grid.items = createItems();
    await nextResize(grid);
    flushGrid(grid);
  });

  describe('when `singleCellEdit` is true', () => {
    beforeEach(() => {
      grid.singleCellEdit = true;
    });

    it('should focus cell next available for editing within a same row in non-edit mode on Tab', async () => {
      const firstCell = getContainerCell(grid.$.items, 1, 0);
      firstCell.focus();
      await sendKeys({ press: 'Enter' });

      const secondCell = getContainerCell(grid.$.items, 1, 1);
      const spy = sinon.spy(secondCell, 'focus');
      await sendKeys({ press: 'Tab' });
      expect(spy.calledOnce).to.be.true;
    });

    it('should focus previous cell available for editing within a same row in non-edit mode on Shift Tab', async () => {
      const firstCell = getContainerCell(grid.$.items, 1, 1);
      firstCell.focus();
      await sendKeys({ press: 'Enter' });

      const secondCell = getContainerCell(grid.$.items, 1, 0);
      const spy = sinon.spy(secondCell, 'focus');
      await sendKeys({ press: 'Shift+Tab' });
      expect(spy.calledOnce).to.be.true;
    });

    it('should focus cell next available for editing on the next row in non-edit mode on Tab', async () => {
      const firstCell = getContainerCell(grid.$.items, 1, 1);
      firstCell.focus();
      await sendKeys({ press: 'Enter' });

      const secondCell = getContainerCell(grid.$.items, 2, 0);
      const spy = sinon.spy(secondCell, 'focus');
      await sendKeys({ press: 'Tab' });
      expect(spy.calledOnce).to.be.true;
    });

    it('should focus previous cell available for editing on the previous in non-edit mode on Shift Tab', async () => {
      const firstCell = getContainerCell(grid.$.items, 2, 0);
      firstCell.focus();
      await sendKeys({ press: 'Enter' });

      const secondCell = getContainerCell(grid.$.items, 1, 1);
      const spy = sinon.spy(secondCell, 'focus');
      await sendKeys({ press: 'Shift+Tab' });
      expect(spy.calledOnce).to.be.true;
    });

    it('should focus editable cell on the next row in non-edit mode on Enter, if `enterNextRow` is true', async () => {
      grid.enterNextRow = true;
      const firstCell = getContainerCell(grid.$.items, 1, 0);
      firstCell.focus();
      await sendKeys({ press: 'Enter' });

      const secondCell = getContainerCell(grid.$.items, 2, 0);
      const spy = sinon.spy(secondCell, 'focus');
      await sendKeys({ press: 'Enter' });
      expect(spy.calledOnce).to.be.true;
    });

    it('should exit the edit mode for the cell on Enter, if `enterNextRow` is false', async () => {
      const firstCell = getContainerCell(grid.$.items, 1, 0);
      firstCell.focus();
      await sendKeys({ press: 'Enter' });

      await sendKeys({ press: 'Enter' });
      expect(getCellEditor(firstCell)).to.be.not.ok;
    });

    it('should focus editable cell on the previous row in non-edit mode on Shift Enter, if `enterNextRow` is true', async () => {
      grid.enterNextRow = true;
      const firstCell = getContainerCell(grid.$.items, 1, 0);
      firstCell.focus();
      await sendKeys({ press: 'Enter' });

      const secondCell = getContainerCell(grid.$.items, 0, 0);
      const spy = sinon.spy(secondCell, 'focus');
      await sendKeys({ press: 'Shift+Enter' });
      expect(spy.calledOnce).to.be.true;
    });

    it('should exit the edit mode for the cell on Shift Enter, if `enterNextRow` is false', async () => {
      const firstCell = getContainerCell(grid.$.items, 1, 0);
      firstCell.focus();
      await sendKeys({ press: 'Enter' });

      await sendKeys({ press: 'Shift+Enter' });
      expect(getCellEditor(firstCell)).to.be.not.ok;
    });

    it('should focus correct editable cell after column reordering', async () => {
      grid.columnReorderingAllowed = true;
      const headerContent = [
        getContainerCell(grid.$.header, 0, 0)._content,
        getContainerCell(grid.$.header, 0, 1)._content,
      ];
      dragAndDropOver(headerContent[0], headerContent[1]);

      // After physical DOM reordering, cells are in visual order:
      // DOM index 0 is visually first, DOM index 1 is visually second
      const firstCell = getContainerCell(grid.$.items, 1, 0);
      firstCell.focus();
      await sendKeys({ press: 'Enter' });

      const secondCell = getContainerCell(grid.$.items, 1, 1);
      const spy = sinon.spy(secondCell, 'focus');
      await sendKeys({ press: 'Tab' });
      expect(spy.calledOnce).to.be.true;
    });

    it('should focus correct editable cell when column is hidden', async () => {
      const column = grid.querySelector('vaadin-grid-pro-edit-column');
      column.hidden = true;
      flushGrid(grid);

      const firstCell = getContainerCell(grid.$.items, 1, 0);
      firstCell.focus();
      await sendKeys({ press: 'Enter' });

      const secondCell = getContainerCell(grid.$.items, 2, 0);
      const spy = sinon.spy(secondCell, 'focus');
      await sendKeys({ press: 'Tab' });
      expect(spy.calledOnce).to.be.true;
    });
  });

  describe('when `singleCellEdit` is false', () => {
    it('should focus cell next available for editing within a same row in edit mode on Tab', async () => {
      const firstCell = getContainerCell(grid.$.items, 1, 0);
      dblclick(firstCell._content);

      const secondCell = getContainerCell(grid.$.items, 1, 1);
      await sendKeys({ press: 'Tab' });
      expect(getCellEditor(secondCell)).to.be.ok;
    });

    it('should not focus cell next available for editing on Tab if default prevented for it', async () => {
      const firstCell = getContainerCell(grid.$.items, 1, 0);
      dblclick(firstCell._content);

      getCellEditor(firstCell).addEventListener('keydown', (e) => e.keyCode === 9 && e.preventDefault());
      await sendKeys({ press: 'Tab' });
      expect(getCellEditor(firstCell)).to.be.ok;
    });

    it('should focus previous cell available for editing within a same row in edit mode on Shift Tab', async () => {
      const firstCell = getContainerCell(grid.$.items, 1, 1);
      dblclick(firstCell._content);

      const secondCell = getContainerCell(grid.$.items, 1, 0);
      await sendKeys({ press: 'Shift+Tab' });
      expect(getCellEditor(secondCell)).to.be.ok;
    });

    it('should focus cell next available for editing on the next row in edit mode on Tab', async () => {
      const firstCell = getContainerCell(grid.$.items, 1, 1);
      dblclick(firstCell._content);

      const secondCell = getContainerCell(grid.$.items, 2, 0);
      await sendKeys({ press: 'Tab' });
      expect(getCellEditor(secondCell)).to.be.ok;
    });

    it('should focus previous cell available for editing on the previous row in edit mode on Shift Tab', async () => {
      const firstCell = getContainerCell(grid.$.items, 2, 0);
      dblclick(firstCell._content);

      const secondCell = getContainerCell(grid.$.items, 1, 1);
      await sendKeys({ press: 'Shift+Tab' });
      expect(getCellEditor(secondCell)).to.be.ok;
    });

    it('should focus editable cell on the next row in edit mode on Enter, if `enterNextRow` is true', async () => {
      grid.enterNextRow = true;
      const firstCell = getContainerCell(grid.$.items, 1, 0);
      firstCell.focus();
      await sendKeys({ press: 'Enter' });

      const secondCell = getContainerCell(grid.$.items, 2, 0);
      await sendKeys({ press: 'Enter' });
      expect(getCellEditor(secondCell)).to.be.ok;
    });

    it('should exit the edit mode for the cell on Enter, if `enterNextRow` is false', async () => {
      const firstCell = getContainerCell(grid.$.items, 1, 0);
      dblclick(firstCell._content);

      await sendKeys({ press: 'Enter' });
      expect(getCellEditor(firstCell)).to.be.not.ok;
    });

    it('should focus editable cell on the previous row in non-edit mode on Shift Enter, if `enterNextRow` is true', async () => {
      grid.enterNextRow = true;
      const firstCell = getContainerCell(grid.$.items, 1, 0);
      firstCell.focus();
      await sendKeys({ press: 'Enter' });

      const secondCell = getContainerCell(grid.$.items, 0, 0);
      await sendKeys({ press: 'Shift+Enter' });
      expect(getCellEditor(secondCell)).to.be.ok;
    });

    it('should not re-focus previous cell in edit mode on Enter, if `enterNextRow` is true', async () => {
      grid.enterNextRow = true;
      const firstCell = getContainerCell(grid.$.items, 1, 0);
      firstCell.focus();
      await sendKeys({ press: 'Enter' });

      const spy = sinon.spy(firstCell, 'focus');
      await sendKeys({ press: 'Enter' });
      expect(spy.called).to.be.false;
    });

    it('should exit the edit mode for the cell on Shift Enter, if `enterNextRow` is false', async () => {
      const firstCell = getContainerCell(grid.$.items, 1, 0);
      dblclick(firstCell._content);

      await sendKeys({ press: 'Shift+Enter' });
      expect(getCellEditor(firstCell)).to.be.not.ok;
    });
  });

  describe('Esc key', () => {
    it('should exit the edit mode for the cell when pressing ESC', async () => {
      const firstCell = getContainerCell(grid.$.items, 1, 0);
      dblclick(firstCell._content);

      await sendKeys({ press: 'Escape' });
      expect(getCellEditor(firstCell)).to.be.not.ok;
    });

    it('should re-focus cell after exit edit mode on ESC', async () => {
      const firstCell = getContainerCell(grid.$.items, 1, 0);
      firstCell.focus();
      await sendKeys({ press: 'Enter' });

      const focusSpy = sinon.spy(firstCell, 'focus');
      const stopSpy = sinon.spy(grid, '_stopEdit');
      await sendKeys({ press: 'Escape' });

      expect(focusSpy.calledAfter(stopSpy)).to.be.true;
    });
  });

  describe('loading-editor', () => {
    beforeEach(() => {
      grid.toggleAttribute('loading-editor', true);
    });

    it('should not allow typing while the editor is loading', async () => {
      const firstCell = getContainerCell(grid.$.items, 0, 0);
      dblclick(firstCell._content);

      await sendKeys({ press: 'a' });
      await sendKeys({ press: 'Enter' });

      grid.toggleAttribute('loading-editor', false);

      expect(getContainerCellContent(grid.$.items, 0, 0).textContent).to.equal('0 foo');
    });

    it('should not allow keyboard interactions while the editor is loading', async () => {
      const firstCell = getContainerCell(grid.$.items, 0, 0);
      dblclick(firstCell._content);
      const spy = sinon.spy();

      const editor = getCellEditor(firstCell);
      editor.addEventListener('keydown', spy);

      await sendKeys({ press: 'ArrowDown' });

      expect(spy.called).to.be.false;
    });

    it('should not allow pointer events while the editor is loading', async () => {
      const firstCell = getContainerCell(grid.$.items, 0, 0);
      dblclick(firstCell._content);
      await nextFrame();
      const editor = getCellEditor(firstCell);
      expect(getComputedStyle(editor).pointerEvents).to.equal('none');
    });

    it('should hide cell content while the editor is loading', async () => {
      const firstCell = getContainerCell(grid.$.items, 0, 0);
      dblclick(firstCell._content);
      await nextFrame();
      const container = getContainerCellContent(grid.$.items, 0, 0);
      expect(getComputedStyle(container).opacity).to.equal('0');
    });

    it('should allow tabbing to another cell while the editor is loading', async () => {
      const firstCell = getContainerCell(grid.$.items, 0, 0);
      dblclick(firstCell._content);

      await sendKeys({ press: 'Tab' });
      const secondCellContent = getContainerCellContent(grid.$.items, 0, 1);
      expect(secondCellContent.contains(document.activeElement)).to.be.true;
    });

    it('should allow escaping from edit mode while the editor is loading', async () => {
      const firstCell = getContainerCell(grid.$.items, 0, 0);
      dblclick(firstCell._content);

      await sendKeys({ press: 'Escape' });
      expect(getContainerCellContent(grid.$.items, 0, 0).textContent).to.equal('0 foo');
    });

    it('should not fire event when tabbed through cells with slow editor', async () => {
      const itemPropertyChangedSpy = sinon.spy();
      grid.addEventListener('item-property-changed', itemPropertyChangedSpy);

      const column = grid.querySelector('vaadin-grid-pro-edit-column');

      // Custom editor with delayed operations
      column.editModeRenderer = (root, _, __) => {
        if (!root.firstElementChild) {
          const input = document.createElement('input');
          let actualValue = '';
          Object.defineProperty(input, 'value', {
            async get() {
              await aTimeout(100);
              return actualValue;
            },
            async set(v) {
              await aTimeout(100);
              actualValue = v;
            },
          });
          root.appendChild(input);
        }
      };

      const firstCell = getContainerCell(grid.$.items, 0, 0);
      dblclick(firstCell._content);

      await sendKeys({ press: 'Tab' });
      await sendKeys({ press: 'Tab' });
      await nextFrame();

      expect(itemPropertyChangedSpy.called).to.be.false;
    });
  });

  describe('updating cell', () => {
    it('should hide cell content while cell is updating', async () => {
      grid.cellPartNameGenerator = () => 'updating-cell';
      await nextFrame();
      const container = getContainerCellContent(grid.$.items, 0, 0);
      expect(getComputedStyle(container).opacity).to.equal('0');
    });

    it('should focus the focus button on click while cell is updating', async () => {
      // Render a focus button inside the cell, as on macOS. The mode must be set
      // before the column's cells are created, so add a new column with it.
      const column = document.createElement('vaadin-grid-pro-edit-column');
      column.path = 'name';
      column._focusButtonMode = true;
      grid.insertBefore(column, grid.firstElementChild);
      grid.cellPartNameGenerator = () => 'updating-cell';
      flushGrid(grid);
      grid._observer.flush();
      flushGrid(grid);
      await nextFrame();

      const cell = getContainerCell(grid.$.items, 0, 0);
      await sendMouseToElement({ type: 'click', element: cell });
      await resetMouse();
      expect(grid.shadowRoot.activeElement).to.equal(cell._focusButton);
    });
  });

  describe('clearCache on item-property-changed', () => {
    let grid;

    beforeEach(async () => {
      grid = fixtureSync(`
        <vaadin-grid-pro>
          <vaadin-grid-pro-edit-column path="name.first"></vaadin-grid-pro-edit-column>
          <vaadin-grid-pro-edit-column path="name.last"></vaadin-grid-pro-edit-column>
        </vaadin-grid-pro>
      `);

      const users = [
        { name: { first: 'Laura', last: 'Arnaud' } },
        { name: { first: 'Fabien', last: 'Le Gall' } },
        { name: { first: 'Ruben', last: 'Leclercq' } },
      ];

      grid.dataProvider = (params, callback) => {
        const items = users.slice(params.page * params.pageSize, (params.page + 1) * params.pageSize);
        queueMicrotask(() => callback(items, users.length));
      };

      grid.addEventListener('item-property-changed', () => {
        grid.clearCache();
      });

      await nextResize(grid);
      flushGrid(grid);
    });

    it('should not cause stack overflow when pressing Tab after editing a cell', async () => {
      // Double-click the first cell to enter edit mode
      const firstCell = getContainerCell(grid.$.items, 0, 0);
      dblclick(firstCell._content);
      await nextFrame();

      // Type a new value in the editor
      const editor = getCellEditor(firstCell);
      expect(editor).to.be.ok;
      editor.value = 'New Value';

      // Track _stopEdit calls to detect infinite recursion
      const stopEditSpy = sinon.spy(grid, '_stopEdit');

      // Press Tab to commit and move to the next cell
      // This should not cause "Maximum call stack size exceeded" error
      await sendKeys({ press: 'Tab' });
      await nextFrame();

      // If _stopEdit is called more than a few times, it indicates a recursion issue
      // Normal behavior should call it once or twice at most
      expect(stopEditSpy.callCount).to.be.lessThan(5);

      // Verify the second cell is now in edit mode
      const secondCell = getContainerCell(grid.$.items, 0, 1);
      expect(getCellEditor(secondCell)).to.be.ok;
    });

    it('should update the cell value when pressing Tab after editing', async () => {
      // Double-click the first cell to enter edit mode
      const firstCell = getContainerCell(grid.$.items, 0, 0);
      dblclick(firstCell._content);
      await nextFrame();

      // Type a new value in the editor
      const editor = getCellEditor(firstCell);
      expect(editor).to.be.ok;
      editor.value = 'New Value';

      // Press Tab to commit and move to the next cell
      await sendKeys({ press: 'Tab' });
      await nextFrame();

      // Verify the first cell value was updated
      const cellContent = getContainerCellContent(grid.$.items, 0, 0);
      expect(cellContent.textContent).to.equal('New Value');
    });
  });
});
