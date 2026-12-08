/**
 * @license
 * Copyright (c) 2016 - 2026 Vaadin Ltd.
 * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
 */
import { isFooterRowVisible, isHeaderRowVisible } from './vaadin-grid-header-footer-rendering-mixin.js';
import { findTreeToggleCell, getClosestCell, iterateChildren, iterateRowCells } from './vaadin-grid-helpers.js';

export const A11yMixin = (superClass) =>
  class A11yMixin extends superClass {
    static get properties() {
      return {
        /**
         * String used to label the grid to screen reader users.
         * @attr {string} accessible-name
         */
        accessibleName: {
          type: String,
        },
      };
    }
    static get observers() {
      return ['__a11yUpdateGridSize(_flatSize, _columnTree, __emptyState)', '__a11yI18nChanged(__effectiveI18n)'];
    }

    /** @private */
    __a11yI18nChanged() {
      // Update selection column checkboxes accessible name.
      this.requestContentUpdate();
      // Update sorters accessible name.
      this.__a11yUpdateSorters();
    }

    /** @private */
    __a11yGetHeaderRowCount(columnTree) {
      return columnTree.filter((columns, level) => isHeaderRowVisible(columns, level, columnTree)).length;
    }

    /** @private */
    __a11yGetFooterRowCount(columnTree) {
      return columnTree.filter((columns, level) => isFooterRowVisible(columns, level, columnTree)).length;
    }

    /** @private */
    __a11yGetBodyRowCount(flatSize, emptyState) {
      // The empty state is announced as a single row
      return emptyState ? 1 : flatSize || 0;
    }

    /** @private */
    __a11yUpdateGridSize(flatSize, _columnTree, emptyState) {
      if (flatSize === undefined || _columnTree === undefined) {
        return;
      }

      const headerRowsCount = this.__a11yGetHeaderRowCount(_columnTree);
      const footerRowsCount = this.__a11yGetFooterRowCount(_columnTree);
      const bodyRowsCount = this.__a11yGetBodyRowCount(flatSize, emptyState);
      const rowsCount = bodyRowsCount + headerRowsCount + footerRowsCount;

      this.$.table.setAttribute('aria-rowcount', rowsCount);

      const bodyColumns = _columnTree.at(-1);

      // If no header and footer rows while the empty state is active, count as one column
      // Otherwise, use the number of body columns, if present
      const columnsCount = emptyState ? 1 : (rowsCount && bodyColumns?.length) || 0;
      this.$.table.setAttribute('aria-colcount', columnsCount);

      this.__a11yUpdateHeaderRows();
      this.__a11yUpdateFooterRows();
    }

    /** @private */
    __a11yUpdateHeaderRows() {
      this.__a11yUpdateRowIndices(this.$.header, 0);
    }

    /** @private */
    __a11yUpdateFooterRows() {
      const headerRowCount = this.__a11yGetHeaderRowCount(this._columnTree);
      const bodyRowCount = this.__a11yGetBodyRowCount(this._flatSize, this.__emptyState);
      this.__a11yUpdateRowIndices(this.$.footer, headerRowCount + bodyRowCount);
    }

    /**
     * Numbers the visible rows of a header or footer section, starting after `offset`.
     * @private
     */
    __a11yUpdateRowIndices(section, offset) {
      let rowIndex = offset;
      iterateChildren(section, (row) => {
        if (row.hidden) {
          row.removeAttribute('aria-rowindex');
        } else {
          rowIndex += 1;
          row.setAttribute('aria-rowindex', rowIndex);
        }
      });
    }

    /**
     * @param {!HTMLElement} row
     * @param {boolean} selected
     * @private
     */
    __a11yUpdateRowSelected(row, selected) {
      // Jaws reads selection only for rows, NVDA only for cells
      row.setAttribute('aria-selected', Boolean(selected));
      iterateRowCells(row, (cell) => {
        cell.setAttribute('aria-selected', Boolean(selected));
      });
    }

    /**
     * @param {!HTMLElement} row
     * @private
     */
    __a11yUpdateRowExpanded(row) {
      const toggleCell = findTreeToggleCell(row);
      if (this.__isRowExpandable(row)) {
        row.setAttribute('aria-expanded', 'false');
        toggleCell?.setAttribute('aria-expanded', 'false');
      } else if (this.__isRowCollapsible(row)) {
        row.setAttribute('aria-expanded', 'true');
        toggleCell?.setAttribute('aria-expanded', 'true');
      } else {
        row.removeAttribute('aria-expanded');
        toggleCell?.removeAttribute('aria-expanded');
      }
    }

    /** @private */
    __a11yUpdateSorters() {
      Array.from(this.querySelectorAll('vaadin-grid-sorter')).forEach((sorter) => {
        sorter.__updateAccessibleName?.();

        const cell = getClosestCell(sorter);
        if (cell) {
          cell.setAttribute(
            'aria-sort',
            {
              asc: 'ascending',
              desc: 'descending',
            }[String(sorter.direction)] || 'none',
          );
        }
      });
    }
  };
