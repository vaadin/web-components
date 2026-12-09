/**
 * @license
 * Copyright (c) 2023 - 2026 Vaadin Ltd.
 * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
 */
import { I18nMixin } from '@vaadin/component-base/src/i18n-mixin.js';

const DEFAULT_I18N = {
  toggle: 'Toggle child items',
};

export const SideNavChildrenMixin = (superClass) =>
  class SideNavChildrenMixin extends I18nMixin(superClass) {
    static get properties() {
      return {
        /**
         * List of child items of this component.
         * @protected
         */
        _items: {
          type: Array,
          value: () => [],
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
     * When not set, defaults to `undefined`.
     *
     * The object has the following structure and default values:
     * ```js
     * {
     *   toggle: 'Toggle child items'
     * }
     * ```
     * @type {SideNavI18n | undefined}
     */
    get i18n() {
      return super.i18n;
    }

    set i18n(value) {
      super.i18n = value;
    }

    /**
     * Name of the slot to be used for children.
     * @protected
     */
    get _itemsSlotName() {
      return 'children';
    }

    /** @private */
    get __itemsSlot() {
      const name = this._itemsSlotName;
      return this.shadowRoot.querySelector(name ? `slot[name="${name}"]` : 'slot:not([name])');
    }

    /** @protected */
    firstUpdated() {
      super.firstUpdated();

      this.__updateItems(this.__itemsSlot);

      this.shadowRoot.addEventListener('slotchange', (event) => {
        // The slot can be re-rendered, so look it up on every change
        const itemsSlot = this.__itemsSlot;
        if (event.composedPath().includes(itemsSlot)) {
          this.__updateItems(itemsSlot);
        }
      });
    }

    /**
     * @protected
     * @override
     */
    updated(props) {
      super.updated(props);

      if (props.has('_items')) {
        this.toggleAttribute('has-children', this._items.length > 0);
      }

      if (props.has('_items') || props.has('__effectiveI18n')) {
        this._items.forEach((item) => {
          item.i18n = this.__effectiveI18n;
        });
      }
    }

    /** @private */
    __updateItems(slot) {
      const items = slot.assignedElements({ flatten: true });
      if (items.length !== this._items.length || items.some((item, index) => item !== this._items[index])) {
        this._items = items;
      }
    }
  };
