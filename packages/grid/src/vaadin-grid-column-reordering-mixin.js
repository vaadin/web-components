/**
 * @license
 * Copyright (c) 2016 - 2026 Vaadin Ltd.
 * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
 */
import { isTouch } from '@vaadin/component-base/src/browser-utils.js';
import { addListener } from '@vaadin/component-base/src/gestures.js';
import { iterateChildren, updateColumnOrders } from './vaadin-grid-helpers.js';

export const ColumnReorderingMixin = (superClass) =>
  class ColumnReorderingMixin extends superClass {
    static get properties() {
      return {
        /**
         * Set to true to allow column reordering.
         * @attr {boolean} column-reordering-allowed
         */
        columnReorderingAllowed: {
          type: Boolean,
          value: false,
        },

        /** @private */
        _orderBaseScope: {
          type: Number,
          value: 10000000,
        },
      };
    }

    static get observers() {
      return ['_updateOrders(_columnTree)'];
    }

    /** @protected */
    ready() {
      super.ready();
      addListener(this, 'track', this._onTrackEvent);
      this._reorderGhost = this.shadowRoot.querySelector('.reorder-ghost');

      this.addEventListener('touchstart', this._onTouchStart.bind(this));
      this.addEventListener('touchmove', this._onTouchMove.bind(this));
      this.addEventListener('touchend', this._onTouchEnd.bind(this));
      this.addEventListener('contextmenu', this._onContextMenu.bind(this));
    }

    /** @private */
    _onContextMenu(e) {
      if (this.hasAttribute('reordering')) {
        e.preventDefault();

        // A contextmenu event is fired on mobile Chrome on long-press
        // (which should start reordering). Don't end the reorder on touch devices.
        if (!isTouch) {
          // Context menu cancels the track gesture on desktop without firing an end event.
          // End the reorder manually.
          this._onTrackEnd();
        }
      }
    }

    /** @private */
    _cancelReorderForMultiTouch(e) {
      if (e.touches.length > 1) {
        clearTimeout(this._startTouchReorderTimeout);
        if (this._draggedColumn) {
          this._onTrackEnd();
        }
        return true;
      }
      return false;
    }

    /** @private */
    _onTouchStart(e) {
      if (this._cancelReorderForMultiTouch(e)) {
        return;
      }

      // Touch event, delay activation by 100ms
      this._startTouchReorderTimeout = setTimeout(() => {
        this._onTrackStart({
          detail: {
            x: e.touches[0].clientX,
            y: e.touches[0].clientY,
          },
        });
      }, 100);
    }

    /** @private */
    _onTouchMove(e) {
      if (this._cancelReorderForMultiTouch(e)) {
        return;
      }

      if (this._draggedColumn) {
        e.preventDefault();
      }
      clearTimeout(this._startTouchReorderTimeout);
    }

    /** @private */
    _onTouchEnd() {
      clearTimeout(this._startTouchReorderTimeout);
      this._onTrackEnd();
    }

    /** @private */
    _onTrackEvent(e) {
      if (e.detail.state === 'start') {
        const path = e.composedPath();
        const headerCell = path[path.indexOf(this.$.header) - 2];
        if (!headerCell || !headerCell._content) {
          // Not a header column
          return;
        }

        if (headerCell._content.matches(':focus-within')) {
          // Something was focused inside the cell
          return;
        }

        if (this.$.scroller.hasAttribute('column-resizing')) {
          // Resizing is in progress
          return;
        }

        if (!this._touchDevice) {
          // Not a touch device
          this._onTrackStart(e);
        }
      } else if (e.detail.state === 'track') {
        this._onTrack(e);
      } else if (e.detail.state === 'end') {
        this._onTrackEnd(e);
      }
    }

    /** @private */
    _onTrackStart(e) {
      if (!this.columnReorderingAllowed) {
        return;
      }

      // Cancel reordering if there are draggable nodes on the event path following this element
      const path = e.composedPath?.();
      if (path?.slice(0, Math.max(0, path.indexOf(this))).some((node) => node.draggable)) {
        return;
      }

      const headerCell = this._cellFromPoint(e.detail.x, e.detail.y);
      if (!headerCell || !headerCell.part.contains('header-cell')) {
        return;
      }

      this.toggleAttribute('reordering', true);
      this._draggedColumn = headerCell._column;
      while (this._draggedColumn.parentElement.childElementCount === 1) {
        // This is the only column in the group, drag the whole group instead
        this._draggedColumn = this._draggedColumn.parentElement;
      }
      this._setSiblingsReorderStatus(this._draggedColumn, 'allowed');
      this._draggedColumn._reorderStatus = 'dragging';

      this._updateGhost(headerCell);
      this._reorderGhost.style.visibility = 'visible';
      this._updateGhostPosition(e.detail.x, this._touchDevice ? e.detail.y - 50 : e.detail.y);
      this._autoScroller();
    }

    /** @private */
    _onTrack(e) {
      if (!this._draggedColumn) {
        // Reordering didn't start. Skip this event.
        return;
      }

      const targetCell = this._cellFromPoint(e.detail.x, e.detail.y);
      if (!targetCell) {
        return;
      }

      const targetColumn = this._getTargetColumn(targetCell, this._draggedColumn);
      if (
        this._isSwapAllowed(this._draggedColumn, targetColumn) &&
        this._isSwappableByPosition(targetColumn, e.detail.x)
      ) {
        // Get the header level of the target column (and the dragged column)
        const columnTreeLevel = this._columnTree.findIndex((level) => level.includes(targetColumn));
        // Get the columns on that level in visual order
        const levelColumnsInOrder = this._getColumnsInOrder(columnTreeLevel);

        // Index of the column being dragged
        const startIndex = levelColumnsInOrder.indexOf(this._draggedColumn);
        // Index of the column being dragged over
        const endIndex = levelColumnsInOrder.indexOf(targetColumn);

        // Direction of iteration
        const direction = startIndex < endIndex ? 1 : -1;

        // Iteratively swap all the columns from the dragged column to the target column
        for (let i = startIndex; i !== endIndex; i += direction) {
          this._swapColumnOrders(this._draggedColumn, levelColumnsInOrder[i + direction]);
        }

        this.__renderBody();
        this.__renderSizer();
        this.__renderHeaderFooter();
      }

      this._updateGhostPosition(e.detail.x, this._touchDevice ? e.detail.y - 50 : e.detail.y);
      this._lastDragClientX = e.detail.x;
    }

    /** @private */
    _onTrackEnd() {
      if (!this._draggedColumn) {
        // Reordering didn't start. Skip this event.
        return;
      }

      this.toggleAttribute('reordering', false);
      this._draggedColumn._reorderStatus = '';
      this._setSiblingsReorderStatus(this._draggedColumn, '');
      this._draggedColumn = null;
      this._lastDragClientX = null;
      this._reorderGhost.style.visibility = 'hidden';

      this.__dispatchColumnReorder();
    }

    /** @private */
    __dispatchColumnReorder() {
      this.dispatchEvent(
        new CustomEvent('column-reorder', {
          detail: {
            columns: this._getColumnsInOrder(),
            allColumns: this._columnTree.at(-1).toSorted((a, b) => a._order - b._order),
          },
        }),
      );
    }

    /**
     * Returns whether the user is allowed to move the column (or column
     * group) by one position among its sibling columns, hidden ones
     * included: `-1` towards the start, `1` towards the end.
     *
     * @param {!GridColumn} column
     * @param {number} direction
     * @return {boolean}
     * @protected
     */
    _canMoveColumn(column, direction) {
      if (!this.columnReorderingAllowed) {
        return false;
      }
      const siblings = this._getChildColumnsInOrder(column.parentElement);
      return !!this._isSwapAllowed(column, siblings[siblings.indexOf(column) + direction]);
    }

    /**
     * Moves the column (or column group) by one position on behalf of the
     * user and fires the `column-reorder` event.
     *
     * @param {!GridColumn} column
     * @param {number} direction
     * @protected
     */
    _moveColumn(column, direction) {
      if (!this._canMoveColumn(column, direction)) {
        return;
      }
      const siblings = this._getChildColumnsInOrder(column.parentElement);
      this._swapColumnOrders(column, siblings[siblings.indexOf(column) + direction]);
      this.__dispatchColumnReorder();
    }

    /**
     * Returns whether the user is allowed to freeze and unfreeze the
     * column (or column group): it is a child of the grid and all of its
     * columns are `freezable`.
     *
     * @param {!GridColumn} column
     * @return {boolean}
     * @protected
     */
    _canFreezeColumn(column) {
      const leafColumns = this._columnTree.at(-1).filter((leaf) => column.contains(leaf));
      return column.parentElement === this && leafColumns.length > 0 && leafColumns.every((leaf) => leaf.freezable);
    }

    /**
     * Freezes the column (or column group) to the start or to the end of
     * the grid, or unfreezes it, on behalf of the user. The column moves
     * next to the other columns frozen to the same side. Fires the
     * `column-freeze` event, and the `column-reorder` event if the column
     * moved.
     *
     * @param {!GridColumn} column
     * @param {'start' | 'end' | null} position
     * @protected
     */
    _freezeColumn(column, position) {
      const frozen = position === 'start';
      const frozenToEnd = position === 'end';
      if (!this._canFreezeColumn(column) || (!!column.frozen === frozen && !!column.frozenToEnd === frozenToEnd)) {
        return;
      }

      const siblings = this._getChildColumnsInOrder();
      const others = siblings.filter((sibling) => sibling !== column);
      const startCount = others.filter((sibling) => sibling.frozen).length;
      const endCount = others.filter((sibling) => sibling.frozenToEnd).length;
      // An unfrozen column stays next to the side it was frozen to
      const toStart = frozen || (!frozenToEnd && column.frozen);
      const newOrder = others.toSpliced(toStart ? startCount : others.length - endCount, 0, column);
      const moved = newOrder.some((sibling, index) => sibling !== siblings[index]);
      if (moved) {
        const orders = siblings.map((sibling) => sibling._order);
        newOrder.forEach((sibling, index) => {
          sibling._order = orders[index];
        });
      }

      // A group does not pass an unset frozen state on to its columns
      this._columnTree
        .flat()
        .filter((col) => column.contains(col))
        .forEach((col) => {
          col.frozen = frozen;
          col.frozenToEnd = frozenToEnd;
        });

      this.__scheduleRenderBody();
      this.__scheduleRenderSizer();
      this.__scheduleRenderHeaderFooter();
      this._debounceUpdateFrozenColumn();

      this.dispatchEvent(new CustomEvent('column-freeze', { detail: { column } }));
      if (moved) {
        this.__dispatchColumnReorder();
      }
    }

    /**
     * Returns the columns (or column groups) on the specified header level in visual order.
     * By default, the bottom level is used.
     *
     * @return {!Array<!GridColumn>}
     * @protected
     */
    _getColumnsInOrder(headerLevel = this._columnTree.length - 1) {
      return this._columnTree[headerLevel].filter((c) => !c.hidden).sort((b, a) => b._order - a._order);
    }

    /**
     * Returns the child columns (or column groups) of the grid or of the
     * given column group in visual order, hidden ones included.
     *
     * @param {!HTMLElement} parent
     * @return {!Array<!GridColumn>}
     * @protected
     */
    _getChildColumnsInOrder(parent = this) {
      return [...this._getChildColumns(parent)].sort((a, b) => (a._order || 0) - (b._order || 0));
    }

    /**
     * @param {number} x
     * @param {number} y
     * @return {HTMLElement | undefined}
     * @protected
     */
    _cellFromPoint(x = 0, y = 0) {
      if (!this._draggedColumn) {
        this.$.scroller.toggleAttribute('no-content-pointer-events', true);
      }
      const elementFromPoint = this.shadowRoot.elementFromPoint(x, y);
      this.$.scroller.toggleAttribute('no-content-pointer-events', false);

      return this._getCellFromElement(elementFromPoint);
    }

    /** @private */
    _getCellFromElement(element) {
      if (element) {
        // Check if element is a cell
        if (element._column) {
          return element;
        }
        // Check if element is the cell of a focus button mode column
        const { parentElement } = element;
        if (parentElement?._focusButton === element) {
          return parentElement;
        }
      }
      return null;
    }

    /**
     * @param {number} eventClientX
     * @param {number} eventClientY
     * @protected
     */
    _updateGhostPosition(eventClientX, eventClientY) {
      const ghostRect = this._reorderGhost.getBoundingClientRect();
      // // This is where we want to position the ghost
      const targetLeft = eventClientX - ghostRect.width / 2;
      const targetTop = eventClientY - ghostRect.height / 2;
      // Current position
      const _left = parseInt(this._reorderGhost._left || 0);
      const _top = parseInt(this._reorderGhost._top || 0);
      // Reposition the ghost
      this._reorderGhost._left = _left - (ghostRect.left - targetLeft);
      this._reorderGhost._top = _top - (ghostRect.top - targetTop);
      this._reorderGhost.style.transform = `translate(${this._reorderGhost._left}px, ${this._reorderGhost._top}px)`;
    }

    /**
     * @param {!HTMLElement} cell
     * @return {!HTMLElement}
     * @protected
     */
    _updateGhost(cell) {
      const ghost = this._reorderGhost;
      ghost.textContent = cell._content.innerText;
      const style = window.getComputedStyle(cell);
      [
        'boxSizing',
        'display',
        'width',
        'height',
        'background',
        'alignItems',
        'padding',
        'border',
        'flex-direction',
        'overflow',
      ].forEach((propertyName) => {
        ghost.style[propertyName] = style[propertyName];
      });
      return ghost;
    }

    /** @private */
    _updateOrders(columnTree) {
      if (columnTree === undefined) {
        return;
      }

      // Reset all column orders
      columnTree[0].forEach((column) => {
        column._order = 0;
      });
      // Set order numbers to top-level columns
      updateColumnOrders(columnTree[0], this._orderBaseScope, 0);
    }

    /**
     * Resets the visual column order so that cells in every row reflect the
     * current DOM order of `<vaadin-grid-column>` elements.
     *
     * Intended to be called by Vaadin Flow's `GridColumnOrderHelper` (via
     * `executeJs`) to realign cell order with the column DOM order after an
     * earlier drag reorder, even when the column DOM order itself has not
     * changed (in which case the `_columnTree` observer does not fire and
     * `_renderColumnTree` does not re-render the rows).
     *
     * @private
     */
    _resetColumnOrder() {
      if (this._columnTree === undefined) {
        return;
      }

      // Each `_columnTree[level]` array is already in DOM order. If every
      // level's `_order` values are monotonically non-decreasing along that
      // array, cells are already in sync with DOM order and no work is needed.
      const alreadyInDomOrder = this._columnTree.every((level) =>
        level.every((column, i) => i === 0 || column._order >= level[i - 1]._order),
      );
      if (alreadyInDomOrder) {
        return;
      }

      this._columnTree = this._getColumnTree();
    }

    /**
     * @param {!GridColumn} column
     * @param {string} status
     * @protected
     */
    _setSiblingsReorderStatus(column, status) {
      iterateChildren(column.parentNode, (sibling) => {
        if (/column/u.test(sibling.localName) && this._isSwapAllowed(sibling, column)) {
          sibling._reorderStatus = status;
        }
      });
    }

    /** @protected */
    _autoScroller() {
      if (this._lastDragClientX) {
        const rightDiff = this._lastDragClientX - this.getBoundingClientRect().right + 50;
        const leftDiff = this.getBoundingClientRect().left - this._lastDragClientX + 50;

        if (rightDiff > 0) {
          this.$.table.scrollLeft += rightDiff / 10;
        } else if (leftDiff > 0) {
          this.$.table.scrollLeft -= leftDiff / 10;
        }
      }

      if (this._draggedColumn) {
        setTimeout(() => this._autoScroller(), 10);
      }
    }

    /**
     * @param {GridColumn | undefined} column1
     * @param {GridColumn | undefined} column2
     * @return {boolean | undefined}
     * @protected
     */
    _isSwapAllowed(column1, column2) {
      if (column1 && column2) {
        const differentColumns = column1 !== column2;
        const sameParent = column1.parentElement === column2.parentElement;
        const sameFrozen =
          (column1.frozen && column2.frozen) || // Both columns are frozen
          (column1.frozenToEnd && column2.frozenToEnd) || // Both columns are frozen to end
          (!column1.frozen && !column1.frozenToEnd && !column2.frozen && !column2.frozenToEnd);
        return differentColumns && sameParent && sameFrozen;
      }
    }

    /**
     * @param {!GridColumn} targetColumn
     * @param {number} clientX
     * @return {boolean}
     * @protected
     */
    _isSwappableByPosition(targetColumn, clientX) {
      const targetCell = Array.from(this.$.header.querySelectorAll('tr:not([hidden]) .header-cell')).find((cell) =>
        targetColumn.contains(cell._column),
      );
      const sourceCellRect = this.$.header
        .querySelector('tr:not([hidden]) [reorder-status=dragging]')
        .getBoundingClientRect();
      const targetRect = targetCell.getBoundingClientRect();
      if (targetRect.left > sourceCellRect.left) {
        return clientX > targetRect.right - sourceCellRect.width;
      }
      return clientX < targetRect.left + sourceCellRect.width;
    }

    /**
     * Swaps column orders and reorders cells in all rows.
     * @param {!GridColumn} column1
     * @param {!GridColumn} column2
     * @protected
     */
    _swapColumnOrders(column1, column2) {
      [column1._order, column2._order] = [column2._order, column1._order];

      this.__scheduleRenderBody();
      this.__scheduleRenderSizer();

      this.__scheduleRenderHeaderFooter();
      this._debounceUpdateFrozenColumn();
    }

    /**
     * @param {HTMLElement | undefined} targetCell
     * @param {GridColumn} draggedColumn
     * @return {GridColumn | undefined}
     * @protected
     */
    _getTargetColumn(targetCell, draggedColumn) {
      if (targetCell && draggedColumn) {
        let candidate = targetCell._column;
        while (candidate.parentElement !== draggedColumn.parentElement && candidate !== this) {
          candidate = candidate.parentElement;
        }
        if (candidate.parentElement === draggedColumn.parentElement) {
          return candidate;
        }
        return targetCell._column;
      }
    }
  };
