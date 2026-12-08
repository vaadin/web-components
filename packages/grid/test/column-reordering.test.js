import { expect } from '@vaadin/chai-plugins';
import { sendKeys } from '@vaadin/test-runner-commands';
import { aTimeout, fixtureSync, nextFrame } from '@vaadin/testing-helpers';
import sinon from 'sinon';
import './grid-test-styles.js';
import '../all-imports.js';
import { isTouch } from '@vaadin/component-base/src/browser-utils.js';
import {
  attributeRenderer,
  dragAndDropOver,
  dragOver,
  dragStart,
  flushGrid,
  getContainerCell,
  getPhysicalItems,
  getRowCells,
  getRows,
  infiniteDataProvider,
  makeMultiTouchEvent,
  makeSoloTouchEvent,
} from './helpers.js';

function getVisualCell(section, row, col) {
  let cell = Array.from(section.querySelectorAll('[part~="cell"]:not([part~="details-cell"])')).pop();
  if (section.id === 'footer') {
    cell = section.querySelector('[part~="cell"]');
  }
  const sectionRect = section.getBoundingClientRect();
  const sectionBorder = parseInt(section.style.borderTopWidth || 0);
  const cellWidth = cell.offsetWidth;
  const cellHeight = cell.offsetHeight;
  const x = sectionRect.left + col * cellWidth + cellWidth / 2;
  const y = sectionRect.top + sectionBorder + row * cellHeight + cellHeight / 2;
  const grid = section.parentNode.parentNode.parentNode.host;
  return grid._cellFromPoint(x, y);
}

function getVisualCellContent(section, row, col) {
  return getVisualCell(section, row, col)._content;
}

function getVisualHeaderCellContent(grid, row, col) {
  return getVisualCellContent(grid.$.header, row, col);
}

function getVisualColumnCellContents(grid, col) {
  const headerContent = getVisualCellContent(grid.$.header, getRows(grid.$.header).length - 1, col);
  const footerContent = getVisualCellContent(grid.$.footer, 0, col);
  const bodyContent = Array.from(grid.$.items.children).map((_row, rowIndex) =>
    getVisualCellContent(grid.$.items, rowIndex, col),
  );
  return bodyContent.concat(headerContent).concat(footerContent);
}

function expectVisualOrder(grid, order) {
  order.forEach((order, index) => {
    getVisualColumnCellContents(grid, index).forEach((content) => expect(parseInt(content.innerText)).to.equal(order));
  });
}

function getCellByCellContent(cellContent) {
  return cellContent.assignedSlot.parentNode;
}

describe('reordering simple grid', () => {
  let grid, headerContent;

  beforeEach(async () => {
    grid = fixtureSync(`
      <vaadin-grid style="width: 450px; height: 200px;" size="1" column-reordering-allowed>
        ${[1, 2, 3, 4].map((col) => {
          return `
            <vaadin-grid-column resizable index="${col}"></vaadin-grid-column>
          `;
        })}
      </vaadin-grid>
    `);

    grid.rowDetailsRenderer = (root) => {
      root.textContent = 'foo';
    };

    grid.querySelectorAll('vaadin-grid-column').forEach((col) => {
      col.headerRenderer = (root, column) => {
        root.innerHTML = `<span hidden>0</span><span>${column.getAttribute('index')}</span>`;
      };
      col.renderer = (root, column) => {
        root.textContent = column.getAttribute('index');
      };
      col.footerRenderer = (root, column) => {
        root.textContent = column.getAttribute('index');
      };
    });

    grid.dataProvider = infiniteDataProvider;
    flushGrid(grid);
    await aTimeout(0);
    const colCount = getRowCells(getRows(grid.$.header)[0]).length;
    headerContent = [];
    for (let i = 0; i < colCount; i++) {
      headerContent.push(getVisualHeaderCellContent(grid, 0, i));
    }
    flushGrid(grid);
  });

  it('should have initial visual order', () => {
    expectVisualOrder(grid, [1, 2, 3, 4]);
  });

  it('should indicate dragged cells', () => {
    dragStart(headerContent[0]);
    const cell = getCellByCellContent(headerContent[0]);
    expect(cell.getAttribute('reorder-status')).to.equal('dragging');
  });

  it('should add reorder-dragging to cells part attribute', () => {
    dragStart(headerContent[0]);
    const cell = getCellByCellContent(headerContent[0]);
    expect(cell.getAttribute('part')).to.contain('reorder-dragging-cell');
  });

  it('should clear reorder status on dragend', () => {
    dragAndDropOver(headerContent[0], headerContent[1]);
    const cell = getCellByCellContent(headerContent[0]);
    expect(cell.getAttribute('reorder-status')).to.equal('');
    expect(cell.getAttribute('part')).to.not.contain('reorder-dragging-cell');
    expect(grid.hasAttribute('reordering')).to.be.false;
  });

  it('should prevent text selection while reordering', () => {
    dragStart(headerContent[0]);
    const style = window.getComputedStyle(grid);
    const userSelect = style['user-select'] || style['-webkit-user-select'];
    expect(userSelect).to.equal('none');
  });

  it('should have a reorder ghost', () => {
    dragStart(headerContent[0]);
    expect(grid._reorderGhost.style.visibility).to.equal('visible');
  });

  it('should have header cell content', () => {
    dragStart(headerContent[0]);
    const ghost = grid._reorderGhost;
    expect(ghost.innerHTML).to.equal('1');
  });

  it('should not be accessible', () => {
    dragStart(headerContent[0]);

    const ghost = grid._reorderGhost;
    expect(window.getComputedStyle(ghost).pointerEvents).to.equal('none');
  });

  it('should position ghost', () => {
    const cellRect = getCellByCellContent(headerContent[1]).getBoundingClientRect();

    const ghost = grid._reorderGhost;
    dragOver(headerContent[0], headerContent[1]);

    const ghostRect = ghost.getBoundingClientRect();
    expect(ghostRect.left).to.be.closeTo(cellRect.left, 1);
    expect(ghostRect.top).to.be.closeTo(cellRect.top, 1);
  });

  it('should have the ghost visible again', () => {
    dragAndDropOver(headerContent[0], headerContent[1]);
    dragStart(headerContent[0]);
    expect(grid._reorderGhost.style.visibility).to.equal('visible');
  });

  it('should prevent contextmenu while reordering', () => {
    dragStart(headerContent[0]);
    const e = new CustomEvent('contextmenu', { cancelable: true, bubbles: true });
    headerContent[0].dispatchEvent(e);
    expect(e.defaultPrevented).to.be.true;
  });

  it('should prevent activating column resize while reordering', () => {
    const resize = getCellByCellContent(headerContent[0]).querySelector('[part~="resize-handle"]');
    dragOver(headerContent[0], resize);
    expect(window.getComputedStyle(resize).pointerEvents).to.equal('none');
  });

  it('should cancel touchmove', () => {
    dragStart(headerContent[0]);
    const e = makeSoloTouchEvent('touchmove', { x: 0, y: 0 }, headerContent[0]);
    expect(e.defaultPrevented).to.be.true;
  });

  it('should not cancel touchmove', () => {
    const e = makeSoloTouchEvent('touchmove', { x: 0, y: 0 }, headerContent[0]);
    expect(e.defaultPrevented).to.be.false;
  });

  it('should not cancel touchmove on resizer', () => {
    const e = makeSoloTouchEvent(
      'touchmove',
      { x: 0, y: 0 },
      getCellByCellContent(headerContent[0]).querySelector('[part~="resize-handle"]'),
    );
    expect(e.defaultPrevented).to.be.false;
  });

  it('should cancel reorder on contextmenu on desktop', () => {
    dragStart(headerContent[0]);

    const e = new CustomEvent('contextmenu', { cancelable: true, bubbles: true });
    headerContent[0].dispatchEvent(e);

    const cell = getCellByCellContent(headerContent[0]);
    expect(cell.getAttribute('reorder-status')).to.equal(!isTouch ? '' : 'dragging');
  });

  describe('touch gesture delay', () => {
    let clock;

    beforeEach(() => {
      clock = sinon.useFakeTimers();
    });

    afterEach(() => {
      clock.restore();
    });

    it('should start reordering after 300ms after touchstart', () => {
      const rect = headerContent[0].getBoundingClientRect();
      makeSoloTouchEvent('touchstart', { x: rect.left, y: rect.top }, headerContent[0]);
      clock.tick(500);
      expect(grid.hasAttribute('reordering')).to.be.true;
    });

    it('should not start reordering after 300ms after touchend', () => {
      const rect = headerContent[0].getBoundingClientRect();
      makeSoloTouchEvent('touchstart', { x: rect.left, y: rect.top }, headerContent[0]);
      makeSoloTouchEvent('touchend', { x: 0, y: 0 }, headerContent[0]);
      clock.tick(500);
      expect(grid.hasAttribute('reordering')).to.be.false;
    });
  });

  describe('multi-touch', () => {
    let clock;

    beforeEach(() => {
      clock = sinon.useFakeTimers();
    });

    afterEach(() => {
      clock.restore();
    });

    it('should not start reordering on multi-touch touchstart', () => {
      const rect = headerContent[0].getBoundingClientRect();
      makeMultiTouchEvent(
        'touchstart',
        [
          { x: rect.left, y: rect.top },
          { x: rect.left + 100, y: rect.top + 100 },
        ],
        headerContent[0],
      );
      clock.tick(500);
      expect(grid.hasAttribute('reordering')).to.be.false;
    });

    it('should cancel pending reorder when second finger arrives', () => {
      const rect = headerContent[0].getBoundingClientRect();
      // First finger starts
      makeSoloTouchEvent('touchstart', { x: rect.left, y: rect.top }, headerContent[0]);
      // Second finger arrives before 100ms timeout
      makeMultiTouchEvent(
        'touchstart',
        [
          { x: rect.left, y: rect.top },
          { x: rect.left + 100, y: rect.top + 100 },
        ],
        headerContent[0],
      );
      clock.tick(500);
      expect(grid.hasAttribute('reordering')).to.be.false;
    });

    it('should cancel active reorder when multi-touch move detected', () => {
      const rect = headerContent[0].getBoundingClientRect();
      // Start reorder via touch
      makeSoloTouchEvent('touchstart', { x: rect.left, y: rect.top }, headerContent[0]);
      clock.tick(500);
      expect(grid.hasAttribute('reordering')).to.be.true;

      // Multi-touch move cancels the reorder
      makeMultiTouchEvent(
        'touchmove',
        [
          { x: rect.left + 10, y: rect.top },
          { x: rect.left + 110, y: rect.top + 100 },
        ],
        headerContent[0],
      );
      expect(grid.hasAttribute('reordering')).to.be.false;
    });
  });

  it('should not start reordering on resize handle move', () => {
    const handle = getCellByCellContent(headerContent[0]).querySelector('[part~="resize-handle"]');
    dragStart(handle);
    expect(grid.hasAttribute('reordering')).to.be.false;
  });

  it('should not start reordering on grid with no reorder allowed', () => {
    grid.columnReorderingAllowed = false;
    dragStart(headerContent[0]);
    expect(grid.hasAttribute('reordering')).to.be.false;
  });

  describe('basic reordering', () => {
    it('should reorder the columns', () => {
      dragAndDropOver(headerContent[0], headerContent[1]);
      expectVisualOrder(grid, [2, 1]);
    });

    it('should use the visual order for cells of newly created rows', () => {
      dragAndDropOver(headerContent[0], headerContent[1]);
      const initialRowCount = getPhysicalItems(grid).length;

      // Grow the grid so that the virtualizer creates and initializes new rows
      grid.size = 2;
      expect(getPhysicalItems(grid).length).to.be.above(initialRowCount);

      expectVisualOrder(grid, [2, 1]);
    });

    it('should allow dropping over body cell of another column', () => {
      dragAndDropOver(headerContent[0], getVisualCellContent(grid.$.items, 0, 1));
      expectVisualOrder(grid, [2, 1]);
    });

    it('should reorder the columns while dragging', () => {
      dragOver(headerContent[0], headerContent[1]);
      expectVisualOrder(grid, [2, 1]);
    });

    it('should update reorder status on the cells while dragging', () => {
      dragOver(headerContent[0], headerContent[1]);
      const cell = getCellByCellContent(headerContent[1]);
      expect(cell.getAttribute('reorder-status')).to.contain('allowed');
      expect(cell.getAttribute('part')).to.contain('reorder-allowed-cell');
    });

    it('should reorder multiple columns while dragging', () => {
      // Start column order [1, 2, 3, 4]

      // Drag column 1 on top of column 2. Expected order [2, 1, 3, 4]
      dragOver(headerContent[0], headerContent[1]);
      // Keep dragging the column all the way over to the last column. Expected order [2, 3, 4, 1]
      dragOver(headerContent[0], headerContent[3]);
      flushGrid(grid);
      expectVisualOrder(grid, [2, 3, 4, 1]);
    });

    it('should shift columns in between when dragged as last', () => {
      // Start column order [1, 2, 3, 4]

      // Drag column 2 all the way over to the last column. Expected order [1, 3, 4, 2]
      dragOver(headerContent[1], headerContent[3]);
      flushGrid(grid);
      expectVisualOrder(grid, [1, 3, 4, 2]);
    });

    it('should shift columns in between when dragged as first', () => {
      // Start column order [1, 2, 3, 4]

      // Drag column 3 over the very first column. Expected order [3, 1, 2, 4]
      dragOver(headerContent[2], headerContent[0]);
      flushGrid(grid);
      expectVisualOrder(grid, [3, 1, 2, 4]);
    });

    it('should set order to new column', async () => {
      dragAndDropOver(headerContent[0], headerContent[1]);
      const col = document.createElement('vaadin-grid-column');
      grid.appendChild(col);
      await nextFrame();
      expect(col._order).to.equal(50000000);
    });

    it('should fire `column-reorder` event with columns', () => {
      const spy = sinon.spy();
      grid.addEventListener('column-reorder', spy);
      dragAndDropOver(headerContent[0], headerContent[1]);
      expect(spy.calledOnce).to.be.true;
      const e = spy.firstCall.args[0];
      expect(e.detail.columns.map((column) => column.getAttribute('index'))).to.eql(['2', '1', '3', '4']);
    });

    it('should fire `column-reorder` event with hidden columns in allColumns', () => {
      grid.querySelector('[index="3"]').hidden = true;
      const spy = sinon.spy();
      grid.addEventListener('column-reorder', spy);
      dragAndDropOver(headerContent[0], headerContent[1]);
      const { columns, allColumns } = spy.firstCall.args[0].detail;
      expect(columns.map((column) => column.getAttribute('index'))).to.eql(['2', '1', '4']);
      expect(allColumns.map((column) => column.getAttribute('index'))).to.eql(['2', '1', '3', '4']);
    });

    describe('moving on behalf of the user', () => {
      let columns;

      beforeEach(() => {
        columns = [...grid.querySelectorAll('vaadin-grid-column')];
      });

      it('should move the column towards the end', async () => {
        grid._moveColumn(columns[0], 1);
        await nextFrame();
        expectVisualOrder(grid, [2, 1, 3, 4]);
      });

      it('should move the column towards the start', async () => {
        grid._moveColumn(columns[3], -1);
        await nextFrame();
        expectVisualOrder(grid, [1, 2, 4, 3]);
      });

      it('should fire `column-reorder` event when moving the column', () => {
        const spy = sinon.spy();
        grid.addEventListener('column-reorder', spy);
        grid._moveColumn(columns[0], 1);
        expect(spy.calledOnce).to.be.true;
        const { allColumns } = spy.firstCall.args[0].detail;
        expect(allColumns.map((column) => column.getAttribute('index'))).to.eql(['2', '1', '3', '4']);
      });

      it('should move the column past a hidden column', () => {
        columns[1].hidden = true;
        const spy = sinon.spy();
        grid.addEventListener('column-reorder', spy);
        grid._moveColumn(columns[0], 1);
        const { allColumns } = spy.firstCall.args[0].detail;
        expect(allColumns.map((column) => column.getAttribute('index'))).to.eql(['2', '1', '3', '4']);
      });

      it('should not move the first column towards the start', () => {
        const spy = sinon.spy();
        grid.addEventListener('column-reorder', spy);
        expect(grid._canMoveColumn(columns[0], -1)).to.be.false;
        grid._moveColumn(columns[0], -1);
        expect(spy.called).to.be.false;
      });

      it('should not move the last column towards the end', () => {
        expect(grid._canMoveColumn(columns[3], 1)).to.be.false;
      });

      it('should not move the column when reordering is not allowed', () => {
        grid.columnReorderingAllowed = false;
        const spy = sinon.spy();
        grid.addEventListener('column-reorder', spy);
        expect(grid._canMoveColumn(columns[0], 1)).to.be.false;
        grid._moveColumn(columns[0], 1);
        expect(spy.called).to.be.false;
      });

      it('should not move the column past a frozen column', () => {
        columns[0].frozen = true;
        expect(grid._canMoveColumn(columns[1], -1)).to.be.false;
        expect(grid._canMoveColumn(columns[1], 1)).to.be.true;
      });
    });

    it('should restore cell order to match column DOM order when _resetColumnOrder is called', () => {
      // Drag the first column over the last column so cells are reordered to [2, 3, 4, 1]
      dragOver(headerContent[0], headerContent[3]);
      flushGrid(grid);
      expectVisualOrder(grid, [2, 3, 4, 1]);

      // Simulate the Flow component calling _resetColumnOrder to restore the order of cells
      // to match the DOM order of the <vaadin-grid-column> elements, which hasn't changed.
      grid._resetColumnOrder();
      flushGrid(grid);
      expectVisualOrder(grid, [1, 2, 3, 4]);
    });

    it('should skip DOM work in _resetColumnOrder when cells already match DOM order', () => {
      const spy = sinon.spy(grid, '_renderColumnTree');
      grid._resetColumnOrder();
      flushGrid(grid);
      expect(spy.called).to.be.false;
    });

    describe('focus button mode', () => {
      beforeEach(() => {
        grid = fixtureSync(`
          <vaadin-grid column-reordering-allowed>
            <vaadin-grid-column path="name"></vaadin-grid-column>
            <vaadin-grid-column path="age"></vaadin-grid-column>
          </vaadin-grid>
        `);
        grid.querySelectorAll('vaadin-grid-column').forEach((col) => {
          col._focusButtonMode = true;
        });
        grid.items = [
          { name: 'John', age: 30 },
          { name: 'Ringo', age: 40 },
        ];
        flushGrid(grid);
        headerContent = [
          getContainerCell(grid.$.header, 0, 0)._content,
          getContainerCell(grid.$.header, 0, 1)._content,
        ];
      });

      it('should allow dropping over header cell of another column', () => {
        dragAndDropOver(headerContent[0], headerContent[1]);
        expect(getVisualHeaderCellContent(grid, 0, 0).innerText).to.be.equal('Age');
        expect(getVisualHeaderCellContent(grid, 0, 1).innerText).to.be.equal('Name');
      });

      it('should allow dropping over body cell of another column', () => {
        dragAndDropOver(headerContent[0], getVisualCellContent(grid.$.items, 0, 1));
        expect(getVisualHeaderCellContent(grid, 0, 0).innerText).to.be.equal('Age');
        expect(getVisualHeaderCellContent(grid, 0, 1).innerText).to.be.equal('Name');
      });
    });

    describe('hidden columns', () => {
      beforeEach(() => {
        grid = fixtureSync(`
          <vaadin-grid column-reordering-allowed>
            <vaadin-grid-column id="col1" header="Col1"></vaadin-grid-column>
            <vaadin-grid-column id="col2" header="Col2" hidden></vaadin-grid-column>
            <vaadin-grid-column id="col3" header="Col3"></vaadin-grid-column>
          </vaadin-grid>
        `);

        grid.querySelectorAll('vaadin-grid-column').forEach((col) => {
          col.renderer = (root, column) => {
            root.textContent = column.id;
          };
        });

        grid.items = [{ name: 'foo' }];
        flushGrid(grid);

        headerContent = [getVisualHeaderCellContent(grid, 0, 0), getVisualHeaderCellContent(grid, 0, 1)];
      });

      it('should reorder columns correctly when a hidden column exists between them', () => {
        // Initial visual order: Col1, Col3 (Col2 is hidden)
        expect(getVisualHeaderCellContent(grid, 0, 0).innerText).to.equal('Col1');
        expect(getVisualHeaderCellContent(grid, 0, 1).innerText).to.equal('Col3');

        // Drag Col1 over Col3
        dragAndDropOver(headerContent[0], headerContent[1]);
        flushGrid(grid);

        // Visual order should now be: Col3, Col1
        expect(getVisualHeaderCellContent(grid, 0, 0).innerText).to.equal('Col3');
        expect(getVisualHeaderCellContent(grid, 0, 1).innerText).to.equal('Col1');

        // Body cells should also be in the new visual order
        const firstBodyCell = getContainerCell(grid.$.items, 0, 0);
        const secondBodyCell = getContainerCell(grid.$.items, 0, 1);
        expect(firstBodyCell._content.textContent).to.equal('col3');
        expect(secondBodyCell._content.textContent).to.equal('col1');
      });

      it('should reorder correctly when a column is shown after reorder', async () => {
        // Drag Col1 over Col3
        dragAndDropOver(headerContent[0], headerContent[1]);
        flushGrid(grid);

        // Show the hidden column
        grid.querySelector('#col2').hidden = false;
        flushGrid(grid);
        await aTimeout(0);

        // Visual order should be: Col3, Col2, Col1
        expect(getVisualHeaderCellContent(grid, 0, 0).innerText).to.equal('Col3');
        expect(getVisualHeaderCellContent(grid, 0, 1).innerText).to.equal('Col2');
        expect(getVisualHeaderCellContent(grid, 0, 2).innerText).to.equal('Col1');
      });
    });

    describe('tab navigation', () => {
      beforeEach(() => {
        grid = fixtureSync(`
          <vaadin-grid column-reordering-allowed>
            <vaadin-grid-column id="col1" header="Col1"></vaadin-grid-column>
            <vaadin-grid-column id="col2" header="Col2"></vaadin-grid-column>
            <vaadin-grid-column id="col3" header="Col3"></vaadin-grid-column>
          </vaadin-grid>
        `);

        grid.querySelectorAll('vaadin-grid-column').forEach((col) => {
          col.renderer = (root, column) => {
            root.innerHTML = `<input id="input-${column.id}">`;
          };
        });

        grid.items = [{ name: 'foo' }];
        flushGrid(grid);

        // Use visual cell content lookup like other tests do
        headerContent = [getVisualHeaderCellContent(grid, 0, 0), getVisualHeaderCellContent(grid, 0, 1)];
      });

      it('should tab through focusable elements in visual order after reordering', async () => {
        // Initial order: col1, col2, col3
        // Drag col1 over col2 -> new order: col2, col1, col3
        dragAndDropOver(headerContent[0], headerContent[1]);
        flushGrid(grid);

        // Focus first input and tab through
        grid.querySelector('#input-col2').focus();
        expect(document.activeElement.id).to.equal('input-col2');
        await sendKeys({ press: 'Tab' });
        expect(document.activeElement.id).to.equal('input-col1');
        await sendKeys({ press: 'Tab' });
        expect(document.activeElement.id).to.equal('input-col3');
      });

      it('should shift+tab through focusable elements in reverse visual order after reordering', async () => {
        // Initial order: col1, col2, col3
        // Drag col1 over col2 -> new order: col2, col1, col3
        dragAndDropOver(headerContent[0], headerContent[1]);
        flushGrid(grid);

        // Focus last input and shift+tab back
        grid.querySelector('#input-col3').focus();
        expect(document.activeElement.id).to.equal('input-col3');
        await sendKeys({ press: 'Shift+Tab' });
        expect(document.activeElement.id).to.equal('input-col1');
        await sendKeys({ press: 'Shift+Tab' });
        expect(document.activeElement.id).to.equal('input-col2');
      });
    });

    describe('arrow key navigation', () => {
      beforeEach(() => {
        grid = fixtureSync(`
          <vaadin-grid column-reordering-allowed>
            <vaadin-grid-column id="col1" header="Col1"></vaadin-grid-column>
            <vaadin-grid-column id="col2" header="Col2"></vaadin-grid-column>
            <vaadin-grid-column id="col3" header="Col3"></vaadin-grid-column>
          </vaadin-grid>
        `);

        grid.querySelectorAll('vaadin-grid-column').forEach((col) => {
          col.renderer = (root, column) => {
            root.textContent = column.id;
          };
        });

        grid.items = [{ name: 'foo' }, { name: 'bar' }];
        flushGrid(grid);

        headerContent = [getVisualHeaderCellContent(grid, 0, 0), getVisualHeaderCellContent(grid, 0, 1)];
      });

      it('should navigate cells with arrow keys in visual order after reordering', async () => {
        // Initial order: col1, col2, col3
        // Drag col1 over col2 -> new order: col2, col1, col3
        dragAndDropOver(headerContent[0], headerContent[1]);
        flushGrid(grid);

        // Focus the first body cell (visually col2 after reorder)
        const firstCell = getContainerCell(grid.$.items, 0, 0);
        firstCell.focus();

        // Navigate right - should go to col1 (visually second)
        await sendKeys({ press: 'ArrowRight' });
        const secondCell = getContainerCell(grid.$.items, 0, 1);
        expect(grid.shadowRoot.activeElement).to.equal(secondCell);

        // Navigate right again - should go to col3 (visually third)
        await sendKeys({ press: 'ArrowRight' });
        const thirdCell = getContainerCell(grid.$.items, 0, 2);
        expect(grid.shadowRoot.activeElement).to.equal(thirdCell);
      });

      it('should navigate header cells with arrow keys in visual order after reordering', async () => {
        // Initial order: col1, col2, col3
        // Drag col1 over col2 -> new order: col2, col1, col3
        dragAndDropOver(headerContent[0], headerContent[1]);
        flushGrid(grid);

        // Focus the first header cell (visually col2 after reorder)
        const firstHeaderCell = getContainerCell(grid.$.header, 0, 0);
        firstHeaderCell.focus();

        // Navigate right - should go to col1 header (visually second)
        await sendKeys({ press: 'ArrowRight' });
        const secondHeaderCell = getContainerCell(grid.$.header, 0, 1);
        expect(grid.shadowRoot.activeElement).to.equal(secondHeaderCell);

        // Navigate right again - should go to col3 header (visually third)
        await sendKeys({ press: 'ArrowRight' });
        const thirdHeaderCell = getContainerCell(grid.$.header, 0, 2);
        expect(grid.shadowRoot.activeElement).to.equal(thirdHeaderCell);
      });

      it('should navigate header cells vertically in column groups with arrow keys after reordering', async () => {
        grid.hidden = true;
        // Create a grid with column groups
        grid = fixtureSync(`
          <vaadin-grid column-reordering-allowed>
            <vaadin-grid-column-group header="Group Outer 1">
              <vaadin-grid-column-group header="Group 1">
                <vaadin-grid-column id="col1" header="Col1"></vaadin-grid-column>
                <vaadin-grid-column id="col2" header="Col2"></vaadin-grid-column>
              </vaadin-grid-column-group>
            </vaadin-grid-column-group>

            <vaadin-grid-column-group header="Group Outer 2">
              <vaadin-grid-column-group header="Group 2">
                <vaadin-grid-column id="col3" header="Col3"></vaadin-grid-column>
                <vaadin-grid-column id="col4" header="Col4"></vaadin-grid-column>
              </vaadin-grid-column-group>
            </vaadin-grid-column-group>
          </vaadin-grid>
        `);

        flushGrid(grid);
        await aTimeout(0);

        // Reorder the parent groups
        const col1HeaderCell = getVisualCell(grid.$.header, 0, 0);
        const col2HeaderCell = getVisualCell(grid.$.header, 0, 2);
        expect(col1HeaderCell._content.textContent).to.equal('Group Outer 1');
        expect(col2HeaderCell._content.textContent).to.equal('Group Outer 2');

        dragAndDropOver(col1HeaderCell, col2HeaderCell);
        flushGrid(grid);

        col1HeaderCell.focus();

        await sendKeys({ press: 'ArrowDown' });
        expect(grid.shadowRoot.activeElement).to.equal(getVisualCell(grid.$.header, 1, 2));

        await sendKeys({ press: 'ArrowDown' });
        expect(grid.shadowRoot.activeElement).to.equal(getVisualCell(grid.$.header, 2, 2));
      });
    });
  });

  describe('freezing on behalf of the user', () => {
    let columns, freezeSpy, reorderSpy;

    function getOrder() {
      return grid._getChildColumnsInOrder().map((column) => Number(column.getAttribute('index')));
    }

    beforeEach(() => {
      columns = [...grid.querySelectorAll('vaadin-grid-column')];
      columns.forEach((column) => {
        column.freezable = true;
      });
      freezeSpy = sinon.spy();
      reorderSpy = sinon.spy();
      grid.addEventListener('column-freeze', freezeSpy);
      grid.addEventListener('column-reorder', reorderSpy);
    });

    it('should freeze the column to the start and move it first', async () => {
      grid._freezeColumn(columns[2], 'start');
      await nextFrame();
      expect(columns[2].frozen).to.be.true;
      expect(getOrder()).to.eql([3, 1, 2, 4]);
      expectVisualOrder(grid, [3, 1, 2, 4]);
    });

    it('should move the column after the columns that are frozen to the start', () => {
      grid._freezeColumn(columns[3], 'start');
      grid._freezeColumn(columns[2], 'start');
      expect(getOrder()).to.eql([4, 3, 1, 2]);
    });

    it('should freeze the column to the end and move it last', async () => {
      grid._freezeColumn(columns[1], 'end');
      await nextFrame();
      expect(columns[1].frozenToEnd).to.be.true;
      expect(getOrder()).to.eql([1, 3, 4, 2]);
      expectVisualOrder(grid, [1, 3, 4, 2]);
    });

    it('should move the column before the columns that are frozen to the end', () => {
      grid._freezeColumn(columns[0], 'end');
      grid._freezeColumn(columns[1], 'end');
      expect(getOrder()).to.eql([3, 4, 2, 1]);
    });

    it('should unfreeze the column and move it after the columns frozen to the start', () => {
      grid._freezeColumn(columns[0], 'start');
      grid._freezeColumn(columns[1], 'start');
      grid._freezeColumn(columns[0], null);
      expect(columns[0].frozen).to.be.false;
      expect(getOrder()).to.eql([2, 1, 3, 4]);
    });

    it('should unfreeze the column and move it before the columns frozen to the end', () => {
      grid._freezeColumn(columns[3], 'end');
      grid._freezeColumn(columns[2], 'end');
      grid._freezeColumn(columns[3], null);
      expect(columns[3].frozenToEnd).to.be.false;
      expect(getOrder()).to.eql([1, 2, 4, 3]);
    });

    it('should move the column from the start to the end', () => {
      grid._freezeColumn(columns[0], 'start');
      grid._freezeColumn(columns[0], 'end');
      expect(columns[0].frozen).to.be.false;
      expect(columns[0].frozenToEnd).to.be.true;
      expect(getOrder()).to.eql([2, 3, 4, 1]);
    });

    it('should fire `column-freeze` and `column-reorder` events', () => {
      grid._freezeColumn(columns[2], 'start');
      expect(freezeSpy.calledOnce).to.be.true;
      expect(freezeSpy.firstCall.args[0].detail.column).to.equal(columns[2]);
      expect(reorderSpy.calledOnce).to.be.true;
      expect(reorderSpy.firstCall.args[0].detail.allColumns).to.eql([columns[2], columns[0], columns[1], columns[3]]);
    });

    it('should not fire `column-reorder` event when the column does not move', () => {
      grid._freezeColumn(columns[0], 'start');
      expect(freezeSpy.calledOnce).to.be.true;
      expect(reorderSpy.called).to.be.false;
    });

    it('should not fire `column-freeze` event when the state does not change', () => {
      grid._freezeColumn(columns[0], null);
      expect(freezeSpy.called).to.be.false;
    });

    it('should not freeze a column that is not freezable', () => {
      columns[2].freezable = false;
      expect(grid._canFreezeColumn(columns[2])).to.be.false;
      grid._freezeColumn(columns[2], 'start');
      expect(columns[2].frozen).to.be.false;
      expect(freezeSpy.called).to.be.false;
    });
  });

  describe('frozen columns', () => {
    beforeEach(() => {
      const columns = grid.querySelectorAll('vaadin-grid-column');
      columns[0].frozen = true;
      columns[1].frozen = true;
    });

    it('should allow reordering frozen columns', () => {
      dragAndDropOver(headerContent[0], headerContent[1]);
      expectVisualOrder(grid, [2, 1]);
    });

    it('should not allow reordering frozen and non-frozen columns', () => {
      dragAndDropOver(headerContent[1], headerContent[2]);
      expectVisualOrder(grid, [1, 2, 3, 4]);
    });

    it('should not allow reordering non-frozen and frozen columns', () => {
      dragAndDropOver(headerContent[3], headerContent[0]);
      expectVisualOrder(grid, [1, 2, 3, 4]);
    });

    it('should update last-frozen while dragging', () => {
      const cell = getCellByCellContent(headerContent[0]);
      expect(cell.hasAttribute('last-frozen')).to.be.false;
      dragOver(headerContent[0], headerContent[1]);
      flushGrid(grid);
      expect(cell.hasAttribute('last-frozen')).to.be.true;
    });

    it('should not start reordering on frozen column resize handle move', () => {
      const handle = getCellByCellContent(headerContent[0]).querySelector('[part~="resize-handle"]');
      const cell = getCellByCellContent(headerContent[1]);
      dragOver(handle, cell);
      expect(grid.hasAttribute('reordering')).to.be.false;
    });
  });

  describe('columns frozen to end', () => {
    beforeEach(() => {
      const columns = grid.querySelectorAll('vaadin-grid-column');
      columns[2].frozenToEnd = true;
      columns[3].frozenToEnd = true;
    });

    it('should allow reordering columns frozen to end', () => {
      dragAndDropOver(headerContent[3], headerContent[2]);
      expectVisualOrder(grid, [1, 2, 4, 3]);
    });

    it('should not allow reordering frozen to end and non-frozen columns', () => {
      dragAndDropOver(headerContent[2], headerContent[1]);
      expectVisualOrder(grid, [1, 2, 3, 4]);
    });

    it('should not allow reordering non-frozen and frozen to end columns', () => {
      dragAndDropOver(headerContent[1], headerContent[2]);
      expectVisualOrder(grid, [1, 2, 3, 4]);
    });

    it('should update first-frozen-to-end while dragging', () => {
      const cell = getCellByCellContent(headerContent[3]);
      expect(cell.hasAttribute('first-frozen-to-end')).to.be.false;
      dragOver(headerContent[3], headerContent[2]);
      flushGrid(grid);
      expect(cell.hasAttribute('first-frozen-to-end')).to.be.true;
    });

    it('should not start reordering on frozen column resize handle move', () => {
      const handle = getCellByCellContent(headerContent[2]).querySelector('[part~="resize-handle"]');
      const cell = getCellByCellContent(headerContent[3]);
      dragOver(handle, cell);
      expect(grid.hasAttribute('reordering')).to.be.false;
    });
  });
});

describe('reordering grid with columns groups', () => {
  let grid;

  beforeEach(async () => {
    grid = fixtureSync(`
      <vaadin-grid style="width: 800px; height: 200px;" size="1" column-reordering-allowed>
        ${[1, 2, 3].map((colgroup) => {
          return `
            <vaadin-grid-column-group header="${colgroup}" footer="${colgroup}">
              ${[1, 2].map((col) => {
                return `
                  <vaadin-grid-column header="${colgroup}${col}" footer="${colgroup}${col}" prefix="${colgroup}${col}"></vaadin-grid-column>
                `;
              })}
            </vaadin-grid-column-group>
          `;
        })}
      </vaadin-grid>
    `);

    grid.querySelectorAll('vaadin-grid-column-group').forEach((group) => {
      group.footerRenderer = attributeRenderer('footer');
    });

    grid.querySelectorAll('vaadin-grid-column').forEach((column) => {
      column.footerRenderer = attributeRenderer('footer');
      column.renderer = attributeRenderer('prefix');
    });

    grid.dataProvider = infiniteDataProvider;
    flushGrid(grid);
    await nextFrame();
    await aTimeout(0);
  });

  it('should have initial visual order', () => {
    expectVisualOrder(grid, [11, 12, 21, 22]);
  });

  it('should reorder the sub-columns', () => {
    dragAndDropOver(getVisualHeaderCellContent(grid, 1, 0), getVisualHeaderCellContent(grid, 1, 1));
    expectVisualOrder(grid, [12, 11]);
  });

  it('should not allow dragging columns between groups', () => {
    dragAndDropOver(getVisualHeaderCellContent(grid, 1, 1), getVisualHeaderCellContent(grid, 1, 2));
    expectVisualOrder(grid, [11, 12, 21, 22]);
  });

  it('should reorder the groups', () => {
    dragAndDropOver(getVisualHeaderCellContent(grid, 0, 0), getVisualHeaderCellContent(grid, 0, 3));
    const firstGroupCell = getVisualHeaderCellContent(grid, 0, 0);
    expect(firstGroupCell.innerText).to.equal('2');
    expectVisualOrder(grid, [21, 22, 11, 12]);
  });

  it('should reorder all the groups', () => {
    // Start order
    // [1,      2,      3     ] <- groups
    // [11, 12, 21, 22, 31, 32] <- columns

    // Drag the first group over the last group
    dragAndDropOver(getVisualHeaderCellContent(grid, 0, 0), getVisualHeaderCellContent(grid, 0, 5));

    // Expected order
    // [2,      3,      1     ] <- groups
    // [21, 22, 31, 32, 11, 12] <- columns
    expectVisualOrder(grid, [21, 22, 31, 32, 11, 12]);
  });

  it('should allow dropping group over other groups column header', () => {
    dragAndDropOver(getVisualHeaderCellContent(grid, 0, 0), getVisualHeaderCellContent(grid, 1, 3));
    expectVisualOrder(grid, [21, 22, 11, 12]);
  });

  it('should allow dropping group over body cell of another group', () => {
    dragAndDropOver(getVisualHeaderCellContent(grid, 0, 0), getVisualCellContent(grid.$.items, 0, 3));
    expectVisualOrder(grid, [21, 22, 11, 12]);
  });

  it('should maintain order of child columns on parent reorder', () => {
    dragAndDropOver(getVisualHeaderCellContent(grid, 1, 0), getVisualHeaderCellContent(grid, 1, 1));
    dragAndDropOver(getVisualHeaderCellContent(grid, 0, 0), getVisualHeaderCellContent(grid, 0, 3));
    expectVisualOrder(grid, [21, 22, 12, 11]);
  });

  describe('freezing on behalf of the user', () => {
    let group, groupColumns;

    beforeEach(() => {
      group = grid.querySelectorAll('vaadin-grid-column-group')[1];
      groupColumns = [...group.querySelectorAll('vaadin-grid-column')];
      groupColumns.forEach((column) => {
        column.freezable = true;
      });
    });

    it('should freeze the columns of the group', async () => {
      grid._freezeColumn(group, 'start');
      await nextFrame();
      expect(groupColumns.map((column) => column.frozen)).to.eql([true, true]);
      expectVisualOrder(grid, [21, 22, 11, 12]);
    });

    it('should unfreeze the columns of the group', () => {
      grid._freezeColumn(group, 'start');
      grid._freezeColumn(group, null);
      expect(group.frozen).to.be.false;
      expect(groupColumns.map((column) => column.frozen)).to.eql([false, false]);
    });

    it('should move the columns of the group from the start to the end', () => {
      grid._freezeColumn(group, 'start');
      grid._freezeColumn(group, 'end');
      expect(groupColumns.map((column) => column.frozen)).to.eql([false, false]);
      expect(groupColumns.map((column) => column.frozenToEnd)).to.eql([true, true]);
    });

    it('should not freeze a group with a column that is not freezable', () => {
      groupColumns[1].freezable = false;
      grid._freezeColumn(group, 'start');
      expect(group.frozen).to.be.false;
    });
  });

  describe('physical reordering', () => {
    let groups;

    beforeEach(() => {
      groups = Array.from(grid.querySelectorAll('vaadin-grid-column-group'));
    });

    it('should reflect the physically reordered columns order', () => {
      grid.insertBefore(groups[1], groups[0]);
      flushGrid(grid);
      expectVisualOrder(grid, [21, 22, 11, 12]);
    });

    it('should reflect the physically reordered child columns order', async () => {
      const columns = groups[0].querySelectorAll('vaadin-grid-column');
      groups[0].insertBefore(columns[1], columns[0]);
      await nextFrame();
      flushGrid(grid);
      expectVisualOrder(grid, [12, 11, 21, 22]);
    });

    it('should reset drag orders on physical order', async () => {
      dragAndDropOver(getVisualHeaderCellContent(grid, 1, 2), getVisualHeaderCellContent(grid, 1, 3));
      expectVisualOrder(grid, [11, 12, 22, 21]);
      const columns = groups[0].querySelectorAll('vaadin-grid-column');

      groups[0].insertBefore(columns[1], columns[0]);
      await nextFrame();
      flushGrid(grid);
      expectVisualOrder(grid, [12, 11, 21, 22]);
    });
  });
});

describe('reordering grid with different column widths', () => {
  let grid, headerContent0, headerContent1, content0rect, content1rect;

  beforeEach(async () => {
    grid = fixtureSync(`
      <vaadin-grid style="width: 400px; height: 200px;" size="1" column-reordering-allowed>
        <vaadin-grid-column width="50px" flex-grow="0" header="1"></vaadin-grid-column>
        <vaadin-grid-column width="100px" flex-grow="0" header="2"></vaadin-grid-column>
      </vaadin-grid>
    `);
    grid.dataProvider = infiniteDataProvider;
    flushGrid(grid);
    await aTimeout(0);
    headerContent0 = getContainerCell(grid.$.header, 0, 0);
    headerContent1 = getContainerCell(grid.$.header, 0, 1);
    content0rect = headerContent0.getBoundingClientRect();
    content1rect = headerContent1.getBoundingClientRect();
  });

  it('should not reorder', () => {
    dragOver(headerContent0, headerContent1, content1rect.right - content0rect.width);
    expect(headerContent1.getBoundingClientRect().left).to.equal(content1rect.left);
  });

  it('should reorder', () => {
    dragOver(headerContent0, headerContent1, content1rect.right - content0rect.width + 1);
    expect(headerContent1.getBoundingClientRect().left).not.to.equal(content1rect.left);
  });
});

describe('large column group', () => {
  let grid;

  beforeEach(async () => {
    grid = fixtureSync(`
      <vaadin-grid style="width: 400px; height: 200px;" size="1" column-reordering-allowed>
        <vaadin-grid-column-group>
          ${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((col) => {
            return `
              <vaadin-grid-column width="10px" header="${col}" footer="${col}" prefix="${col}"></vaadin-grid-column>
            `;
          })}
        </vaadin-grid-column-group>

        <vaadin-grid-column width="10px" header="12" footer="12" prefix="12"></vaadin-grid-column>
      </vaadin-grid>
    `);

    grid.querySelectorAll('vaadin-grid-column').forEach((col) => {
      col.renderer = attributeRenderer('prefix');
      col.footerRenderer = attributeRenderer('footer');
    });

    grid.dataProvider = infiniteDataProvider;
    flushGrid(grid);
    await aTimeout(0);
  });

  it('should support over 10 child-columns in a group', () => {
    expectVisualOrder(grid, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
  });
});

describe('reordering with draggable contents', () => {
  let grid, visualColumnCellContents;

  beforeEach(async () => {
    grid = fixtureSync(`
      <vaadin-grid style="width: 400px; height: 200px;" size="1" column-reordering-allowed>
        ${[1, 2].map((col) => {
          return `
            <vaadin-grid-column resizable index=${col}></vaadin-grid-column>
          `;
        })}
      </vaadin-grid>
    `);

    grid.querySelectorAll('vaadin-grid-column').forEach((col) => {
      const renderer = (root) => {
        root.innerHTML = `<div draggable="true">${col.getAttribute('index')}</div>`;
      };
      col.headerRenderer = renderer;
      col.renderer = renderer;
      col.footerRenderer = renderer;
    });

    grid.dataProvider = infiniteDataProvider;
    flushGrid(grid);
    await aTimeout(0);
    const colCount = getRowCells(getRows(grid.$.header)[0]).length;
    visualColumnCellContents = [];
    for (let i = 0; i < colCount; i++) {
      visualColumnCellContents.push(getVisualColumnCellContents(grid, i));
    }
  });

  it('should start reordering on header cell content', () => {
    dragStart(visualColumnCellContents[0][1]);
    expect(grid.hasAttribute('reordering')).to.be.true;
  });

  it('should not start reordering inside body cell content', () => {
    dragStart(visualColumnCellContents[0][0].children[0]);
    expect(grid.hasAttribute('reordering')).to.be.false;
  });

  it('should not start reordering inside draggable header cell content', () => {
    dragStart(visualColumnCellContents[0][1].children[0]);
    expect(grid.hasAttribute('reordering')).to.be.false;
  });

  it('should start reordering inside draggable parent', () => {
    const parent = fixtureSync('<div draggable="true"></div>');
    parent.appendChild(grid);
    dragStart(visualColumnCellContents[0][1]);
    expect(grid.hasAttribute('reordering')).to.be.true;
  });

  it('should not start reordering inside draggable footer cell content', () => {
    dragStart(visualColumnCellContents[0][2].children[0]);
    expect(grid.hasAttribute('reordering')).to.be.false;
  });
});

describe('group with empty headers', () => {
  let grid;

  beforeEach(async () => {
    grid = fixtureSync(`
      <vaadin-grid style="width: 400px; height: 200px;" size="1" column-reordering-allowed>
        <vaadin-grid-column-group>
          <vaadin-grid-column header="1" footer="1" prefix="1"></vaadin-grid-column>
        </vaadin-grid-column-group>

        <vaadin-grid-column header="2" footer="2" prefix="2"></vaadin-grid-column>
        </vaadin-grid-column>
      </vaadin-grid>
    `);

    grid.querySelectorAll('vaadin-grid-column').forEach((col) => {
      col.renderer = attributeRenderer('prefix');
      col.footerRenderer = attributeRenderer('footer');
    });
    grid.dataProvider = infiniteDataProvider;
    flushGrid(grid);
    await nextFrame();
  });

  it('should swap a column and a column of a group with empty header', () => {
    dragAndDropOver(getVisualHeaderCellContent(grid, 0, 1), getVisualHeaderCellContent(grid, 0, 0));
    expectVisualOrder(grid, [2, 1]);
  });

  it('should swap a column of a group with empty header and a column', () => {
    dragAndDropOver(getVisualHeaderCellContent(grid, 0, 0), getVisualHeaderCellContent(grid, 0, 1));
    expectVisualOrder(grid, [2, 1]);
  });
});
