/**
 * @license
 * Copyright (c) 2016 - 2026 Vaadin Ltd.
 * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
 */
import { microTask, timeOut } from '@vaadin/component-base/src/async.js';
import { Debouncer } from '@vaadin/component-base/src/debounce.js';
import { ColumnObserver } from './vaadin-grid-helpers.js';

function arrayEquals(arr1, arr2) {
  if (!arr1 || !arr2 || arr1.length !== arr2.length) {
    return false;
  }

  for (let i = 0, l = arr1.length; i < l; i++) {
    // Check if we have nested arrays
    if (arr1[i] instanceof Array && arr2[i] instanceof Array) {
      // Recurse into the nested arrays
      if (!arrayEquals(arr1[i], arr2[i])) {
        return false;
      }
    } else if (arr1[i] !== arr2[i]) {
      return false;
    }
  }
  return true;
}

export const DynamicColumnsMixin = (superClass) =>
  class DynamicColumnsMixin extends superClass {
    static get properties() {
      return {
        /**
         * @protected
         */
        _columnTree: {
          type: Object,
          sync: true,
        },

        /**
         * The list of columns for a column configurator that targets the
         * grid, provided by Vaadin Flow, where the columns are managed on
         * the server. When set, a configurator lists these entries instead
         * of the columns of the grid. Showing or hiding columns in the
         * configurator then changes no column: the configurator fires the
         * internal `column-configurator-visibility-change` event on the
         * grid, with `detail.changes` as an array of `{ key, hidden }`
         * objects for the column entries that changed, and `detail.id`, a
         * number that is higher for each event of the grid. The list is
         * expected to be set again with the resulting state and the id of
         * the last handled event. Until then, configurators show the
         * changes of the events that the list does not include.
         *
         * The value is an object with the following properties:
         * - `revision`: a number that changes with every new value.
         * - `lastChangeId`: the `detail.id` of the last
         *   `column-configurator-visibility-change` event that the value
         *   includes, or 0 when there is none. A value replaces the changes
         *   of the events up to that id, even when it sets another state,
         *   and keeps showing the changes of later events.
         * - `items`: the entries in list order. A column entry has `key`,
         *   the `_flowId` of the column, `name`, and the `hidden` and
         *   `hidingDisabled` flags. A column group entry has `key`, unique
         *   among the entries and only used to tell them apart, `name`,
         *   and the `children` entries. Names are shown as given.
         *
         * Internal API for the Vaadin Flow integration.
         * @type {{ revision: number, lastChangeId: number, items: !Array<!Object> } | undefined}
         * @protected
         */
        _columnConfiguratorItems: {
          type: Object,
          attribute: false,
        },
      };
    }

    /** @protected */
    ready() {
      super.ready();
      this._addNodeObserver();
    }

    /** @private */
    _hasColumnGroups(columns) {
      return columns.some((column) => column.localName === 'vaadin-grid-column-group');
    }

    /**
     * @param {!GridColumnGroup} el
     * @return {!Array<!GridColumn>}
     * @protected
     */
    _getChildColumns(el) {
      return ColumnObserver.getColumns(el);
    }

    /** @private */
    _flattenColumnGroups(columns) {
      return columns
        .map((col) => {
          if (col.localName === 'vaadin-grid-column-group') {
            return this._getChildColumns(col);
          }
          return [col];
        })
        .reduce((prev, curr) => {
          return prev.concat(curr);
        }, []);
    }

    /** @private */
    _getColumnTree() {
      const rootColumns = ColumnObserver.getColumns(this);
      const columnTree = [rootColumns];

      let c = rootColumns;
      while (this._hasColumnGroups(c)) {
        c = this._flattenColumnGroups(c);
        columnTree.push(c);
      }

      return columnTree;
    }

    /** @protected */
    _debounceUpdateColumnTree() {
      this.__updateColumnTreeDebouncer = Debouncer.debounce(this.__updateColumnTreeDebouncer, microTask, () =>
        this._updateColumnTree(),
      );
    }

    /** @protected */
    _updateColumnTree() {
      const columnTree = this._getColumnTree();

      if (!arrayEquals(columnTree, this._columnTree)) {
        this._columnTree = columnTree;
      }
    }

    /** @private */
    _addNodeObserver() {
      this._observer = new ColumnObserver(this, (_addedColumns, removedColumns) => {
        const allRemovedCells = removedColumns.flatMap((c) => c._allCells);
        const filterNotConnected = (element) =>
          allRemovedCells.filter((cell) => cell?._content.contains(element)).length;

        this.__removeSorters(this._sorters.filter(filterNotConnected));
        this.__removeFilters(this._filters.filter(filterNotConnected));
        this._debounceUpdateColumnTree();

        this._debouncerCheckImports = Debouncer.debounce(
          this._debouncerCheckImports,
          timeOut.after(2000),
          this._checkImports.bind(this),
        );

        this._ensureFirstPageLoaded();
      });
    }

    /** @protected */
    _checkImports() {
      [
        'vaadin-grid-column-group',
        'vaadin-grid-filter',
        'vaadin-grid-filter-column',
        'vaadin-grid-tree-toggle',
        'vaadin-grid-selection-column',
        'vaadin-grid-sort-column',
        'vaadin-grid-sorter',
      ].forEach((elementName) => {
        const element = this.querySelector(elementName);
        if (element && !customElements.get(elementName)) {
          console.warn(`Make sure you have imported the required module for <${elementName}> element.`);
        }
      });
    }

    /**
     * @param {!Node} node
     * @return {boolean}
     * @protected
     */
    _isColumnElement(node) {
      return node.nodeType === Node.ELEMENT_NODE && /\bcolumn\b/u.test(node.localName);
    }

    /**
     * Shows or hides the given leaf columns on behalf of the user, and fires
     * one `column-visibility-change` event with the columns that changed.
     * Columns with `hidingDisabled` and columns that are already in the
     * requested state are left out. No event is fired when nothing changed.
     *
     * @param {!Array<!GridColumn>} columns the leaf columns to show or hide
     * @param {boolean} hidden whether to hide the columns
     * @protected
     */
    _setColumnsHidden(columns, hidden) {
      const changedColumns = columns.filter((column) => !column.hidingDisabled && !!column.hidden !== hidden);
      if (changedColumns.length === 0) {
        return;
      }

      changedColumns.forEach((column) => {
        column.hidden = hidden;
      });

      this.dispatchEvent(
        new CustomEvent('column-visibility-change', {
          detail: {
            columns: changedColumns,
          },
        }),
      );
    }
  };
