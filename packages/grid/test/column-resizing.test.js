import { expect } from '@vaadin/chai-plugins';
import { fixtureSync, listenOnce, nextFrame, nextRender } from '@vaadin/testing-helpers';
import sinon from 'sinon';
import './grid-test-styles.js';
import '../all-imports.js';
import {
  dragAndDropOver,
  fire,
  flushGrid,
  getHeaderCellContent,
  getRowCells,
  getRows,
  infiniteDataProvider,
  makeMultiTouchEvent,
} from './helpers.js';

function getElementFromPoint(context, x, y) {
  return context.shadowRoot.elementFromPoint(x, y);
}

describe('column resizing', () => {
  let grid, headerCells, handle;

  beforeEach(async () => {
    grid = fixtureSync(`
      <vaadin-grid size="1" style="width: 300px; height: 400px;" column-reordering-allowed>
        <vaadin-grid-column resizable header="0"></vaadin-grid-column>
        <vaadin-grid-column header="1"></vaadin-grid-column>
      </vaadin-grid>
    `);
    grid.querySelectorAll('vaadin-grid-column').forEach((col, idx) => {
      col.renderer = (root) => {
        root.textContent = idx;
      };
    });
    grid.dataProvider = infiniteDataProvider;
    flushGrid(grid);
    headerCells = getRowCells(getRows(grid.$.header)[0]);
    handle = headerCells[0].querySelector('[part~="resize-handle"]');
    await nextRender();
  });

  it('should be resizable', () => {
    expect(headerCells[0].querySelector('[part~="resize-handle"]')).to.be.ok;
  });

  it('should not be resizable', () => {
    expect(headerCells[1].querySelector('[part~="resize-handle"]')).to.be.not.ok;
  });

  it('should extend scroll width', () => {
    grid._columnTree[0][1].resizable = true;
    expect(grid.$.table.scrollWidth).to.equal(grid.$.table.offsetWidth);
  });

  it('should display resize handle as top-most element', () => {
    const rect = headerCells[1].getBoundingClientRect();
    const x = rect.left + handle.offsetWidth / 4;
    const y = rect.top + rect.height / 2;
    expect(getElementFromPoint(grid, x, y)).to.equal(handle);
  });

  ['rtl', 'ltr'].forEach((direction) => {
    it(`should resize on track in ${direction}`, () => {
      grid.setAttribute('dir', direction);
      const options = { node: handle };
      const rect = headerCells[0].getBoundingClientRect();

      fire('track', { state: 'start' }, options);
      fire('track', { state: 'track', x: rect.left + (direction === 'rtl' ? -200 : 200), y: 0 }, options);

      expect(headerCells[0].offsetWidth).to.equal(direction === 'rtl' ? 349 : 200);
    });

    it(`should resize on frozen to end cell track in ${direction}`, () => {
      grid.setAttribute('dir', direction);
      const column = grid._columnTree[0][1];
      column.resizable = true;
      column.frozenToEnd = true;
      flushGrid(grid);
      handle = headerCells[1].querySelector('[part~="resize-handle"]');

      const options = { node: handle };
      const rect = headerCells[1].getBoundingClientRect();

      fire('track', { state: 'start' }, options);

      // Increase column width by 50px
      const x = direction === 'rtl' ? rect.right + 50 : rect.left - 50;
      fire('track', { state: 'track', x, y: 0 }, options);

      expect(headerCells[1].offsetWidth).to.equal(199);
    });

    it(`should scroll when handle moves below frozen to end cell in ${direction}`, async () => {
      grid.setAttribute('dir', direction);

      const column = grid._columnTree[0][1];
      column.frozenToEnd = true;
      grid.style.border = '0px';
      grid.style.width = '190px';
      await nextRender();
      expect(grid.$.table.scrollLeft).to.equal(0);

      const options = { node: handle };
      const rect = headerCells[0].getBoundingClientRect();

      fire('track', { state: 'start' }, options);

      // Increase column width by 10px
      const x = direction === 'rtl' ? rect.left - 10 : rect.right + 10;
      fire('track', { state: 'track', x, y: 0 }, options);

      expect(grid.$.table.scrollLeft).to.equal(direction === 'rtl' ? -10 : 10);
    });
  });

  it('should set min width based on cell content padding', () => {
    const options = { node: handle };
    const rect = headerCells[0].getBoundingClientRect();

    const contentStyle = getComputedStyle(headerCells[0]._content);
    const padding = parseInt(contentStyle.paddingLeft) + parseInt(contentStyle.paddingRight);

    fire('track', { state: 'start' }, options);
    fire('track', { state: 'track', x: rect.left - 100, y: 0 }, options);

    expect(headerCells[0].clientWidth).to.be.greaterThan(padding);
  });

  it('should not listen to track event on scroller', () => {
    const scroller = grid.$.scroller;
    fire('track', { state: 'start' }, { node: scroller });
    expect(scroller.getAttribute('column-resizing')).to.be.null;
  });

  it('should be behind the frozen columns', (done) => {
    grid.style.width = '100px';
    grid._columnTree[0][0].frozen = true;
    grid._columnTree[0][0].resizable = false;
    grid._columnTree[0][1].resizable = true;
    const table = grid.$.table;

    listenOnce(table, 'scroll', () => {
      const secondCell = getRowCells(getRows(grid.$.header)[0])[1];
      const rect = secondCell.getBoundingClientRect();
      const x = rect.right - 10;
      const y = rect.top + rect.height / 2;
      expect(getElementFromPoint(grid, x, y)).not.to.equal(secondCell.querySelector('[part~="resize-handle"]'));
      done();
    });

    table.scrollLeft += 100;
  });

  it('should not be selectable while resizing', () => {
    fire('track', { state: 'start' }, { node: handle });
    expect(window.getComputedStyle(grid.$.scroller).userSelect).not.to.equal('text');
  });

  it('should remove resizing attribute on end', () => {
    fire('track', { state: 'start' }, { node: handle });
    fire('track', { state: 'end' }, { node: handle });
    expect(grid.$.scroller.hasAttribute('resizing')).to.be.false;
  });

  it('should not fix width for succeeding columns', () => {
    grid._columnTree[0][1].width = '50%';
    grid._columnTree[0][1].flexGrow = 1;
    fire('track', { state: 'start' }, { node: handle });
    expect(grid._columnTree[0][1].width).to.equal('50%');
    expect(grid._columnTree[0][1].flexGrow).to.equal(1);
  });

  it('should fix width for preceding columns', () => {
    grid._columnTree[0][1].resizable = true;
    flushGrid(grid);

    grid._columnTree[0][0].width = '50%';
    grid._columnTree[0][0].flexGrow = 1;
    fire('track', { state: 'start' }, { node: headerCells[1].querySelector('[part~="resize-handle"]') });
    expect(grid._columnTree[0][0].width.indexOf('px')).not.to.equal(-1);
    expect(grid._columnTree[0][0].flexGrow).to.equal(0);
  });

  it('should fix width for preceding columns after column reordering', () => {
    dragAndDropOver(getHeaderCellContent(grid, 0, 0), getHeaderCellContent(grid, 0, 1));
    grid._columnTree[0][1].width = '50%';
    grid._columnTree[0][1].flexGrow = 1;
    fire('track', { state: 'start' }, { node: handle });
    expect(grid._columnTree[0][1].width).to.contain('px');
    expect(grid._columnTree[0][1].flexGrow).to.equal(0);
  });

  it('should update horizontal scroll position on column resize', () => {
    const spy = sinon.spy(grid, '__updateHorizontalScrollPosition');
    const options = { node: handle };
    const rect = headerCells[0].getBoundingClientRect();

    fire('track', { state: 'start' }, options);
    fire('track', { state: 'track', x: rect.left + 200, y: 0 }, options);

    expect(spy.called).to.be.true;
  });

  it('should fire column-resize event on column resize', (done) => {
    listenOnce(grid, 'column-resize', (event) => {
      expect(event.detail.resizedColumn).to.equal(grid._getColumns()[0]);
      done();
    });

    const options = { node: handle };
    const rect = headerCells[0].getBoundingClientRect();

    fire('track', { state: 'start' }, options);
    fire('track', { state: 'track', x: rect.left + 200, y: 0 }, options);
    fire('track', { state: 'end' }, options);
  });

  it('should prevent default mousedown action on resize handle', () => {
    const event = new CustomEvent('mousedown', { bubbles: true, cancelable: true, composed: true });
    handle.dispatchEvent(event);
    expect(event.defaultPrevented).to.be.true;
  });

  it('should allow default mousedown action on cells', () => {
    const event = new CustomEvent('mousedown', { bubbles: true, cancelable: true, composed: true });
    headerCells[0].dispatchEvent(event);
    expect(event.defaultPrevented).to.be.false;
  });

  describe('resizing on behalf of the user', () => {
    let columns;

    beforeEach(() => {
      columns = [...grid.querySelectorAll('vaadin-grid-column')];
    });

    it('should grow the column by the given amount', async () => {
      const width = headerCells[0].offsetWidth;
      grid._resizeColumnBy(columns[0], 50);
      await nextFrame();
      expect(headerCells[0].offsetWidth).to.equal(width + 50);
      expect(columns[0].flexGrow).to.equal(0);
    });

    it('should shrink the column by the given amount', async () => {
      const width = headerCells[0].offsetWidth;
      grid._resizeColumnBy(columns[0], -50);
      await nextFrame();
      expect(headerCells[0].offsetWidth).to.equal(width - 50);
    });

    it('should not shrink the column below the minimum width', async () => {
      grid._resizeColumnBy(columns[0], -1000);
      await nextFrame();
      expect(headerCells[0].offsetWidth).to.be.above(10);
      expect(headerCells[0].offsetWidth).to.be.below(100);
    });

    it('should fire `column-resize` event', () => {
      const spy = sinon.spy();
      grid.addEventListener('column-resize', spy);
      grid._resizeColumnBy(columns[0], 50);
      expect(spy.calledOnce).to.be.true;
      expect(spy.firstCall.args[0].detail.resizedColumn).to.equal(columns[0]);
    });

    it('should not resize a column that is not resizable', () => {
      const spy = sinon.spy();
      grid.addEventListener('column-resize', spy);
      expect(grid._canResizeColumn(columns[1])).to.be.false;
      grid._resizeColumnBy(columns[1], 50);
      expect(spy.called).to.be.false;
      expect(columns[1].flexGrow).to.equal(1);
    });

    it('should not resize a hidden column', () => {
      columns[0].hidden = true;
      expect(grid._canResizeColumn(columns[0])).to.be.false;
    });

    it('should set the width of the column to fit its content', async () => {
      grid._resizeColumnBy(columns[0], 100);
      await nextFrame();
      const spy = sinon.spy();
      grid.addEventListener('column-resize', spy);

      expect(grid._isColumnAutoSized(columns[0])).to.be.false;
      grid._autoSizeColumn(columns[0]);
      await nextFrame();

      expect(headerCells[0].offsetWidth).to.be.below(100);
      expect(grid._isColumnAutoSized(columns[0])).to.be.true;
      expect(spy.calledOnce).to.be.true;
    });

    it('should not report the column as auto-sized after resizing it', async () => {
      grid._autoSizeColumn(columns[0]);
      await nextFrame();
      grid._resizeColumnBy(columns[0], 50);
      expect(grid._isColumnAutoSized(columns[0])).to.be.false;
    });
  });

  describe('multi-touch during resize', () => {
    it('should cancel resizing when second finger touches during resize', () => {
      fire('track', { state: 'start' }, { node: handle });
      expect(grid.$.scroller.hasAttribute('column-resizing')).to.be.true;

      const rect = headerCells[0].getBoundingClientRect();
      makeMultiTouchEvent(
        'touchstart',
        [
          { x: rect.left, y: rect.top },
          { x: rect.left + 100, y: rect.top + 100 },
        ],
        grid.$.scroller,
      );
      expect(grid.$.scroller.hasAttribute('column-resizing')).to.be.false;
    });

    it('should cancel resizing when multi-touch move detected during resize', () => {
      fire('track', { state: 'start' }, { node: handle });
      expect(grid.$.scroller.hasAttribute('column-resizing')).to.be.true;

      const rect = headerCells[0].getBoundingClientRect();
      makeMultiTouchEvent(
        'touchmove',
        [
          { x: rect.left + 10, y: rect.top },
          { x: rect.left + 110, y: rect.top + 100 },
        ],
        grid.$.scroller,
      );
      expect(grid.$.scroller.hasAttribute('column-resizing')).to.be.false;
    });

    it('should ignore track events after multi-touch cancellation', () => {
      const options = { node: handle };
      const rect = headerCells[0].getBoundingClientRect();

      // Start resize
      fire('track', { state: 'start' }, options);
      expect(grid.$.scroller.hasAttribute('column-resizing')).to.be.true;
      const widthAfterStart = headerCells[0].offsetWidth;

      // Multi-touch cancels resize
      makeMultiTouchEvent(
        'touchstart',
        [
          { x: rect.left, y: rect.top },
          { x: rect.left + 100, y: rect.top + 100 },
        ],
        grid.$.scroller,
      );
      expect(grid.$.scroller.hasAttribute('column-resizing')).to.be.false;

      // Subsequent track event should be ignored (no column-resizing attribute re-set)
      fire('track', { state: 'track', x: rect.left + 200, y: 0 }, options);
      expect(grid.$.scroller.hasAttribute('column-resizing')).to.be.false;
      expect(headerCells[0].offsetWidth).to.equal(widthAfterStart);
    });
  });
});

describe('column group resizing', () => {
  let grid;

  beforeEach(async () => {
    grid = fixtureSync(`
      <vaadin-grid size="1" style="width: 300px; height: 400px" column-reordering-allowed>
        <vaadin-grid-column-group resizable header="0">
          <vaadin-grid-column flex-grow="0" header="0"></vaadin-grid-column>
          <vaadin-grid-column flex-grow="0" header="1"></vaadin-grid-column>
        </vaadin-grid-column-group>
      </vaadin-grid>
    `);
    grid.querySelectorAll('vaadin-grid-column').forEach((col, idx) => {
      col.renderer = (root) => {
        root.textContent = idx;
      };
    });
    grid.dataProvider = infiniteDataProvider;
    flushGrid(grid);
    await nextRender();
  });

  it('should cascade resizable property to child columns', () => {
    expect(grid._columnTree[1][0].resizable).to.be.true;
    grid._columnTree[0][0].resizable = false;
    expect(grid._columnTree[1][0].resizable).to.be.false;
  });

  it('should inherit resizable value from parent group', async () => {
    const newColumn = document.createElement('vaadin-grid-column');
    grid._columnTree[0][0].appendChild(newColumn);
    grid._columnTree[0][0]._observer.flush();

    await nextFrame();
    expect(newColumn.resizable).to.be.true;
  });

  it('should initialize resizable from the parent group', () => {
    // Parse the column inside the group so that its default value function
    // sees the group as parent, and read the value before the group cascades.
    grid._columnTree[0][0].insertAdjacentHTML('beforeend', '<vaadin-grid-column></vaadin-grid-column>');

    expect(grid._columnTree[0][0].lastElementChild.resizable).to.be.true;
  });

  it('should have resizable false by default on column', () => {
    const newColumn = document.createElement('vaadin-grid-column');

    expect(newColumn.resizable).to.be.false;
  });

  it('should not have resizable by default on column group', () => {
    const newColumn = document.createElement('vaadin-grid-column-group');

    expect(newColumn.resizable).to.be.undefined;
  });

  ['rtl', 'ltr'].forEach((direction) => {
    describe(`child columns resizing in ${direction}`, () => {
      beforeEach(() => {
        grid.setAttribute('dir', direction);
      });

      it('should resize the child column', () => {
        const headerRows = getRows(grid.$.header);
        const handle = getRowCells(headerRows[0])[0].querySelector('[part~="resize-handle"]');

        const cell = getRowCells(headerRows[1])[1];
        const rect = cell.getBoundingClientRect();
        const options = { node: handle };
        fire('track', { state: 'start' }, options);
        fire('track', { state: 'track', x: rect.right + (direction === 'rtl' ? -100 : 100), y: 0 }, options);

        expect(cell.clientWidth).to.equal(direction === 'rtl' ? 100 : 200);
      });

      it('should resize the last non-hidden child column', () => {
        grid._columnTree[1][1].hidden = true;
        const headerRows = getRows(grid.$.header);
        const handle = getRowCells(headerRows[0])[0].querySelector('[part~="resize-handle"]');

        const cell = getRowCells(headerRows[1])[0];
        const rect = cell.getBoundingClientRect();
        const options = { node: handle };
        fire('track', { state: 'start' }, options);
        fire('track', { state: 'track', x: rect.right + (direction === 'rtl' ? -100 : 100), y: 0 }, options);

        expect(cell.clientWidth).to.equal(direction === 'rtl' ? 100 : 200);
      });
    });
  });

  it('should resize the visually last child column after column reordering', () => {
    // Reorder child columns within the group: swap column 0 and column 1
    // After reorder, visual order is [column1, column0], but _childColumns DOM order is still [column0, column1]
    const headerRows = getRows(grid.$.header);
    const headerContent0 = getRowCells(headerRows[1])[0]._content;
    const headerContent1 = getRowCells(headerRows[1])[1]._content;
    dragAndDropOver(headerContent0, headerContent1);
    flushGrid(grid);

    // Get the resize handle from the column group header
    const handle = getRowCells(headerRows[0])[0].querySelector('[part~="resize-handle"]');

    // The visually last column after reorder is column0 (originally first, now second visually)
    // Get the cell that should be resized (the visually rightmost one)
    const visuallyLastCell = getRowCells(headerRows[1])[1]; // After reorder, this should be column0
    const originalWidth = visuallyLastCell.clientWidth;

    const rect = visuallyLastCell.getBoundingClientRect();
    const options = { node: handle };
    fire('track', { state: 'start' }, options);
    fire('track', { state: 'track', x: rect.right + 100, y: 0 }, options);

    // The visually last column (column0, now at visual position 1) should be resized
    expect(visuallyLastCell.clientWidth).to.equal(originalWidth + 100);
  });
});

describe('group inside group', () => {
  let grid;

  beforeEach(async () => {
    grid = fixtureSync(`
      <vaadin-grid size="1" style="width: 300px; height: 400px">
        <vaadin-grid-column-group resizable header="0">
          <vaadin-grid-column-group resizable header="1">
            <vaadin-grid-column header="2"></vaadin-grid-column>
          </vaadin-grid-column-group>
        </vaadin-grid-column-group>
        <vaadin-grid-column-group header="3">
          <vaadin-grid-column-group header="4">
            <vaadin-grid-column header="5"></vaadin-grid-column>
          </vaadin-grid-column-group>
        </vaadin-grid-column-group>
      </vaadin-grid>
    `);
    grid.querySelectorAll('vaadin-grid-column').forEach((col, idx) => {
      col.renderer = (root) => {
        root.textContent = idx === 0 ? 2 : 5;
      };
    });
    grid.dataProvider = infiniteDataProvider;
    flushGrid(grid);
    await nextRender();
  });

  it('should resize the child groups child column', () => {
    const headerRows = getRows(grid.$.header);
    const handle = getRowCells(headerRows[0])[0].querySelector('[part~="resize-handle"]');

    const cell = getRowCells(headerRows[1])[1];
    const rect = cell.getBoundingClientRect();
    const options = { node: handle };
    fire('track', { state: 'start' }, options);
    fire('track', { state: 'track', x: rect.right + 100, y: 0 }, options);

    expect(cell.clientWidth).to.equal(100);
  });
});
