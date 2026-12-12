/**
 * @license
 * Copyright (c) 2026 - 2026 Vaadin Ltd.
 * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
 */
import { html, nothing, render } from 'lit';
import { live } from 'lit/directives/live.js';
import { repeat } from 'lit/directives/repeat.js';
import { announce } from '@vaadin/a11y-base/src/announce.js';
import { isElementFocused, isElementHidden, isKeyboardActive } from '@vaadin/a11y-base/src/focus-utils.js';
import { KeyboardDirectionMixin } from '@vaadin/a11y-base/src/keyboard-direction-mixin.js';
import { timeOut } from '@vaadin/component-base/src/async.js';
import { Debouncer } from '@vaadin/component-base/src/debounce.js';
import { I18nMixin } from '@vaadin/component-base/src/i18n-mixin.js';
import { OverflowController } from '@vaadin/component-base/src/overflow-controller.js';
import { SlotStylesMixin } from '@vaadin/component-base/src/slot-styles-mixin.js';
import { generateUniqueId } from '@vaadin/component-base/src/unique-id-utils.js';
import { issueWarning } from '@vaadin/component-base/src/warnings.js';
import { GridColumnGroup } from '@vaadin/grid/src/vaadin-grid-column-group.js';
import { gridColumnConfiguratorSlotStyles } from './styles/vaadin-grid-column-configurator-base-styles.js';

const DEFAULT_I18N = {
  title: 'Columns',
  searchFieldLabel: 'Search columns',
  sortAlphabetically: 'Sort alphabetically',
  allColumns: 'All columns',
  matchingColumns: 'All matching columns',
  searchResult: {
    none: 'No matching columns',
    one: '1 matching column',
    many: '{count} matching columns',
  },
};

/**
 * Returns the name of an entry of the column list from the columns that it
 * stands for, ordered from the outermost to the innermost: the label closest
 * to the innermost column, or else the header text closest to it, or else
 * the header that the grid generates from the path of the innermost column.
 * Content rendered with a header renderer is not taken into account.
 */
function getEntryName(columns) {
  const closestFirst = [...columns].reverse();
  const named = closestFirst.find((column) => column.label) || closestFirst.find((column) => column.header);
  if (named) {
    return named.label || named.header;
  }
  const [column] = closestFirst;
  return column.path && column._generateHeader ? column._generateHeader(column.path) : '';
}

/**
 * Returns whether the column is a selection column, such as
 * `<vaadin-grid-selection-column>` or the selection column of Vaadin Flow.
 * It is not a data column, so it is not listed.
 */
function isSelectionColumn(column) {
  return !!column._hasVaadinGridSelectionColumnBaseMixin;
}

/**
 * Returns the child columns (or column groups) of the grid or of the given
 * column group in visual order, hidden ones included.
 */
function getChildColumnsInOrder(grid, parent) {
  return [...grid._getChildColumns(parent)].sort((a, b) => (a._order || 0) - (b._order || 0));
}

function hasUnnamedItem(item) {
  return !item.name || (item.children || []).some(hasUnnamedItem);
}

function getLeafItems(item) {
  return item.children ? item.children.flatMap(getLeafItems) : [item];
}

/**
 * Returns the state of a checkbox that toggles the given leaf items. Items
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
    if ((item.name ?? '').toLowerCase().includes(filter)) {
      return [item];
    }
    const children = item.children ? filterItems(item.children, filter) : [];
    return children.length ? [{ ...item, children }] : [];
  });
}

/**
 * Returns a copy of the items in which the leaf items with a key in the map
 * have the `hidden` state that the map holds for that key.
 */
function setItemsHidden(items, hiddenByKey) {
  return items.map((item) => {
    if (item.children) {
      return { ...item, children: setItemsHidden(item.children, hiddenByKey) };
    }
    return hiddenByKey.has(item.key) ? { ...item, hidden: hiddenByKey.get(item.key) } : item;
  });
}

/**
 * The visibility changes that configurators have reported for the list that
 * a grid provides, and that the provider of the list has not handled yet,
 * by grid. They are kept per grid, so that all configurators that target the
 * grid show them.
 *
 * Each value has `pending`, a map from item key to the `{ id, hidden }`
 * change, and `lastId`, the id of the last reported change event.
 * @type {WeakMap<HTMLElement, { pending: Map<string, { id: number, hidden: boolean }>, lastId: number }>}
 */
const pendingChangesByGrid = new WeakMap();

function getPendingChanges(grid) {
  let state = pendingChangesByGrid.get(grid);
  if (!state) {
    state = { pending: new Map(), lastId: 0 };
    pendingChangesByGrid.set(grid, state);
  }
  return state;
}

function sortItems(items) {
  return [...items]
    .sort((a, b) => (a.name ?? '').localeCompare(b.name ?? ''))
    .map((item) => (item.children ? { ...item, children: sortItems(item.children) } : item));
}

/**
 * @polymerMixin
 * @mixes I18nMixin
 * @mixes KeyboardDirectionMixin
 * @mixes SlotStylesMixin
 */
export const GridColumnConfiguratorMixin = (superClass) =>
  class GridColumnConfiguratorMixinClass extends SlotStylesMixin(I18nMixin(KeyboardDirectionMixin(superClass))) {
    static get properties() {
      return {
        /**
         * The id of the grid to be used as `target` value.
         * When the grid is not in the DOM by the time the
         * attribute is set, a warning is shown, and the grid
         * is used once it is added. When the grid is removed
         * from the DOM, `target` is cleared.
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
         * When true, the title is not shown. The text of the title is set
         * with the `title` property of `i18n`.
         * @attr {boolean} title-hidden
         */
        titleHidden: {
          type: Boolean,
          value: false,
        },

        /**
         * When true, the checkbox that shows or hides all columns at once
         * is not shown. While the list is searched, the checkbox applies
         * to the matching columns only.
         * @attr {boolean} all-columns-checkbox-hidden
         */
        allColumnsCheckboxHidden: {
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
         * The order of the column list: `actual` lists columns in the order
         * of the grid, `alphabetic` sorts them by name, within their group.
         * The order of the columns in the grid does not change.
         * @attr {actual|alphabetic} list-order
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
     *   searchResult: {
     *     none: 'No matching columns',
     *     one: '1 matching column',
     *     many: '{count} matching columns'
     *   }
     * }
     * ```
     *
     * The `searchResult` strings are announced to screen readers after
     * the user searches the list.
     * `{count}` is replaced with the number of matching columns.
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
      return [`${gridColumnConfiguratorSlotStyles}`.replaceAll('vaadin-grid-column-configurator', this.localName)];
    }

    /** @type {HTMLElement | null | undefined} */
    #observedGrid;

    /** @type {Set<HTMLElement>} */
    #observedColumns = new Set();

    /** @type {Array<Array<HTMLElement>> | undefined} */
    #columnTree;

    /** @type {Debouncer | undefined} */
    #announceDebouncer;

    /** The `_columnConfiguratorItems` value of the grid when last observed. */
    #observedServerList;

    /** The `revision` of `#observedServerList` when last observed. */
    #observedServerRevision;

    #titleId = `vaadin-grid-column-configurator-title-${generateUniqueId()}`;

    /** Set on connect, since the `for` id is looked up in the root node. */
    #shouldSetTargetById = false;

    /** The element that `target` was last set to with `for`. */
    #forTarget;

    /** Watches the DOM for the `for` element, only while it is missing. */
    #forObserver;

    // Reactive controllers added to the grid and its columns, so that the
    // list updates when columns are added, removed, hidden or reordered.
    // Another configurator that targets the same grid has changed the list
    #onServerVisibilityChange = () => this.requestUpdate();

    #gridController = {
      hostUpdated: () => {
        const grid = this.#observedGrid;
        const serverList = grid?._columnConfiguratorItems;
        if (
          serverList !== this.#observedServerList ||
          serverList?.revision !== this.#observedServerRevision ||
          (!serverList && grid?._columnTree !== this.#columnTree)
        ) {
          this.requestUpdate();
        }
      },
      hostDisconnected: () => {
        if (this.#observedGrid === this.#forTarget) {
          // A grid that is only moved is connected again by now
          queueMicrotask(() => this.#setTargetById());
        }
      },
    };

    #columnController = {
      hostUpdated: () => this.requestUpdate(),
    };

    /**
     * Override getter from `KeyboardDirectionMixin` to check if the input
     * of a column checkbox has focus.
     *
     * @return {Element | undefined}
     * @protected
     * @override
     */
    get focused() {
      return this._getItems().find((checkbox) => isElementFocused(checkbox.focusElement));
    }

    /**
     * Moves focus to the checkbox of the first listed column that the user
     * can show and hide.
     *
     * @param {FocusOptions=} options
     */
    focus(options) {
      this._getItems()
        .find((checkbox) => !checkbox.disabled)
        ?.focus(options);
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
      this.#forObserver?.disconnect();
      // The result of a search is not announced once the list is gone
      this.#announceDebouncer?.cancel();
      this.#syncObservers();
    }

    /** @protected */
    willUpdate(props) {
      super.willUpdate(props);

      if (props.has('target') && this.target !== this.#forTarget) {
        // A target set by the application replaces the one found with `for`
        this.#forTarget = undefined;
        this.#forObserver?.disconnect();
      }

      // When connected again, a target set by the application is kept
      const lookUpOnConnect = this.#shouldSetTargetById && (this.#forTarget || !this.target);
      this.#shouldSetTargetById = false;
      if (props.has('for') || lookUpOnConnect) {
        this.#setTargetById(true);
      }

      if (props.has('searchFieldVisible') && !this.searchFieldVisible) {
        // The search ends with the search field, which may be removed while
        // focused, without a `focusout` event in some browsers
        this.__filterText = '';
        this.__filterFocused = false;
      }

      if (props.has('__filterFocused') || props.has('__filterText')) {
        this.#keepWidthWhileSearching();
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

      if (['searchFieldVisible', 'titleHidden', '__filterFocused', '__filterText'].some((prop) => props.has(prop))) {
        this.toggleAttribute(
          'search-expanded',
          this.searchFieldVisible && (this.titleHidden || this.__filterFocused || this.__filterText !== ''),
        );
      }

      this.#syncObservers();
      this.#renderLightDom();
    }

    /**
     * Override method inherited from `KeyboardDirectionMixin` to use the
     * checkboxes of the listed columns, in list order, as items. Every
     * checkbox stays in the Tab order: the arrow keys are an addition.
     *
     * @return {Element[]}
     * @protected
     * @override
     */
    _getItems() {
      return [...this.querySelectorAll(':scope > li vaadin-checkbox')];
    }

    /**
     * Override an event listener from `KeyboardMixin` to only handle
     * the events of the column checkboxes, and not the ones of the search
     * field, the sort button or the footer content.
     *
     * @param {!KeyboardEvent} event
     * @protected
     * @override
     */
    _onKeyDown(event) {
      if (!this._getItems().some((checkbox) => checkbox.focusElement === event.target)) {
        return;
      }
      super._onKeyDown(event);
    }

    /**
     * Override method inherited from `KeyboardDirectionMixin` to scroll
     * the focused checkbox into view in the list.
     *
     * @param {Element} item
     * @param {FocusOptions=} options
     * @protected
     * @override
     */
    _focusItem(item, options) {
      super._focusItem(item, options);
      item?.scrollIntoView({ block: 'nearest' });
    }

    /**
     * Keeps the width that the component has when the user starts to search,
     * until the search field is empty and loses focus. Otherwise the width
     * changes while the user searches: the search field replaces the title,
     * the list leaves out the columns that don't match, and the checkbox for
     * all columns gets another label.
     * @private
     */
    #keepWidthWhileSearching() {
      const header = this.shadowRoot?.querySelector('[part~="header"]');
      if (!header) {
        return;
      }
      const searching = this.__filterFocused || this.__filterText !== '';
      if (!searching) {
        header.style.minWidth = '';
      } else if (!header.style.minWidth) {
        // Measured before the update, while the search has not changed the layout yet
        header.style.minWidth = `${header.getBoundingClientRect().width}px`;
      }
    }

    /**
     * Sets the element with the `for` id as the target. While there is no
     * such element, looks for it again on each change of the DOM.
     * @private
     */
    #setTargetById(warn) {
      if (!this.for || !this.isConnected) {
        this.#forObserver?.disconnect();
        return;
      }

      const root = this.getRootNode();
      const target = root.getElementById(this.for);
      if (target) {
        this.#forObserver?.disconnect();
        this.#forTarget = target;
        this.target = target;
        return;
      }

      if (warn) {
        issueWarning(`No element with id="${this.for}" set via "for" property found on the page.`);
      }

      if (this.#forTarget && !this.#forTarget.isConnected) {
        if (this.target === this.#forTarget) {
          this.target = undefined;
        }
        this.#forTarget = undefined;
      }

      this.#forObserver ||= new MutationObserver(() => this.#setTargetById());
      this.#forObserver.observe(root, { childList: true, subtree: true, attributeFilter: ['id'] });
    }

    /** @private */
    #syncObservers() {
      const grid = this.isConnected ? this.target : null;
      if (grid !== this.#observedGrid) {
        this.#observedGrid?.removeController?.(this.#gridController);
        this.#observedGrid?.removeEventListener(
          'column-configurator-visibility-change',
          this.#onServerVisibilityChange,
        );
        grid?.addController?.(this.#gridController);
        grid?.addEventListener('column-configurator-visibility-change', this.#onServerVisibilityChange);
        this.#observedGrid = grid;
      }

      // The columns are not observed while the grid provides the list
      const serverList = grid?._columnConfiguratorItems;
      const columns = new Set(serverList ? [] : grid?._columnTree?.flat());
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
      this.#observedServerList = serverList;
      this.#observedServerRevision = serverList?.revision;
    }

    /**
     * Returns the entries of the column list, the single source that the
     * list, the checkbox states and the visibility changes are based on.
     *
     * Each item has a `key`, a `name`, the `children` items for a group,
     * and for a column the `hidden` and `hidingDisabled` flags. Items read
     * from the grid columns also have the `column` they stand for.
     * @private
     */
    #getItems() {
      const items = this.#getServerItems() ?? this.#getColumnItems(this.target);
      if (items.some(hasUnnamedItem)) {
        issueWarning(
          `<${this.localName}> lists a column or column group that has no name. ` +
            'Set the "label" property of the column or column group to name it.',
        );
      }
      return items;
    }

    /**
     * Returns the items of the list that the grid provides with its
     * `_columnConfiguratorItems` property, used by Vaadin Flow, or undefined
     * when the grid provides no list. The items show the changes that the
     * user has made in any configurator of the grid and that the list does
     * not include yet: those reported with an id above its `lastChangeId`.
     * @private
     */
    #getServerItems() {
      const grid = this.target;
      const serverList = grid?._columnConfiguratorItems;
      if (!serverList) {
        return undefined;
      }
      const items = Array.isArray(serverList.items) ? serverList.items : [];
      const { pending } = getPendingChanges(grid);
      const handledId = serverList.lastChangeId ?? 0;
      pending.forEach((change, key) => {
        if (change.id <= handledId) {
          pending.delete(key);
        }
      });
      if (pending.size === 0) {
        return items;
      }
      const hiddenByKey = new Map([...pending].map(([key, change]) => [key, change.hidden]));
      return setItemsHidden(items, hiddenByKey);
    }

    /**
     * Returns the entries for the child columns of the grid or column group,
     * in the current column order. A column group without columns is left
     * out, and a column group with one entry is merged into that entry.
     * @private
     */
    #getColumnItems(parent) {
      if (!this.target?._getChildColumns) {
        return [];
      }
      return getChildColumnsInOrder(this.target, parent)
        .filter((column) => !isSelectionColumn(column))
        .map((column) => this.#getColumnItem(column))
        .filter(Boolean);
    }

    /** @private */
    #getColumnItem(column) {
      if (column instanceof GridColumnGroup) {
        const children = this.#getColumnItems(column);
        if (children.length === 0) {
          return null;
        }
        if (children.length === 1) {
          return this.#createItem(children[0], [column, ...children[0].columns]);
        }
        return this.#createItem({ key: column, column, children }, [column]);
      }
      const { hidden, hidingDisabled } = column;
      return this.#createItem({ key: column, column, hidden, hidingDisabled }, [column]);
    }

    /**
     * Returns a copy of the item named after the given columns, which are
     * the columns and column groups that the item stands for.
     * @private
     */
    #createItem(item, columns) {
      return { ...item, columns, name: getEntryName(columns) };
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
      const focusedCheckbox = this.focused;
      const focusedIndex = this._getItems().indexOf(focusedCheckbox);

      // The title is in light DOM, so that a dialog or a popover can use it
      // as its accessible name with `aria-labelledby`.
      render(
        html`
          ${
            this.titleHidden
              ? nothing
              : html`
                  <div slot="title" id="${this.#titleId}" role="heading" aria-level="${this.headingLevel ?? 3}">
                    ${i18n.title}
                  </div>
                `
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
                    <span slot="prefix"></span>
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
                    <span></span>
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
            this.allColumnsCheckboxHidden
              ? nothing
              : html`
                  <vaadin-checkbox
                    slot="toggle-all"
                    label="${filter ? i18n.matchingColumns : i18n.allColumns}"
                    .checked="${live(checked)}"
                    .indeterminate="${live(indeterminate)}"
                    ?disabled="${disabled}"
                    @change="${(event) => this.#setItemsVisible(leafItems, event.target.checked)}"
                  ></vaadin-checkbox>
                `
          }
          ${this.#renderItems(items)}
        `,
        this,
        { host: this },
      );

      if (focusedCheckbox && (!focusedCheckbox.isConnected || focusedCheckbox.disabled)) {
        this.#focusItemAt(focusedIndex);
      } else if (focused?.isConnected && root.activeElement !== focused) {
        // A list item loses focus when it is moved in the list
        focused.focus({ focusVisible: isKeyboardActive() });
      }
    }

    /**
     * Moves focus to the checkbox that takes the place of a focused checkbox
     * that was removed from the list or disabled, so that focus is not lost.
     * @private
     */
    #focusItemAt(index) {
      const items = this._getItems();
      const idx = this._getAvailableIndex(
        items,
        Math.min(index, items.length - 1),
        1,
        (item) => !isElementHidden(item),
      );
      if (idx >= 0) {
        this._focus(idx, { focusVisible: isKeyboardActive() });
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
              <vaadin-checkbox
                label="${item.name}"
                .checked="${live(checked)}"
                .indeterminate="${live(indeterminate)}"
                ?disabled="${disabled}"
                @change="${(event) => this.#setItemsVisible(leafItems, event.target.checked)}"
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

    /**
     * Shows or hides the given leaf items, leaving out the items that the
     * user cannot hide and the items that are already in that state.
     * @private
     */
    #setItemsVisible(items, visible) {
      const hidden = !visible;
      const changes = items
        .filter((item) => !item.hidingDisabled && !!item.hidden !== hidden)
        .map((item) => ({ item, hidden }));
      this.#applyVisibilityChanges(changes);
      // Restore the checkbox state in case nothing was changed
      this.requestUpdate();
    }

    /**
     * Applies a list of visibility changes, each one an `item` with the new
     * `hidden` state. The columns are changed through the grid, with one call
     * for all columns that get the same state, so that the grid updates once
     * and fires one `column-visibility-change` event.
     *
     * When the grid provides the list, no column is changed. The changes are
     * shown at once in all configurators of the grid, and reported to the
     * provider of the list with one event on the grid. They are shown until
     * the grid gets a list whose `lastChangeId` is the id of that event or
     * later, which has the state that the provider has set.
     * @private
     */
    #applyVisibilityChanges(changes) {
      if (this.#getServerItems()) {
        this.#applyServerVisibilityChanges(changes);
        return;
      }

      [true, false].forEach((hidden) => {
        const columns = changes.filter((change) => change.hidden === hidden).map((change) => change.item.column);
        if (columns.length > 0) {
          this.target._setColumnsHidden(columns, hidden);
        }
      });
    }

    /** @private */
    #applyServerVisibilityChanges(changes) {
      if (changes.length === 0) {
        return;
      }
      const state = getPendingChanges(this.target);
      state.lastId += 1;
      const id = state.lastId;
      changes.forEach(({ item, hidden }) => state.pending.set(item.key, { id, hidden }));
      /** @internal to not document it in CEM */
      this.target.dispatchEvent(
        new CustomEvent('column-configurator-visibility-change', {
          detail: {
            id,
            changes: changes.map(({ item, hidden }) => ({ key: item.key, hidden })),
          },
        }),
      );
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
        announce(i18n.searchResult.none);
      } else if (count === 1) {
        announce(i18n.searchResult.one);
      } else {
        announce(i18n.searchResult.many.replace('{count}', count));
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
  };
