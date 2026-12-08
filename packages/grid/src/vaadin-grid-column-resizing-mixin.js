/**
 * @license
 * Copyright (c) 2016 - 2026 Vaadin Ltd.
 * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
 */
import { addListener } from '@vaadin/component-base/src/gestures.js';

export const ColumnResizingMixin = (superClass) =>
  class ColumnResizingMixin extends superClass {
    /** @protected */
    ready() {
      super.ready();
      const scroller = this.$.scroller;
      addListener(scroller, 'track', this._onHeaderTrack.bind(this));

      // Cancel resizing on multi-touch (e.g. pinch-zoom)
      scroller.addEventListener('touchstart', (e) => {
        if (e.touches.length > 1) {
          scroller.removeAttribute('column-resizing');
        }
      });

      // Disallow scrolling while resizing, but allow multi-touch gestures
      scroller.addEventListener('touchmove', (e) => {
        if (e.touches.length > 1) {
          scroller.removeAttribute('column-resizing');
          return;
        }
        if (scroller.hasAttribute('column-resizing')) {
          e.preventDefault();
        }
      });

      // Disable contextmenu on any resize separator.
      scroller.addEventListener('contextmenu', (e) => e.target.part.contains('resize-handle') && e.preventDefault());

      // Disable native cell focus when resizing
      scroller.addEventListener('mousedown', (e) => e.target.part.contains('resize-handle') && e.preventDefault());
    }

    /** @private */
    _onHeaderTrack(e) {
      const handle = e.target;
      if (handle.part.contains('resize-handle')) {
        // Ignore track events after multi-touch cancelled resizing
        if (e.detail.state !== 'start' && !this.$.scroller.hasAttribute('column-resizing')) {
          return;
        }

        const cell = handle.parentElement;
        let column = cell._column;

        this.$.scroller.toggleAttribute('column-resizing', true);

        // Get the target column to resize
        while (column.localName === 'vaadin-grid-column-group') {
          column = column._childColumns
            .slice(0)
            .sort((a, b) => a._order - b._order)
            .filter((column) => !column.hidden)
            .pop();
        }

        const isRTL = this.__isRTL;
        const eventX = e.detail.x;
        const targetCell = column._headerCell;
        const columnRowCells = [...targetCell.parentElement.children];
        // Resize the target column
        if (targetCell.offsetWidth) {
          const minWidth = this.__getMinColumnWidth(targetCell);

          let maxWidth;

          const cellWidth = targetCell.offsetWidth;
          const cellRect = targetCell.getBoundingClientRect();

          // For cells frozen to end, resize handle is flipped horizontally.
          if (targetCell.hasAttribute('frozen-to-end')) {
            maxWidth = cellWidth + (isRTL ? eventX - cellRect.right : cellRect.left - eventX);
          } else {
            maxWidth = cellWidth + (isRTL ? cellRect.left - eventX : eventX - cellRect.right);
          }

          column.width = `${Math.max(minWidth, maxWidth)}px`;
          column.flexGrow = 0;
        }
        // Fix width and flex-grow for all preceding columns
        columnRowCells.slice(0, columnRowCells.indexOf(targetCell)).forEach((cell) => {
          cell._column.width = `${cell.offsetWidth}px`;
          cell._column.flexGrow = 0;
        });

        // Flush the scheduled header/footer render to apply the new widths
        // to the cells before measuring the layout below
        this.__renderHeaderFooterDebouncer?.flush();

        const cellFrozenToEnd = this._frozenToEndCells[0];

        // When handle moves below the cell frozen to end, scroll into view.
        if (cellFrozenToEnd && this.$.table.scrollWidth > this.$.table.offsetWidth) {
          const frozenRect = cellFrozenToEnd.getBoundingClientRect();
          const offset = eventX - (isRTL ? frozenRect.right : frozenRect.left);

          if ((isRTL && offset <= 0) || (!isRTL && offset >= 0)) {
            this.$.table.scrollLeft += offset;
          }
        }

        if (e.detail.state === 'end') {
          this.$.scroller.toggleAttribute('column-resizing', false);
          this.dispatchEvent(
            new CustomEvent('column-resize', {
              detail: { resizedColumn: column },
            }),
          );
        }

        this.__updateHorizontalScrollPosition();
      }
    }

    /** @private */
    __getMinColumnWidth(cell) {
      const style = getComputedStyle(cell._content);
      return (
        10 +
        parseInt(style.paddingLeft) +
        parseInt(style.paddingRight) +
        parseInt(style.borderLeftWidth) +
        parseInt(style.borderRightWidth) +
        parseInt(style.marginLeft) +
        parseInt(style.marginRight)
      );
    }

    /**
     * Returns whether the user is allowed to resize the column and the
     * column is rendered, so that its width can be measured.
     *
     * @param {!GridColumn} column
     * @return {boolean}
     * @protected
     */
    _canResizeColumn(column) {
      return !!column.resizable && !column.hidden && column._sizerCell?.offsetWidth > 0;
    }

    /**
     * Changes the width of the column by the given number of pixels on
     * behalf of the user and fires the `column-resize` event.
     *
     * @param {!GridColumn} column
     * @param {number} delta
     * @protected
     */
    _resizeColumnBy(column, delta) {
      if (!this._canResizeColumn(column)) {
        return;
      }

      const currentWidth = column._sizerCell.offsetWidth;
      const minWidth = column._headerCell ? this.__getMinColumnWidth(column._headerCell) : 10;
      const width = Math.max(minWidth, currentWidth + delta);
      if (width === currentWidth && column.flexGrow === 0) {
        return;
      }

      column.width = `${width}px`;
      column.flexGrow = 0;
      this.dispatchEvent(new CustomEvent('column-resize', { detail: { resizedColumn: column } }));
    }
  };
