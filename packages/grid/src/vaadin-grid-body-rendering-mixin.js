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
 * Limits a body render to a row, a column or a cell. A scope without
 * `row` and `column` renders all body cells.
 *
 * @typedef {Object} GridBodyRenderScope
 * @property {HTMLElement} [row]
 * @property {GridColumn} [column]
 * @property {boolean} [forceRenderers] Run the renderers even if their dependencies did not change
 */

/**
 * A mixin providing rendering of body rows.
 */
export const BodyRenderingMixin = (superClass) =>
  class BodyRenderingMixin extends superClass {
    #bodyRenderScopes = [];
    #bodyRenderDebouncer;
    #sizerRenderDebouncer;

    /** @private */
    __createBodyRow() {
      const renderRoot = document.createDocumentFragment();
      render(this.#bodyRowTemplate(), renderRoot, { host: this });

      const row = renderRoot.firstElementChild;
      row.__id = generateUniqueId();
      row.__renderRoot = renderRoot;
      return row;
    }

    /**
     * @param {GridBodyRenderScope | GridBodyRenderScope[]} [scopes]
     * @private
     */
    __requestBodyRender(scopes = {}) {
      this.#bodyRenderScopes.push(...[scopes].flat());
      this.#bodyRenderDebouncer = Debouncer.debounce(this.#bodyRenderDebouncer, microTask, () => {
        this.__performBodyRender();
      });
    }

    /** @private */
    __performBodyRender() {
      const scopes = this.#bodyRenderScopes;
      if (scopes.length === 0) {
        return;
      }

      this.#bodyRenderScopes = [];
      this.#bodyRenderDebouncer?.cancel();

      [...this.$.items.children].forEach((row) => {
        const rowScopes = scopes.filter((scope) => !scope.row || scope.row === row);
        if (rowScopes.length > 0) {
          this.__renderBodyRow(row, rowScopes);
        }
      });
    }

    /**
     * @param {!HTMLElement} row
     * @param {GridBodyRenderScope | GridBodyRenderScope[]} [scopes]
     * @private
     */
    __renderBodyRow(row, scopes = {}) {
      scopes = [scopes].flat();

      // Hidden rows are not in use, the virtualizer renders them again when it reuses them
      if (row.hidden) {
        return;
      }

      const item = this.__getRowItem(row);
      if (item) {
        // Set the item before rendering, the row template reads the row model
        row._item = item;
      }

      const state = this.#getRowState(row);
      render(this.#bodyRowTemplate(state, scopes), row.__renderRoot, { host: this });

      const cells = [...row.children];
      cells.forEach((cell) => {
        cell.__parentRow = row;
      });
      row.__cells = cells.filter((cell) => cell.classList.contains('body-cell'));

      if (!item) {
        return;
      }

      const model = this.__getRowModel(row);

      cells.forEach((cell) => {
        const column = cell._column;
        if (column && !column.isConnected) {
          return;
        }

        const force = scopes.some((scope) => {
          return scope.forceRenderers && (!scope.column || scope.column === column);
        });
        this.#runRenderer(cell, model, force);
      });

      this._updateDetailsCellHeight(row);

      this.__a11yUpdateRowExpanded(row, model.expanded);
    }

    #runRenderer(cell, model, force) {
      const renderer = cell._column ? cell._column._getBodyCellRenderer?.(cell) : cell._renderer;
      if (!renderer) {
        return;
      }
      const deps = [renderer, ...Object.values(model)];
      if (!force && cell._rendererDeps?.every((dep, i) => dep === deps[i])) {
        return;
      }
      if (cell._rendererDeps && cell._rendererDeps[0] !== renderer) {
        cell._column?._clearCellContent(cell);
      }
      cell._renderer = renderer;
      cell._rendererDeps = deps;

      const owner = cell._column ?? this;
      renderer.call(owner, cell._content, owner, model);
    }

    /** @private */
    __requestSizerRender() {
      this.#sizerRenderDebouncer = Debouncer.debounce(this.#sizerRenderDebouncer, microTask, () => {
        this.__performSizerRender();
      });
    }

    /** @private */
    __performSizerRender() {
      if (!this.#sizerRenderDebouncer) {
        return;
      }

      this.#sizerRenderDebouncer.cancel();
      this.#sizerRenderDebouncer = undefined;

      render(this.#sizerRowTemplate(), this.$.sizer, { host: this });
    }

    #getRowState(row) {
      const columns = this._columnTree.at(-1).toSorted((a, b) => a._order - b._order);
      const visibleColumns = columns.filter((column) => !column.hidden);
      const { index } = row;
      const model = this.__getRowModel(row);
      const isExpanded = !!model.expanded;
      const isCollapsed = !!this.__isRowExpandable(row);
      const item = this.__getRowItem(row);
      const isLoading = this.loading || !item;

      // Set level for the expandable rows itself, and all the nested rows.
      const hasLevel = model.level > 0 || isExpanded || isCollapsed;

      return {
        rowId: row.__id,
        item,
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
        isDragDisabled: !this.rowsDraggable || isLoading || (!!this.dragFilter && !this.dragFilter(model)),
        isDropDisabled: !this.dropMode || isLoading || (!!this.dropFilter && !this.dropFilter(model)),
        isDragSource: !!item && this.__draggedItems.includes(item),
        cells: columns.map((column) => {
          return {
            column,
            isFirstCell: column === visibleColumns.at(0),
            isLastCell: column === visibleColumns.at(-1),
          };
        }),
      };
    }

    #bodyRowTemplate = (
      {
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
        isDragDisabled,
        isDropDisabled,
        isDragSource,
        cells,
      } = {},
      scopes = [],
    ) => {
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
        'drag-disabled-row': isDragDisabled,
        'drop-disabled-row': isDropDisabled,
        'drag-source-row': isDragSource,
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
          ?drag-disabled="${isDragDisabled}"
          ?drop-disabled="${isDropDisabled}"
          ?drag-source="${isDragSource}"
          ?loading="${!item}"
          ${bodyRow()}
        >
          ${repeat(
            cells ?? [],
            ({ column }) => column._id,
            ({ column, isFirstCell, isLastCell }) => {
              if (!scopes.some((scope) => !scope.column || scope.column === column)) {
                return noChange;
              }

              if (column.hidden || column._bodyContentHidden) {
                return cache(nothing);
              }

              const cellParts = {
                'first-column-cell': isFirstCell,
                'last-column-cell': isLastCell,
                'first-row-cell': isFirstRow,
                'last-row-cell': isLastRow,
                'odd-row-cell': isOddRow,
                'even-row-cell': isEvenRow,
                'expanded-row-cell': isExpanded,
                'collapsed-row-cell': isCollapsed,
                'selected-row-cell': isSelected,
                'nonselectable-row-cell': isNonselectable,
                'details-opened-row-cell': isDetailsOpened,
                'drag-disabled-row-cell': isDragDisabled,
                'drop-disabled-row-cell': isDropDisabled,
                'drag-source-row-cell': isDragSource,
                'loading-row-cell': !item,
              };

              const customCellParts = item ? parsePartNames(this.cellPartNameGenerator?.(column, model)) : {};

              return cache(html`
                <td
                  role="${column.rowHeader ? 'rowheader' : 'gridcell'}"
                  part="cell body-cell${partMap({ ...cellParts, ...customCellParts })}"
                  class="cell body-cell${classMap(cellParts)}"
                  ?first-column="${isFirstCell}"
                  ?last-column="${isLastCell}"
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
                    draggable: isDragDisabled === false,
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
                    ${cellContent(this, `vaadin-grid-details-cell-content-${rowId}`, {
                      draggable: isDragDisabled === false,
                    })}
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
        (column) => html`
          <td part="cell body-cell" class="cell body-cell" ${sizerCell(column)}>
            ${cellContent(this, `vaadin-grid-sizer-cell-content-${column._id}`)}
          </td>
        `,
      );
    };
  };
