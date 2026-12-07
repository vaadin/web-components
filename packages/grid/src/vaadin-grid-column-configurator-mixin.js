/**
 * @license
 * Copyright (c) 2026 - 2026 Vaadin Ltd.
 * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
 */
import { html, nothing, render, svg } from 'lit';
import { live } from 'lit/directives/live.js';
import { repeat } from 'lit/directives/repeat.js';
import { announce } from '@vaadin/a11y-base/src/announce.js';
import { timeOut } from '@vaadin/component-base/src/async.js';
import { Debouncer } from '@vaadin/component-base/src/debounce.js';
import { I18nMixin } from '@vaadin/component-base/src/i18n-mixin.js';
import { OverflowController } from '@vaadin/component-base/src/overflow-controller.js';
import { SlotStylesMixin } from '@vaadin/component-base/src/slot-styles-mixin.js';
import { generateUniqueId } from '@vaadin/component-base/src/unique-id-utils.js';
import { gridColumnConfiguratorSlotStyles } from './styles/vaadin-grid-column-configurator-base-styles.js';

const DEFAULT_I18N = {
  title: 'Columns',
  filterFieldLabel: 'Filter columns',
  sortAlphabetically: 'Sort alphabetically',
  allColumns: 'All columns',
  filteredColumns: 'All filtered columns',
  filterResultNone: 'No matching columns',
  filterResultOne: '1 matching column',
  filterResultMany: '{count} matching columns',
};

// Lucide icons "search" and "arrow-down-a-z" (ISC license)
const searchIcon = svg`
  <g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <circle cx="11" cy="11" r="8" />
    <path d="m21 21-4.34-4.34" />
  </g>
`;

const sortIcon = svg`
  <g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <path d="m3 16 4 4 4-4" />
    <path d="M7 20V4" />
    <path d="M20 8h-5" />
    <path d="M15 10V6.5a2.5 2.5 0 0 1 5 0V10" />
    <path d="M15 14h5l-5 6h5" />
  </g>
`;

/**
 * Returns the name to show for a column: the header text, the header
 * generated from the path, or the text content of the header cell.
 */
function getColumnName(column) {
  if (column.header) {
    return column.header;
  }
  if (column.path && column._generateHeader) {
    return column._generateHeader(column.path);
  }
  return column._headerCell?._content.textContent.trim() || '';
}

function getLeafColumns(item) {
  return item.children ? item.children.flatMap(getLeafColumns) : [item.column];
}

function getVisibilityState(columns) {
  const visibleCount = columns.filter((column) => !column.hidden).length;
  return {
    checked: columns.length > 0 && visibleCount === columns.length,
    indeterminate: visibleCount > 0 && visibleCount < columns.length,
  };
}

function setColumnsVisible(columns, visible) {
  columns.forEach((column) => {
    column.hidden = !visible;
  });
}

/**
 * Keeps items whose name contains the filter, and groups that contain such
 * items. A group whose own name matches keeps all of its children.
 */
function filterItems(items, filter) {
  if (!filter) {
    return items;
  }
  return items.flatMap((item) => {
    if (item.name.toLowerCase().includes(filter)) {
      return [item];
    }
    const children = item.children ? filterItems(item.children, filter) : [];
    return children.length ? [{ ...item, children }] : [];
  });
}

function sortItems(items) {
  return [...items]
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((item) => (item.children ? { ...item, children: sortItems(item.children) } : item));
}

/**
 * @polymerMixin
 * @mixes I18nMixin
 * @mixes SlotStylesMixin
 */
export const GridColumnConfiguratorMixin = (superClass) =>
  class GridColumnConfiguratorMixinClass extends SlotStylesMixin(I18nMixin(superClass)) {
    static get properties() {
      return {
        /**
         * The grid whose columns to configure.
         * @type {HTMLElement | null | undefined}
         */
        grid: {
          type: Object,
        },

        /**
         * When true, a field to filter the list of columns is shown.
         * @attr {boolean} filter-field-visible
         */
        filterFieldVisible: {
          type: Boolean,
          value: false,
        },

        /**
         * When true, a button to sort the list of columns alphabetically is shown.
         * @attr {boolean} column-order-toggle-visible
         */
        columnOrderToggleVisible: {
          type: Boolean,
          value: false,
        },

        /**
         * The order of the column list: `actual` lists columns in the order
         * of the grid, `alphabetic` sorts them by name. The order of the
         * columns in the grid does not change.
         * @attr {actual|alphabetic} column-order
         * @type {!GridColumnConfiguratorColumnOrder}
         */
        columnOrder: {
          type: String,
          value: 'actual',
          notify: true,
        },

        /**
         * The `aria-level` of the title heading.
         * @attr {number} heading-level
         */
        headingLevel: {
          type: Number,
          value: 3,
        },

        /** @private */
        __filterText: {
          type: String,
          value: '',
          attribute: false,
        },

        /** @private */
        __filterFocused: {
          type: Boolean,
          value: false,
          attribute: false,
        },
      };
    }

    static get defaultI18n() {
      return DEFAULT_I18N;
    }

    /**
     * The object used to localize this component. To change the default
     * localization, set this to an object that provides all properties, or
     * just the individual properties you want to change.
     *
     * The object has the following JSON structure and default values:
     * ```js
     * {
     *   title: 'Columns',
     *   filterFieldLabel: 'Filter columns',
     *   sortAlphabetically: 'Sort alphabetically',
     *   allColumns: 'All columns',
     *   filteredColumns: 'All filtered columns',
     *   filterResultNone: 'No matching columns',
     *   filterResultOne: '1 matching column',
     *   filterResultMany: '{count} matching columns'
     * }
     * ```
     * @type {GridColumnConfiguratorI18n | undefined}
     */
    get i18n() {
      return super.i18n;
    }

    set i18n(value) {
      super.i18n = value;
    }

    /** @protected */
    get slotStyles() {
      return [gridColumnConfiguratorSlotStyles];
    }

    /** @type {HTMLElement | null | undefined} */
    #observedGrid;

    /** @type {Set<HTMLElement>} */
    #observedColumns = new Set();

    /** @type {Array<Array<HTMLElement>> | undefined} */
    #columnTree;

    /** @type {Debouncer | undefined} */
    #announceDebouncer;

    #titleId = `vaadin-grid-column-configurator-title-${generateUniqueId()}`;

    // Reactive controllers added to the grid and its columns, so that the
    // list updates when columns are added, removed, hidden or reordered.
    #gridController = {
      hostUpdated: () => {
        if (this.#observedGrid?._columnTree !== this.#columnTree) {
          this.requestUpdate();
        }
      },
    };

    #columnController = {
      hostUpdated: () => this.requestUpdate(),
    };

    constructor() {
      super();
      this.addEventListener('keydown', (event) => this.#onKeyDown(event));
    }

    /** @protected */
    connectedCallback() {
      super.connectedCallback();
      this.requestUpdate();
    }

    /** @protected */
    disconnectedCallback() {
      super.disconnectedCallback();
      this.#syncObservers();
    }

    /** @protected */
    firstUpdated() {
      super.firstUpdated();
      this.addController(new OverflowController(this, this.shadowRoot.querySelector('[part~="list"]')));
    }

    /** @protected */
    updated(props) {
      super.updated(props);

      this.toggleAttribute(
        'filter-expanded',
        this.filterFieldVisible && (this.__filterFocused || this.__filterText !== ''),
      );

      this.#syncObservers();
      this.#renderLightDom();
    }

    /** @private */
    #syncObservers() {
      const grid = this.isConnected ? this.grid : null;
      if (grid !== this.#observedGrid) {
        this.#observedGrid?.removeController?.(this.#gridController);
        grid?.addController?.(this.#gridController);
        this.#observedGrid = grid;
      }

      const columns = new Set(grid?._columnTree?.flat());
      this.#observedColumns.forEach((column) => {
        if (!columns.has(column)) {
          column.removeController(this.#columnController);
        }
      });
      columns.forEach((column) => {
        if (!this.#observedColumns.has(column)) {
          column.addController(this.#columnController);
        }
      });
      this.#observedColumns = columns;
      this.#columnTree = grid?._columnTree;
    }

    /**
     * Returns the column tree of the grid in the current column order.
     * Columns without a name are left out, and the children of a group
     * without a name move up a level.
     * @private
     */
    #getItems(parent = this.grid) {
      if (!this.grid?._getChildColumns) {
        return [];
      }
      return this.grid
        ._getChildColumns(parent)
        .sort((a, b) => (a._order || 0) - (b._order || 0))
        .flatMap((column) => {
          const childItems = this.#getItems(column);
          const children = childItems.length ? childItems : undefined;
          const name = getColumnName(column);
          if (!name) {
            return children || [];
          }
          return [{ column, name, children }];
        });
    }

    /** @private */
    #renderLightDom() {
      const i18n = this.__effectiveI18n;
      const filter = this.filterFieldVisible ? this.__filterText.trim().toLowerCase() : '';
      const alphabetic = this.columnOrder === 'alphabetic';

      let items = filterItems(this.#getItems(), filter);
      if (alphabetic) {
        items = sortItems(items);
      }

      const columns = items.flatMap(getLeafColumns);
      const { checked, indeterminate } = getVisibilityState(columns);

      // The title is in light DOM, so that a dialog or a popover can use it
      // as its accessible name with `aria-labelledby`.
      render(
        html`
          <div slot="title" id="${this.#titleId}" role="heading" aria-level="${this.headingLevel}">${i18n.title}</div>
          ${
            this.filterFieldVisible
              ? html`
                  <vaadin-text-field
                    slot="filter-field"
                    .value="${live(this.__filterText)}"
                    placeholder="${i18n.filterFieldLabel}"
                    accessible-name="${i18n.filterFieldLabel}"
                    clear-button-visible
                    @value-changed="${this.#onFilterValueChanged}"
                    @focusin="${this.#onFilterFocusIn}"
                    @focusout="${this.#onFilterFocusOut}"
                  >
                    <vaadin-icon slot="prefix" .svg="${searchIcon}"></vaadin-icon>
                  </vaadin-text-field>
                `
              : nothing
          }
          ${
            this.columnOrderToggleVisible
              ? html`
                  <vaadin-button
                    slot="column-order-toggle"
                    theme="tertiary icon"
                    aria-pressed="${alphabetic}"
                    @click="${this.#onColumnOrderToggleClick}"
                  >
                    <vaadin-icon .svg="${sortIcon}"></vaadin-icon>
                    <vaadin-tooltip
                      slot="tooltip"
                      text="${i18n.sortAlphabetically}"
                      .ariaLinkMode="${'aria-labelledby'}"
                    ></vaadin-tooltip>
                  </vaadin-button>
                `
              : nothing
          }
          <vaadin-checkbox
            slot="toggle-all"
            label="${filter ? i18n.filteredColumns : i18n.allColumns}"
            .checked="${live(checked)}"
            .indeterminate="${live(indeterminate)}"
            ?disabled="${columns.length === 0}"
            @change="${(event) => setColumnsVisible(columns, event.target.checked)}"
          ></vaadin-checkbox>
          ${this.#renderItems(items)}
        `,
        this,
        { host: this },
      );
    }

    /** @private */
    #renderItems(items) {
      return repeat(
        items,
        (item) => item.column,
        (item) => {
          const columns = getLeafColumns(item);
          const { checked, indeterminate } = getVisibilityState(columns);
          return html`
            <li>
              <vaadin-checkbox
                label="${item.name}"
                .checked="${live(checked)}"
                .indeterminate="${live(indeterminate)}"
                @change="${(event) => setColumnsVisible(columns, event.target.checked)}"
              ></vaadin-checkbox>
              ${item.children ? this.#renderChildList(item.name, item.children) : nothing}
            </li>
          `;
        },
      );
    }

    /**
     * Renders the columns of a group as a nested list. The list sets an
     * explicit role, since WebKit drops it for lists without markers.
     * @private
     */
    #renderChildList(name, items) {
      return html`
        <ol role="list" aria-label="${name}">
          ${this.#renderItems(items)}
        </ol>
      `;
    }

    /** @private */
    #onFilterValueChanged(event) {
      this.__filterText = event.detail.value;
      this.#announceDebouncer = Debouncer.debounce(this.#announceDebouncer, timeOut.after(500), () =>
        this.#announceFilterResult(),
      );
    }

    /**
     * Announces the number of columns that match the filter, since the
     * list update is not announced otherwise.
     * @private
     */
    #announceFilterResult() {
      const filter = this.__filterText.trim().toLowerCase();
      if (!filter || !this.__filterFocused) {
        return;
      }
      const count = filterItems(this.#getItems(), filter).flatMap(getLeafColumns).length;
      const i18n = this.__effectiveI18n;
      if (count === 0) {
        announce(i18n.filterResultNone);
      } else if (count === 1) {
        announce(i18n.filterResultOne);
      } else {
        announce(i18n.filterResultMany.replace('{count}', count));
      }
    }

    /** @private */
    #onFilterFocusIn() {
      this.__filterFocused = true;
    }

    /** @private */
    #onFilterFocusOut() {
      this.__filterFocused = false;
    }

    /** @private */
    #onColumnOrderToggleClick() {
      this.columnOrder = this.columnOrder === 'alphabetic' ? 'actual' : 'alphabetic';
    }

    /**
     * Moves focus between the column checkboxes with Arrow Up / Arrow Down.
     * @private
     */
    #onKeyDown(event) {
      if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') {
        return;
      }
      const checkbox = event.target.closest('vaadin-checkbox');
      if (!checkbox || checkbox.parentElement.localName !== 'li') {
        return;
      }
      const checkboxes = [...this.querySelectorAll(':scope > li vaadin-checkbox')];
      const next = checkboxes[checkboxes.indexOf(checkbox) + (event.key === 'ArrowDown' ? 1 : -1)];
      if (next) {
        event.preventDefault();
        next.focus({ focusVisible: true });
      }
    }
  };
