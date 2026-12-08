/**
 * @license
 * Copyright (c) 2026 - 2026 Vaadin Ltd.
 * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
 */
import { html, nothing, render, svg } from 'lit';
import { live } from 'lit/directives/live.js';
import { repeat } from 'lit/directives/repeat.js';
import { announce } from '@vaadin/a11y-base/src/announce.js';
import { isKeyboardActive } from '@vaadin/a11y-base/src/focus-utils.js';
import { timeOut } from '@vaadin/component-base/src/async.js';
import { Debouncer } from '@vaadin/component-base/src/debounce.js';
import { I18nMixin } from '@vaadin/component-base/src/i18n-mixin.js';
import { OverflowController } from '@vaadin/component-base/src/overflow-controller.js';
import { SlotStylesMixin } from '@vaadin/component-base/src/slot-styles-mixin.js';
import { generateUniqueId } from '@vaadin/component-base/src/unique-id-utils.js';
import { issueWarning } from '@vaadin/component-base/src/warnings.js';
import { gridColumnConfiguratorSlotStyles } from './styles/vaadin-grid-column-configurator-base-styles.js';

const DEFAULT_I18N = {
  title: 'Columns',
  searchFieldLabel: 'Search columns',
  sortAlphabetically: 'Sort alphabetically',
  allColumns: 'All columns',
  matchingColumns: 'All matching columns',
  searchResultNone: 'No matching columns',
  searchResultOne: '1 matching column',
  searchResultMany: '{count} matching columns',
  columnOptions: '{column} options',
  moveTowardsStart: 'Move left',
  moveTowardsEnd: 'Move right',
  grow: 'Grow',
  shrink: 'Shrink',
  autoWidth: 'Auto width',
  freezeToStart: 'Freeze to left',
  freezeToEnd: 'Freeze to right',
  unfreeze: 'Unfreeze',
};

// Lucide icons "search", "arrow-down-a-z" and "ellipsis-vertical" (ISC license)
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

const optionsIcon = svg`
  <g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <circle cx="12" cy="12" r="1" />
    <circle cx="12" cy="5" r="1" />
    <circle cx="12" cy="19" r="1" />
  </g>
`;

/**
 * Returns the name to show for a column: the label, the header text, the
 * header generated from the path, or the text content of the header cell.
 */
function getColumnName(column) {
  if (column.label) {
    return column.label;
  }
  if (column.header) {
    return column.header;
  }
  if (column.path && column._generateHeader) {
    return column._generateHeader(column.path);
  }
  return column._headerCell?._content.textContent.trim() || '';
}

function getLeafItems(item) {
  return item.children ? item.children.flatMap(getLeafItems) : [item];
}

/**
 * Returns a copy of the items with the `hidden` flag set on the items
 * that have one of the given keys.
 */
function setItemsHidden(items, keys, hidden) {
  return items.map((item) => ({
    ...item,
    ...(keys.includes(item.key) && { hidden }),
    ...(item.children && { children: setItemsHidden(item.children, keys, hidden) }),
  }));
}

/**
 * Returns the state of a checkbox that toggles the given items. Items
 * that the user cannot hide only count when there are no other items.
 */
function getVisibilityState(items) {
  const toggleableItems = items.filter((item) => !item.hidingDisabled);
  const stateItems = toggleableItems.length > 0 ? toggleableItems : items;
  const visibleCount = stateItems.filter((item) => !item.hidden).length;
  return {
    checked: stateItems.length > 0 && visibleCount === stateItems.length,
    indeterminate: visibleCount > 0 && visibleCount < stateItems.length,
    disabled: toggleableItems.length === 0,
  };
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
         * The id of the grid to be used as `target` value.
         * The grid should be in the DOM by the time when
         * the attribute is set, otherwise a warning is shown.
         */
        for: {
          type: String,
        },

        /**
         * Reference to the grid whose columns to configure.
         *
         * Defaults to a grid referenced with `for` attribute, in
         * which case it must be located in the same shadow scope.
         * @type {HTMLElement | undefined}
         */
        target: {
          type: Object,
        },

        /**
         * When true, the title is shown. The text of the title is set
         * with the `title` property of `i18n`.
         * @attr {boolean} title-visible
         */
        titleVisible: {
          type: Boolean,
          value: false,
        },

        /**
         * When true, a field to search the list of columns is shown.
         * @attr {boolean} search-field-visible
         */
        searchFieldVisible: {
          type: Boolean,
          value: false,
        },

        /**
         * When true, a button to sort the list of columns alphabetically is shown.
         * @attr {boolean} sort-button-visible
         */
        sortButtonVisible: {
          type: Boolean,
          value: false,
        },

        /**
         * When true, a checkbox to show or hide all columns at once is
         * shown above the list. While the list is searched, the checkbox
         * applies to the matching columns only.
         * @attr {boolean} all-columns-checkbox-visible
         */
        allColumnsCheckboxVisible: {
          type: Boolean,
          value: false,
        },

        /**
         * When true, each listed column gets a button that opens a menu
         * with the options the user is allowed to use for the column:
         * moving it when the grid has `columnReorderingAllowed` set,
         * resizing it when the column is `resizable`, and freezing it when
         * the column is `freezable`. The button is not shown for a column
         * without such options.
         * @attr {boolean} column-options-visible
         */
        columnOptionsVisible: {
          type: Boolean,
          value: false,
        },

        /**
         * The number of pixels that the column options for growing and
         * shrinking a column change its width.
         * @attr {number} resize-step
         */
        resizeStep: {
          type: Number,
          value: 50,
        },

        /**
         * The order of the column list: `actual` lists columns in the order
         * of the grid, `alphabetic` sorts them by name. The order of the
         * columns in the grid does not change.
         * @attr {actual|alphabetic} list-order
         * @type {!GridColumnConfiguratorListOrder}
         */
        listOrder: {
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

        /**
         * The items to list instead of the columns of the `target` grid.
         * Each item has a `key`, a `name`, the `hidden` and `hidingDisabled`
         * flags and, for a group, the `children` items.
         *
         * Showing or hiding such items does not change any column. It sets
         * this property to a copy of the items with the new state, and fires
         * the `items-visibility-change` event with the keys of the changed
         * items, for the provider of the items to apply.
         *
         * When `target` is set as well, an item gets the column options of
         * the column of that grid whose `_flowId` equals the item's key.
         *
         * Used by Vaadin Flow, where the columns are managed on the server.
         * @protected
         */
        _items: {
          type: Array,
          attribute: false,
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
     *   searchFieldLabel: 'Search columns',
     *   sortAlphabetically: 'Sort alphabetically',
     *   allColumns: 'All columns',
     *   matchingColumns: 'All matching columns',
     *   searchResultNone: 'No matching columns',
     *   searchResultOne: '1 matching column',
     *   searchResultMany: '{count} matching columns',
     *   columnOptions: '{column} options',
     *   moveTowardsStart: 'Move left',
     *   moveTowardsEnd: 'Move right',
     *   grow: 'Grow',
     *   shrink: 'Shrink',
     *   autoWidth: 'Auto width',
     *   freezeToStart: 'Freeze to left',
     *   freezeToEnd: 'Freeze to right',
     *   unfreeze: 'Unfreeze'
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

    // Runs before the listener of the menu that renders the items again
    #optionSelectedListener = {
      handleEvent: (event) => this.#onOptionSelected(event),
      capture: true,
    };

    /** The column whose options menu was last opened, and its button. */
    #optionsColumn;

    #optionsButton;

    /** Set on connect, since the `for` id is looked up in the root node. */
    #shouldSetTargetById = false;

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
      this.#shouldSetTargetById = true;
      this.requestUpdate();
    }

    /** @protected */
    disconnectedCallback() {
      super.disconnectedCallback();
      this.#syncObservers();
    }

    /** @protected */
    willUpdate(props) {
      super.willUpdate(props);

      if (props.has('for') || this.#shouldSetTargetById) {
        this.#shouldSetTargetById = false;
        this.#setTargetById();
      }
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
        'search-expanded',
        this.searchFieldVisible && (!this.titleVisible || this.__filterFocused || this.__filterText !== ''),
      );

      this.#syncObservers();
      this.#renderLightDom();
    }

    /** @private */
    #setTargetById() {
      if (!this.for || !this.isConnected) {
        return;
      }

      const target = this.getRootNode().getElementById(this.for);
      if (target) {
        this.target = target;
      } else {
        issueWarning(`No element with id="${this.for}" set via "for" property found on the page.`);
      }
    }

    /** @private */
    #syncObservers() {
      const grid = this.isConnected && (!this._items || this.columnOptionsVisible) ? this.target : null;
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
     * Returns the items to list: the provided items, or else the columns
     * of the grid.
     * @private
     */
    #getItems() {
      return this._items || this.#getColumnItems();
    }

    /**
     * Returns the column tree of the grid in the current column order.
     * Columns without a name are left out, and the children of a group
     * without a name move up a level.
     * @private
     */
    #getColumnItems(parent = this.target) {
      if (!this.target?._getChildColumnsInOrder) {
        return [];
      }
      return this.target._getChildColumnsInOrder(parent).flatMap((column) => {
        const childItems = this.#getColumnItems(column);
        const children = childItems.length ? childItems : undefined;
        const name = getColumnName(column);
        if (!name) {
          return children || [];
        }
        const { hidden, hidingDisabled } = column;
        return [{ key: column, column, name, hidden, hidingDisabled, children }];
      });
    }

    /** @private */
    #renderLightDom() {
      const i18n = this.__effectiveI18n;
      const filter = this.searchFieldVisible ? this.__filterText.trim().toLowerCase() : '';
      const alphabetic = this.listOrder === 'alphabetic';

      let items = filterItems(this.#getItems(), filter);
      if (alphabetic) {
        items = sortItems(items);
      }

      const leafItems = items.flatMap(getLeafItems);
      const { checked, indeterminate, disabled } = getVisibilityState(leafItems);

      const root = this.getRootNode();
      const focused = this.contains(root.activeElement) ? root.activeElement : null;

      // The title is in light DOM, so that a dialog or a popover can use it
      // as its accessible name with `aria-labelledby`.
      render(
        html`
          ${
            this.titleVisible
              ? html`
                  <div slot="title" id="${this.#titleId}" role="heading" aria-level="${this.headingLevel ?? 3}">
                    ${i18n.title}
                  </div>
                `
              : nothing
          }
          ${
            this.searchFieldVisible
              ? html`
                  <vaadin-text-field
                    slot="search-field"
                    .value="${live(this.__filterText)}"
                    placeholder="${i18n.searchFieldLabel}"
                    accessible-name="${i18n.searchFieldLabel}"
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
            this.sortButtonVisible
              ? html`
                  <vaadin-button
                    slot="sort-button"
                    theme="tertiary icon"
                    aria-pressed="${alphabetic}"
                    @click="${this.#onSortButtonClick}"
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
          ${
            this.allColumnsCheckboxVisible
              ? html`
                  <vaadin-checkbox
                    slot="toggle-all"
                    label="${filter ? i18n.matchingColumns : i18n.allColumns}"
                    .checked="${live(checked)}"
                    .indeterminate="${live(indeterminate)}"
                    ?disabled="${disabled}"
                    @change="${(event) => this.#setItemsVisible(leafItems, event.target.checked)}"
                  ></vaadin-checkbox>
                `
              : nothing
          }
          ${
            this.columnOptionsVisible
              ? html`
                  <vaadin-context-menu
                    slot="column-options"
                    open-on="click"
                    position="bottom-end"
                    selector="li vaadin-button"
                    .listenOn="${this}"
                    @item-selected="${this.#optionSelectedListener}"
                    @opened-changed="${this.#onOptionsOpenedChanged}"
                  ></vaadin-context-menu>
                `
              : nothing
          }
          ${this.#renderItems(items)}
        `,
        this,
        { host: this },
      );

      // A list item loses focus when it is moved in the list
      if (focused?.isConnected && root.activeElement !== focused) {
        focused.focus({ focusVisible: isKeyboardActive() });
      }

      // The button of the opened menu moves when its column is moved
      const menu = this.querySelector(':scope > vaadin-context-menu');
      if (menu?.opened) {
        menu._overlayElement._updatePosition();
      }
    }

    /** @private */
    #renderItems(items) {
      return repeat(
        items,
        (item) => item.key,
        (item) => {
          const leafItems = getLeafItems(item);
          const { checked, indeterminate, disabled } = getVisibilityState(leafItems);
          return html`
            <li>
              <div>
                <vaadin-checkbox
                  label="${item.name}"
                  .checked="${live(checked)}"
                  .indeterminate="${live(indeterminate)}"
                  ?disabled="${disabled}"
                  @change="${(event) => this.#setItemsVisible(leafItems, event.target.checked)}"
                ></vaadin-checkbox>
                ${this.columnOptionsVisible ? this.#renderOptionsButton(item) : nothing}
              </div>
              ${item.children ? this.#renderChildList(item.name, item.children) : nothing}
            </li>
          `;
        },
      );
    }

    /**
     * Renders the button that opens the options of the column of the item,
     * unless the user cannot use any of them.
     * @private
     */
    #renderOptionsButton(item) {
      const column = this.#getItemColumn(item);
      if (!this.#getColumnOptions(column).some((option) => option.text && !option.disabled)) {
        return nothing;
      }
      return html`
        <vaadin-button
          theme="tertiary icon"
          aria-label="${this.__effectiveI18n.columnOptions.replace('{column}', item.name)}"
          aria-haspopup="menu"
          aria-expanded="false"
          @click="${(event) => this.#onOptionsButtonClick(event, column)}"
        >
          <vaadin-icon .svg="${optionsIcon}"></vaadin-icon>
        </vaadin-button>
      `;
    }

    /**
     * Returns the column (or column group) of the grid that the item stands
     * for. A provided item is matched with the `_flowId` of the columns.
     * @private
     */
    #getItemColumn(item) {
      if (item.column) {
        return item.column;
      }
      const grid = this.target;
      const leafColumns = getLeafItems(item)
        .map((leafItem) => grid?._columnTree?.at(-1).find((column) => column._flowId === leafItem.key))
        .filter(Boolean);
      if (!item.children || leafColumns.length === 0) {
        return leafColumns[0];
      }
      const containsLeafColumns = (group) => leafColumns.every((column) => group.contains(column));
      let group = leafColumns[0].parentElement;
      while (group !== grid && !containsLeafColumns(group)) {
        group = group.parentElement;
      }
      return group === grid ? undefined : group;
    }

    /**
     * Returns the menu items for the options that the grid allows the user
     * to use for the column (or column group).
     * @private
     */
    #getColumnOptions(column) {
      const grid = this.target;
      if (!column || !grid?._columnTree) {
        return [];
      }

      // A group around a single column moves and freezes with the column
      let movable = column;
      while (movable.parentElement !== grid && grid._getChildColumns(movable.parentElement).length === 1) {
        movable = movable.parentElement;
      }

      const i18n = this.__effectiveI18n;
      const groups = [];
      if (grid.columnReorderingAllowed) {
        groups.push([
          {
            text: i18n.moveTowardsStart,
            keepOpen: true,
            disabled: !grid._canMoveColumn(movable, -1),
            action: () => grid._moveColumn(movable, -1),
          },
          {
            text: i18n.moveTowardsEnd,
            keepOpen: true,
            disabled: !grid._canMoveColumn(movable, 1),
            action: () => grid._moveColumn(movable, 1),
          },
        ]);
      }
      if (column.resizable && grid._columnTree.at(-1).includes(column)) {
        const disabled = !grid._canResizeColumn(column);
        groups.push([
          {
            text: i18n.grow,
            keepOpen: true,
            disabled,
            action: () => grid._resizeColumnBy(column, this.resizeStep),
          },
          {
            text: i18n.shrink,
            keepOpen: true,
            disabled,
            action: () => grid._resizeColumnBy(column, -this.resizeStep),
          },
          {
            text: i18n.autoWidth,
            keepOpen: true,
            disabled: disabled || grid._isColumnAutoSized(column),
            action: () => grid._autoSizeColumn(column),
          },
        ]);
      }
      if (grid._canFreezeColumn(movable)) {
        groups.push(
          [
            !movable.frozen && { text: i18n.freezeToStart, action: () => grid._freezeColumn(movable, 'start') },
            !movable.frozenToEnd && { text: i18n.freezeToEnd, action: () => grid._freezeColumn(movable, 'end') },
            (movable.frozen || movable.frozenToEnd) && {
              text: i18n.unfreeze,
              action: () => grid._freezeColumn(movable, null),
            },
          ].filter(Boolean),
        );
      }
      return groups.flatMap((group, index) => (index > 0 ? [{ component: 'hr' }, ...group] : group));
    }

    /** @private */
    #onOptionsButtonClick(event, column) {
      this.#optionsColumn = column;
      this.#optionsButton = event.currentTarget;
      // Set before the menu handles the same click
      this.querySelector(':scope > vaadin-context-menu').items = this.#getColumnOptions(column);
    }

    /** @private */
    #onOptionSelected(event) {
      const menu = event.currentTarget;
      event.detail.value.action();

      // Update the items in place, so that a menu that stays open keeps
      // the focused item
      const options = this.#getColumnOptions(this.#optionsColumn);
      if (options.length === menu.items.length) {
        options.forEach((option, index) => Object.assign(menu.items[index], option));
      }
    }

    /** @private */
    #onOptionsOpenedChanged(event) {
      this.#optionsButton?.setAttribute('aria-expanded', `${event.detail.value}`);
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

    /**
     * Shows or hides the columns of the items through the grid, which leaves
     * out the columns that the user cannot hide and fires an event for the
     * rest. Provided items are only updated and reported with an event.
     * @private
     */
    #setItemsVisible(items, visible) {
      const hidden = !visible;
      if (this._items) {
        const keys = items.filter((item) => !item.hidingDisabled && !!item.hidden !== hidden).map((item) => item.key);
        if (keys.length > 0) {
          // The items are replaced, so that the provider can detect the change
          this._items = setItemsHidden(this._items, keys, hidden);
          /** @internal to not document it in CEM */
          this.dispatchEvent(
            new CustomEvent('items-visibility-change', {
              detail: { keys, hidden },
            }),
          );
        }
      } else {
        this.target._setColumnsHidden(
          items.map((item) => item.column),
          hidden,
        );
      }
      // Restore the checkbox state in case nothing was changed
      this.requestUpdate();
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
      const count = filterItems(this.#getItems(), filter).flatMap(getLeafItems).length;
      const i18n = this.__effectiveI18n;
      if (count === 0) {
        announce(i18n.searchResultNone);
      } else if (count === 1) {
        announce(i18n.searchResultOne);
      } else {
        announce(i18n.searchResultMany.replace('{count}', count));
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
    #onSortButtonClick() {
      this.listOrder = this.listOrder === 'alphabetic' ? 'actual' : 'alphabetic';
    }

    /**
     * Moves focus between the column checkboxes, or between the buttons of
     * the column options, with Arrow Up / Arrow Down.
     * @private
     */
    #onKeyDown(event) {
      if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') {
        return;
      }
      const control = event.target.closest('li vaadin-checkbox, li vaadin-button');
      if (!control || !this.contains(control)) {
        return;
      }
      const controls = [...this.querySelectorAll(`:scope > li ${control.localName}`)];
      const next = controls[controls.indexOf(control) + (event.key === 'ArrowDown' ? 1 : -1)];
      if (next) {
        event.preventDefault();
        next.focus({ focusVisible: true });
      }
    }
  };
