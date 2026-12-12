import { expect } from '@vaadin/chai-plugins';
import { fixtureSync, nextFrame, nextRender } from '@vaadin/testing-helpers';
import sinon from 'sinon';
import './grid-test-styles.js';
import '../all-imports.js';
import {
  flushGrid,
  getBodyCellContent,
  getCellContent,
  getContainerCell,
  getContainerCellContent,
  getHeaderCellContent,
  getPhysicalItems,
  getRowCells,
  getRows,
  infiniteDataProvider,
} from './helpers.js';

describe('column', () => {
  let grid, columns, column, emptyColumn;

  beforeEach(() => {
    grid = fixtureSync(`
      <vaadin-grid id="grid" size="10">
        <vaadin-grid-column-group header="group header1">
          <vaadin-grid-column header="header1"></vaadin-grid-column>
          <vaadin-grid-column header="header2"></vaadin-grid-column>
        </vaadin-grid-column-group>
        <vaadin-grid-column id="emptycolumn"></vaadin-grid-column>
      </vaadin-grid>
    `);
    grid.dataProvider = infiniteDataProvider;
    columns = [...grid.querySelectorAll('vaadin-grid-column[header]')];
    columns.forEach((col, i) => {
      col.renderer = (root) => {
        root.textContent = 'cell';
      };
      col.footerRenderer = (root) => {
        root.textContent = `footer${i + 1}`;
      };
    });
    column = columns[0];
    emptyColumn = grid.querySelector('#emptycolumn');
    flushGrid(grid);
  });

  describe('properties', () => {
    describe('flex', () => {
      it('should have default value', () => {
        expect(column.flexGrow).to.eql(1);
      });

      it('should be bound to header cells', () => {
        column.flexGrow = 2;
        flushGrid(grid);

        const header = grid.$.header;

        expect(getContainerCell(header, 0, 0).style.flexGrow).to.eql('3'); // Colspan 2 + 1
        expect(getContainerCell(header, 1, 0).style.flexGrow).to.eql('2');
      });

      it('should be bound to row cells', () => {
        column.flexGrow = 2;

        expect(getContainerCell(grid.$.items, 0, 0).style.flexGrow).to.eql('2');
      });

      it('should be bound to footer cells', () => {
        column.flexGrow = 2;
        flushGrid(grid);

        expect(getContainerCell(grid.$.footer, 0, 0).style.flexGrow).to.eql('2');
      });
    });

    describe('width', () => {
      it('should have default width', () => {
        expect(column.width).to.eql('100px');
      });

      it('should be bound to header cells', () => {
        column.width = '20%';
        flushGrid(grid);

        const width = getContainerCell(grid.$.header, 0, 0).style.width;
        expect(width).to.be.oneOf(['calc(20% + 100px)', 'calc(100px + 20%)']);
      });

      it('should be bound to row cells', () => {
        column.width = '200px';

        expect(getContainerCell(grid.$.items, 0, 0).style.width).to.eql('200px');
      });

      it('should be bound to footer cells', () => {
        column.width = '200px';
        flushGrid(grid);

        expect(getContainerCell(grid.$.footer, 0, 0).style.width).to.eql('200px');
      });

      ['null', 'undefined'].forEach((type) => {
        it(`should restore default width when set to ${type}`, () => {
          column.width = '200px';
          column.width = type === 'null' ? null : undefined;
          flushGrid(grid);

          expect(column.width).to.equal('100px');
          expect(getContainerCell(grid.$.items, 0, 0).style.width).to.equal('100px');
          expect(getContainerCell(grid.$.header, 1, 0).style.width).to.equal('100px');
        });
      });
    });

    describe('text align', () => {
      it('should be bound to header cells', async () => {
        column.textAlign = 'center';
        await nextRender();

        expect(getHeaderCellContent(grid, 1, 0).style.textAlign).to.equal('center');
      });

      it('should be bound to row cells', async () => {
        column.textAlign = 'center';
        await nextRender();

        expect(getBodyCellContent(grid, 0, 0).style.textAlign).to.equal('center');
      });
    });

    describe('hidden', () => {
      it('should default to false', () => {
        expect(column.hidden).to.be.false;
      });

      it('should not be bound to column-group header cells', () => {
        column.hidden = true;
        flushGrid(grid);

        expect(getContainerCell(grid.$.header, 0, 0).style.display).to.eql('');
      });

      it('should bind colSpan to column-group header cells', () => {
        expect(getContainerCell(grid.$.header, 0, 0).colSpan).to.eql(2);

        column.hidden = true;
        flushGrid(grid);

        expect(getContainerCell(grid.$.header, 0, 0).colSpan).to.eql(1);
      });

      it('should not be bound to column header cells', () => {
        column.hidden = true;
        flushGrid(grid);

        expect(column._headerCell.parentElement).to.be.not.ok;
      });

      it('should be bound to row cells', () => {
        column.hidden = true;
        flushGrid(grid);

        expect(column._cells[0].parentElement).to.be.not.ok;
      });

      it('should be bound to footer cells', () => {
        column.hidden = true;
        flushGrid(grid);

        expect(column._footerCell.parentElement).to.be.not.ok;
      });

      it('should detach cells from a hidden column', () => {
        const childCountBefore = grid.childElementCount;
        column.hidden = true;
        flushGrid(grid);
        const childCountAfter = grid.childElementCount;
        expect(childCountAfter).to.be.below(childCountBefore);
      });

      it('should update the structure of hidden rows', async () => {
        // Reduce the size so we end up with hidden rows
        grid.size = 1;

        // Detach grid from its parent
        const parentNode = grid.parentNode;
        parentNode.removeChild(grid);

        // Remove a column
        column.parentNode.removeChild(column);

        // Increase the size so one of the hidden rows becomes visible again
        grid.size = 2;
        flushGrid(grid);

        // Re-attach the grid
        parentNode.appendChild(grid);

        await nextFrame();
        flushGrid(grid);

        // Expect the two rows (the second one was hidden) to have the same amount of cells
        const rows = getPhysicalItems(grid);
        expect(rows[1].childElementCount).to.equal(rows[0].childElementCount);
      });

      it('should not throw on render with initially hidden columns with header/footerRenderer', () => {
        const newColumn = document.createElement('vaadin-grid-column');
        newColumn.hidden = true;
        newColumn.headerRenderer = () => {};
        newColumn.footerRenderer = () => {};
        grid.appendChild(newColumn);
        flushGrid(grid);
        expect(() => grid.requestContentUpdate()).not.to.throw(Error);
      });

      it('should not throw on requestContentUpdate', () => {
        column.hidden = true;
        flushGrid(grid);
        expect(() => grid.requestContentUpdate()).not.to.throw();
      });

      it('should not remove details row when a column is hidden', () => {
        grid.rowDetailsRenderer = (root) => {
          root.textContent = 'row-details';
        };
        grid.detailsOpenedItems = [grid._dataProviderController.rootCache.items[0]];
        column.hidden = true;
        flushGrid(grid);
        const details = grid.shadowRoot.querySelector('#items [part~="details-cell"]')._content;
        expect(details.textContent).to.equal('row-details');
      });

      it('should not throw error when adding a new row with a hidden column', () => {
        column.hidden = true;
        flushGrid(grid);
        expect(() => {
          grid.size = 11;
        }).to.not.throw(Error);
      });

      describe('all columns hidden', () => {
        beforeEach(() => {
          grid.size = 1000;
          flushGrid(grid);
          [...columns, emptyColumn].forEach((col) => {
            col.hidden = true;
          });
          flushGrid(grid);
        });

        it('should not render a row for every item when a column is shown again', async () => {
          column.hidden = false;
          await nextFrame();
          flushGrid(grid);

          expect(grid.$.items.childElementCount).to.be.below(100);
        });
      });
    });

    describe('path', () => {
      beforeEach(() => {
        emptyColumn.path = 'value';
      });

      it('should use path as the header', () => {
        expect(getHeaderCellContent(grid, 1, 2).textContent.trim()).to.equal('Value');
      });

      it('should format proper header from the last path token', () => {
        emptyColumn.path = 'foo.barBaz';
        expect(getHeaderCellContent(grid, 1, 2).textContent.trim()).to.equal('Bar baz');
      });

      it('should format three part header text', () => {
        emptyColumn.path = 'fooBarBaz';
        expect(getHeaderCellContent(grid, 1, 2).textContent.trim()).to.equal('Foo bar baz');
      });

      it('should not override header renderer content', () => {
        emptyColumn.headerRenderer = (root) => {
          root.textContent = 'foo';
        };
        emptyColumn.path = 'foo';
        expect(getHeaderCellContent(grid, 1, 2).textContent.trim()).to.equal('foo');
      });

      it('should use path generated header if header renderer is removed', () => {
        emptyColumn.headerRenderer = (root) => {
          root.textContent = 'foo';
        };
        emptyColumn.headerRenderer = null;
        expect(getHeaderCellContent(grid, 1, 2).textContent.trim()).to.equal('Value');
      });

      it('should use path as the content cell identifier', () => {
        expect(getBodyCellContent(grid, 0, 2).textContent.trim()).to.equal('foo0');
      });

      it('should only render text in the cell', () => {
        expect(getBodyCellContent(grid, 0, 2).firstElementChild).not.to.be.ok;
      });

      it('should not override renderer content', () => {
        emptyColumn.renderer = (root) => {
          root.textContent = 'foo';
        };
        emptyColumn.path = 'foo';
        expect(getBodyCellContent(grid, 0, 2).textContent.trim()).to.equal('foo');
      });

      it('should use path if renderer is removed', () => {
        emptyColumn.renderer = (root) => {
          root.textContent = 'foo';
        };
        emptyColumn.renderer = null;
        expect(getBodyCellContent(grid, 0, 2).textContent.trim()).to.equal('foo0');
      });

      it('should not invoke body renderers of other columns', () => {
        const newColumn = document.createElement('vaadin-grid-column');
        grid.appendChild(newColumn);
        flushGrid(grid);
        emptyColumn.renderer = sinon.spy();
        emptyColumn.renderer.resetHistory();
        newColumn.path = 'foo';
        expect(emptyColumn.renderer.called).to.be.false;
      });

      it('should not reapply the existing text content', async () => {
        emptyColumn.path = '';
        const content = getBodyCellContent(grid, 0, 2);
        const spy = sinon.spy();
        Object.defineProperty(content, 'textContent', {
          set: spy,
          get: () => {
            return spy.called ? spy.getCalls().pop().args[0] : '';
          },
        });
        emptyColumn.path = 'value';
        await nextFrame();
        expect(spy.callCount).to.equal(1);
      });

      it('should not reapply the existing header text content', async () => {
        const content = getHeaderCellContent(grid, 1, 2);
        const spy = sinon.spy();
        Object.defineProperty(content, 'textContent', {
          set: spy,
          get: () => {
            return spy.called ? spy.getCalls().pop().args[0] : '';
          },
        });
        emptyColumn.path = 'header';
        const callCount = spy.callCount;
        emptyColumn.header = undefined;
        await nextFrame();
        expect(spy.callCount).to.equal(callCount);
      });
    });

    describe('header', () => {
      beforeEach(() => {
        emptyColumn.header = 'Header';
      });

      it('should show the header text in the header cell', () => {
        expect(getHeaderCellContent(grid, 1, 2).textContent.trim()).to.equal('Header');
      });

      it('should not override header renderer text content', () => {
        emptyColumn.headerRenderer = (root) => {
          root.textContent = 'foo';
        };
        emptyColumn.header = 'Bar';
        expect(getHeaderCellContent(grid, 1, 2).textContent.trim()).to.equal('foo');
      });

      it('should override path generated header', () => {
        emptyColumn.path = 'foo';
        expect(getHeaderCellContent(grid, 1, 2).textContent.trim()).to.equal('Header');
      });

      it('should use path generated header if header is removed', () => {
        emptyColumn.path = 'foo';
        emptyColumn.header = undefined;
        expect(getHeaderCellContent(grid, 1, 2).textContent.trim()).to.equal('Foo');
      });

      it('should not hide the header row', () => {
        grid.removeChild(grid.querySelector('vaadin-grid-column-group'));
        flushGrid(grid);
        expect(grid.$.header.children[0].hidden).not.to.be.ok;
      });

      it('should not hide the header row with empty header', () => {
        emptyColumn.header = '';
        grid.removeChild(grid.querySelector('vaadin-grid-column-group'));
        flushGrid(grid);
        expect(grid.$.header.children[0].hidden).not.to.be.ok;
      });

      it('should hide the header row with null header', () => {
        emptyColumn.path = 'foo';
        emptyColumn.header = null;
        grid.removeChild(grid.querySelector('vaadin-grid-column-group'));
        flushGrid(grid);
        expect(grid.$.header.children[0].hidden).to.be.ok;
      });

      it('should not hide the header row with null header and header renderer', () => {
        emptyColumn.headerRenderer = (root) => {
          root.textContent = 'foo';
        };
        emptyColumn.header = null;
        grid.removeChild(grid.querySelector('vaadin-grid-column-group'));
        flushGrid(grid);
        expect(grid.$.header.children[0].hidden).not.to.be.ok;
      });

      it('should produce an empty header cell', () => {
        emptyColumn.path = 'foo';
        emptyColumn.header = '';
        expect(getHeaderCellContent(grid, 1, 2).textContent.trim()).to.equal('');
      });

      it('should hide the header', () => {
        emptyColumn.header = undefined;
        grid.removeChild(grid.querySelector('vaadin-grid-column-group'));
        flushGrid(grid);
        expect(getContainerCell(grid.$.header, 0, 0).parentElement.hidden).to.be.true;
      });

      it('should not reapply the existing header text content', async () => {
        const content = getHeaderCellContent(grid, 1, 2);
        const spy = sinon.spy();
        Object.defineProperty(content, 'textContent', {
          set: spy,
          get: () => {
            return spy.called ? spy.getCalls().pop().args[0] : '';
          },
        });
        emptyColumn.header = undefined;
        emptyColumn.path = 'foo';
        const callCount = spy.callCount;
        emptyColumn.header = 'Foo';
        await nextFrame();
        expect(spy.callCount).to.equal(callCount);
      });
    });
  });

  describe('observing', () => {
    let grid, column;

    beforeEach(() => {
      grid = fixtureSync(`
        <vaadin-grid>
          <vaadin-grid-column></vaadin-grid-column>
        </vaadin-grid>
      `);

      grid.items = ['item1', 'item2'];
      column = grid.firstElementChild;

      flushGrid(grid);
    });

    ['header', 'body', 'footer'].forEach((sectionName) => {
      let cell;

      beforeEach(() => {
        if (sectionName === 'header') {
          cell = getContainerCell(grid.$.header, 0, 0);
        }
        if (sectionName === 'footer') {
          cell = getContainerCell(grid.$.footer, 0, 0);
        }
        if (sectionName === 'body') {
          cell = getContainerCell(grid.$.items, 0, 0);
        }
      });

      it(`should observe for adding ${sectionName} renderer`, async () => {
        column[sectionName === 'body' ? 'renderer' : `${sectionName}Renderer`] = (root) => {
          root.textContent = 'content';
        };
        await nextRender();

        expect(cell._content.textContent).to.equal('content');
      });

      it(`should observe for replacing ${sectionName} renderer`, async () => {
        const rendererName = sectionName === 'body' ? 'renderer' : `${sectionName}Renderer`;
        column[rendererName] = (root) => {
          root.textContent = 'content1';
        };
        await nextFrame();

        expect(cell._content.textContent).to.equal('content1');

        column[rendererName] = (root) => {
          root.textContent = 'content2';
        };
        await nextFrame();

        expect(cell._content.textContent).to.equal('content2');
      });
    });
  });

  describe('cell content attach and detach', () => {
    ['header', 'body', 'footer'].forEach((sectionName) => {
      let content;

      beforeEach(() => {
        switch (sectionName) {
          case 'header':
            content = getHeaderCellContent(grid, 1, 0);
            break;
          case 'footer':
            content = getContainerCellContent(grid.$.footer, 0, 0);
            break;
          default:
            content = getBodyCellContent(grid, 0, 0);
        }
      });

      it(`should remove ${sectionName} cell content from the grid when column is removed`, async () => {
        column.remove();
        await nextFrame();

        expect(content.parentElement).to.be.null;
      });
    });

    it('should keep the cell content when the grid is detached', async () => {
      const content = getBodyCellContent(grid, 0, 0);
      grid.remove();
      await nextFrame();

      expect(content.parentElement).to.equal(grid);
    });

    it('should render cell content when column is added back', async () => {
      const group = column.parentElement;
      column.remove();
      await nextFrame();

      group.insertBefore(column, group.firstElementChild);
      await nextFrame();
      flushGrid(grid);

      expect(getHeaderCellContent(grid, 1, 0).textContent).to.equal('header1');
      expect(getContainerCellContent(grid.$.footer, 0, 0).textContent).to.equal('footer1');
      expect(getBodyCellContent(grid, 0, 0).textContent).to.equal('cell');
    });

    it('should not keep cells of a hidden column after it is removed and added back', () => {
      const cellCount = emptyColumn._cells.length;
      emptyColumn.hidden = true;
      flushGrid(grid);

      emptyColumn.remove();
      flushGrid(grid);

      grid.appendChild(emptyColumn);
      emptyColumn.hidden = false;
      flushGrid(grid);

      expect(emptyColumn._cells.length).to.equal(cellCount);
    });
  });

  describe('removed column', () => {
    afterEach(() => {
      document.documentElement.removeAttribute('dir');
    });

    it('should stop syncing dir from the document when the column is removed', async () => {
      column.remove();
      document.documentElement.setAttribute('dir', 'rtl');
      await nextFrame();

      expect(column.hasAttribute('dir')).to.be.false;
    });

    it('should not throw when setting a renderer on a removed column', () => {
      column.remove();

      expect(() => {
        column.renderer = (root) => {
          root.textContent = 'foo';
        };
      }).to.not.throw();
    });
  });

  it('should not throw an exception when size is changed after removing column', () => {
    expect(grid.size).to.equal(10);
    expect(column.isConnected).to.be.true;
    column.remove();
    expect(column.isConnected).to.be.false;
    expect(() => {
      grid.size = 11;
    }).not.to.throw();
    expect(grid.size).to.equal(11);
  });
});

describe('column - simple grid', () => {
  let grid, column;

  beforeEach(async () => {
    grid = fixtureSync(`
      <vaadin-grid>
        <vaadin-grid-column path="value"></vaadin-grid-column>
      </vaadin-grid>
    `);
    column = grid.querySelector('vaadin-grid-column');
    grid.size = 1;
    grid.dataProvider = infiniteDataProvider;
    await nextFrame();
  });

  it('should have intact cell structure after changing size and column visibility', async () => {
    column.hidden = true;
    await nextFrame();

    column.hidden = false;
    grid.size = 2;
    await nextFrame();

    expect(getBodyCellContent(grid, 0, 0).textContent.trim()).to.equal('foo0');
    expect(getBodyCellContent(grid, 1, 0).textContent.trim()).to.equal('foo1');
  });

  it('should render column tree once when adding an initially hidden column', () => {
    const spy = sinon.spy(grid, '_renderColumnTree');
    const newColumn = document.createElement('vaadin-grid-column');
    newColumn.path = 'value';
    newColumn.hidden = true;
    grid.appendChild(newColumn);
    flushGrid(grid);
    expect(spy).to.be.calledOnce;

    newColumn.hidden = false;
    flushGrid(grid);
    expect(getBodyCellContent(grid, 0, 1).textContent.trim()).to.equal('foo0');
  });

  it('should render column tree once when adding a group with only hidden columns', () => {
    const spy = sinon.spy(grid, '_renderColumnTree');
    const group = document.createElement('vaadin-grid-column-group');
    const newColumn = document.createElement('vaadin-grid-column');
    newColumn.hidden = true;
    group.appendChild(newColumn);
    grid.appendChild(group);
    flushGrid(grid);
    expect(group.hidden).to.be.true;
    expect(spy).to.be.calledOnce;
  });
});

describe('column - many columns hidden at once', () => {
  let grid, columns;

  beforeEach(async () => {
    grid = fixtureSync('<vaadin-grid></vaadin-grid>');
    for (let i = 0; i < 20; i++) {
      const column = document.createElement('vaadin-grid-column');
      column.header = `Header ${i}`;
      column.renderer = (root, _column, model) => {
        root.textContent = `${i}-${model.item.name}`;
      };
      grid.appendChild(column);
    }
    grid.items = [{ name: 'a' }, { name: 'b' }];
    columns = [...grid.querySelectorAll('vaadin-grid-column')];
    flushGrid(grid);
    await nextFrame();
  });

  function setHidden(cols, hidden) {
    cols.forEach((column) => {
      column.hidden = hidden;
    });
    flushGrid(grid);
  }

  function getRowTexts(row) {
    return getRowCells(row).map((cell) => getCellContent(cell).textContent);
  }

  function getHeaderTexts() {
    return getRowTexts(getRows(grid.$.header).at(-1));
  }

  function getBodyTexts(index) {
    return getRowTexts(getRows(grid.$.items).find((row) => row.index === index));
  }

  it('should render the remaining columns after many columns are hidden', () => {
    setHidden(
      columns.filter((_column, i) => i % 2 === 1),
      true,
    );
    expect(getHeaderTexts()).to.eql(columns.map((_column, i) => `Header ${i}`).filter((_text, i) => i % 2 === 0));
    expect(getBodyTexts(1)).to.eql(columns.map((_column, i) => `${i}-b`).filter((_text, i) => i % 2 === 0));
  });

  it('should remove the cell content of hidden columns from the grid', () => {
    setHidden(columns.slice(5), true);
    const contents = grid.querySelectorAll('vaadin-grid-cell-content');
    // Header, footer, sizer and two body cells for each of the 5 visible columns
    expect(contents).to.have.lengthOf(5 * 5);
  });

  it('should render all columns again after many columns are hidden and shown', () => {
    setHidden(columns, true);
    setHidden(columns, false);
    expect(getHeaderTexts()).to.eql(columns.map((_column, i) => `Header ${i}`));
    expect(getBodyTexts(0)).to.eql(columns.map((_column, i) => `${i}-a`));
    expect(getBodyTexts(1)).to.eql(columns.map((_column, i) => `${i}-b`));
  });

  it('should move the focusable body cell to a visible column after many columns are hidden', () => {
    getRowCells(getRows(grid.$.items)[0])[0].focus();
    setHidden(columns.slice(0, 10), true);
    const focusableCell = grid.$.items.querySelector('[tabindex="0"]');
    expect(getCellContent(focusableCell).textContent).to.equal('10-a');
  });
});
