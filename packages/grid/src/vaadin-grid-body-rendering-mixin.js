/**
 * @license
 * Copyright (c) 2016 - 2026 Vaadin Ltd.
 * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
 */
import { html, noChange, nothing, render } from 'lit';
import { cache } from 'lit/directives/cache.js';
import { classMap } from 'lit/directives/class-map.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import { repeat } from 'lit/directives/repeat.js';
import { styleMap } from 'lit/directives/style-map.js';
import { microTask } from '@vaadin/component-base/src/async.js';
import { Debouncer } from '@vaadin/component-base/src/debounce.js';
import { parsePartNames, partMap } from '@vaadin/component-base/src/directives/part-map.js';
import { generateUniqueId } from '@vaadin/component-base/src/unique-id-utils.js';
import { bodyCell } from './directives/body-cell-directive.js';
import { bodyRow } from './directives/body-row-directive.js';
import { cellContent } from './directives/cell-content-directive.js';
import { detailsCell } from './directives/details-cell-directive.js';
import { sizerCell } from './directives/sizer-cell-directive.js';

/**
 * A mixin providing rendering of body rows.
 */
export const BodyRenderingMixin = (superClass) =>
  class BodyRenderingMixin extends superClass {
    /** @private */
    __createBodyRow() {
      const renderRoot = document.createDocumentFragment();
      render(this.#bodyRowTemplate(), renderRoot, { host: this });

      const row = renderRoot.firstElementChild;
      row.__id = generateUniqueId();
      row.__renderRoot = renderRoot;
      return row;
    }

    /** @private */
    __scheduleRenderBody() {
      this.__renderBodyDebouncer = Debouncer.debounce(this.__renderBodyDebouncer, microTask, () => {
        this.__renderBody();
      });
    }

    /** @private */
    __renderBody() {
      this.__renderBodyDebouncer?.cancel();

      [...this.$.items.children].forEach((row) => {
        this.__renderBodyRow(row);
      });
    }

    /** @private */
    __renderBodyRow(row, { runRenderers = false } = {}) {
      const item = this.__getRowItem(row);
      if (item) {
        // Set the item before rendering, the row template reads the row model
        row._item = item;
      }

      const state = this.#getRowState(row);
      render(this.#bodyRowTemplate(state), row.__renderRoot, { host: this });

      const cells = [...row.children];
      cells.forEach((cell) => {
        cell.__parentRow = row;
      });
      row.__cells = cells.filter((cell) => cell.classList.contains('body-cell'));

      if (!item) {
        return;
      }

      const model = this.__getRowModel(row);

      this._filterDragAndDrop(row, model);
      this.__updateDragSourceParts(row, model);

      if (runRenderers) {
        cells.forEach((cell) => {
          if (cell._column && !cell._column.isConnected) {
            return;
          }
          if (cell._renderer) {
            const owner = cell._column || this;
            cell._renderer.call(owner, cell._content, owner, model);
          }
        });
      }

      this._updateDetailsCellHeight(row);

      this.__a11yUpdateRowExpanded(row, model.expanded);
    }

    /** @private */
    __scheduleRenderSizer() {
      this.__renderSizerDebouncer = Debouncer.debounce(this.__renderSizerDebouncer, microTask, () => {
        this.__renderSizer();
      });
    }

    /** @private */
    __renderSizer() {
      this.__renderSizerDebouncer?.cancel();

      if (!this._columnTree) {
        return;
      }

      render(this.#sizerRowTemplate(), this.$.sizer, { host: this });
    }

    #getRowState(row) {
      const columns = this._columnTree.at(-1).toSorted((a, b) => a._order - b._order);
      const visibleColumns = columns.filter((column) => !column.hidden);
      const { index } = row;
      const model = this.__getRowModel(row);
      const isExpanded = !!model.expanded;
      const isCollapsed = !!this.__isRowExpandable(row);

      // Set level for the expandable rows itself, and all the nested rows.
      const hasLevel = model.level > 0 || isExpanded || isCollapsed;

      return {
        rowId: row.__id,
        item: this.__getRowItem(row),
        model,
        ariaRowIndex: index === undefined ? undefined : index + this.__a11yGetHeaderRowCount(this._columnTree) + 1,
        ariaLevel: hasLevel ? model.level + 1 : undefined,
        isFirstRow: index === 0,
        isLastRow: index === this._flatSize - 1,
        isOddRow: index % 2 === 1,
        isEvenRow: index % 2 === 0,
        isExpanded,
        isCollapsed,
        isSelected: !!model.selected,
        isNonselectable: this.__isItemSelectable(model.item) === false,
        isDetailsOpened: !!model.detailsOpened,
        cells: columns.map((column) => {
          return {
            column,
            isFirstCell: column === visibleColumns.at(0),
            isLastCell: column === visibleColumns.at(-1),
          };
        }),
      };
    }

    #bodyRowTemplate = ({
      rowId,
      item,
      model,
      ariaRowIndex,
      ariaLevel,
      isFirstRow,
      isLastRow,
      isOddRow,
      isEvenRow,
      isExpanded,
      isCollapsed,
      isSelected,
      isNonselectable,
      isDetailsOpened,
      cells,
    } = {}) => {
      const rowParts = {
        'first-row': isFirstRow,
        'last-row': isLastRow,
        'odd-row': isOddRow,
        'even-row': isEvenRow,
        'expanded-row': isExpanded,
        'collapsed-row': isCollapsed,
        'selected-row': isSelected,
        'nonselectable-row': isNonselectable,
        'details-opened-row': isDetailsOpened,
      };

      return html`
        <tr
          role="row"
          tabindex="-1"
          part="row body-row${partMap(rowParts)}"
          class="row body-row${classMap(rowParts)}"
          aria-rowindex="${ifDefined(ariaRowIndex)}"
          aria-level="${ifDefined(ariaLevel)}"
          aria-selected="${isSelected}"
          ?first="${isFirstRow}"
          ?last="${isLastRow}"
          ?odd="${isOddRow}"
          ?even="${isEvenRow}"
          ?expanded="${isExpanded}"
          ?collapsed="${isCollapsed}"
          ?selected="${isSelected}"
          ?nonselectable="${isNonselectable}"
          ?details-opened="${isDetailsOpened}"
          ?loading="${!item}"
          ${bodyRow()}
        >
          ${repeat(
            cells ?? [],
            ({ column }) => column._id,
            ({ column, isFirstCell, isLastCell }) => {
              if (column.hidden || column._bodyContentHidden) {
                return cache(nothing);
              }

              const cellParts = {
                'first-column-cell': isFirstCell,
                'last-column-cell': isLastCell,
                'frozen-cell': column.frozen,
                'last-frozen-cell': column._lastFrozen,
                'frozen-to-end-cell': column.frozenToEnd,
                'first-frozen-to-end-cell': column._firstFrozenToEnd,
                'first-row-cell': isFirstRow,
                'last-row-cell': isLastRow,
                'odd-row-cell': isOddRow,
                'even-row-cell': isEvenRow,
                'expanded-row-cell': isExpanded,
                'collapsed-row-cell': isCollapsed,
                'selected-row-cell': isSelected,
                'nonselectable-row-cell': isNonselectable,
                'details-opened-row-cell': isDetailsOpened,
                'loading-row-cell': !item,
              };

              const customCellParts = item ? parsePartNames(this.cellPartNameGenerator?.(column, model)) : {};

              return cache(html`
                <td
                  role="${column.rowHeader ? 'rowheader' : 'gridcell'}"
                  part="cell body-cell${partMap({ ...cellParts, ...customCellParts })}"
                  class="cell body-cell${classMap(cellParts)}"
                  style="${styleMap({
                    width: column.width,
                    'flex-grow': column.flexGrow,
                  })}"
                  ?first-column="${isFirstCell}"
                  ?last-column="${isLastCell}"
                  ?frozen="${column.frozen}"
                  ?last-frozen="${column._lastFrozen}"
                  ?frozen-to-end="${column.frozenToEnd}"
                  ?first-frozen-to-end="${column._firstFrozenToEnd}"
                  tabindex="${column._focusButtonMode ? nothing : '-1'}"
                  aria-controls="${this.rowDetailsRenderer ? `vaadin-grid-details-cell-${rowId}` : nothing}"
                  aria-selected="${isSelected}"
                  @keydown="${this.__onCellKeyDown}"
                  @mousedown="${this.__onCellMouseDown}"
                  @mouseenter="${this.__onCellMouseEnter}"
                  @mouseleave="${this.__onCellMouseLeave}"
                  ${bodyCell(this, column)}
                >
                  ${cellContent(this, `vaadin-grid-body-cell-content-${rowId}-${column._id}`, {
                    textAlign: column.textAlign,
                    focusButton: column._focusButtonMode,
                  })}
                </td>
              `);
            },
          )}
          ${
            this.rowDetailsRenderer
              ? html`
                  <td
                    id="vaadin-grid-details-cell-${rowId}"
                    role="gridcell"
                    part="cell details-cell${partMap(
                      item ? parsePartNames(this.cellPartNameGenerator?.(undefined, model)) : {},
                    )}"
                    class="cell details-cell"
                    tabindex="-1"
                    frozen
                    aria-selected="${isSelected}"
                    ?hidden="${!isDetailsOpened}"
                    ._renderer="${isDetailsOpened ? this.rowDetailsRenderer : noChange}"
                    @keydown="${this.__onCellKeyDown}"
                    @mousedown="${this.__onCellMouseDown}"
                    @mouseenter="${this.__onCellMouseEnter}"
                    @mouseleave="${this.__onCellMouseLeave}"
                    ${detailsCell(this)}
                  >
                    ${cellContent(this, `vaadin-grid-details-cell-content-${rowId}`)}
                  </td>
                `
              : nothing
          }
        </tr>
      `;
    };

    #sizerRowTemplate = () => {
      return repeat(
        this._getColumnsInOrder(),
        (column) => column._id,
        (column) => {
          // The frozen-to-end states are left out to keep correct scrollWidth
          const cellParts = {
            'frozen-cell': column.frozen,
            'last-frozen-cell': column._lastFrozen,
          };

          return html`
            <td
              part="cell body-cell${partMap(cellParts)}"
              class="cell body-cell${classMap(cellParts)}"
              style="${styleMap({
                width: column.width,
                'flex-grow': column.flexGrow,
              })}"
              ?frozen="${column.frozen}"
              ?last-frozen="${column._lastFrozen}"
              ${sizerCell(column)}
            >
              ${cellContent(this, `vaadin-grid-sizer-cell-content-${column._id}`)}
            </td>
          `;
        },
      );
    };
  };
