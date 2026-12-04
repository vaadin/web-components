/**
 * @license
 * Copyright (c) 2023 - 2026 Vaadin Ltd.
 * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
 */
import './vaadin-side-nav-item.js';
import { html, LitElement } from 'lit';
import { FocusMixin } from '@vaadin/a11y-base/src/focus-mixin.js';
import { getDeepActiveElement, getTabbableElements, isKeyboardActive } from '@vaadin/a11y-base/src/focus-utils.js';
import { defineCustomElement } from '@vaadin/component-base/src/define.js';
import { ElementMixin } from '@vaadin/component-base/src/element-mixin.js';
import { PolylitMixin } from '@vaadin/component-base/src/polylit-mixin.js';
import { SlotStylesMixin } from '@vaadin/component-base/src/slot-styles-mixin.js';
import { generateUniqueId } from '@vaadin/component-base/src/unique-id-utils.js';
import { LumoInjectionMixin } from '@vaadin/vaadin-themable-mixin/lumo-injection-mixin.js';
import { ThemableMixin } from '@vaadin/vaadin-themable-mixin/vaadin-themable-mixin.js';
import { sideNavSlotStyles, sideNavStyles } from './styles/vaadin-side-nav-base-styles.js';
import { SideNavChildrenMixin } from './vaadin-side-nav-children-mixin.js';

// Rail mode hover timings
const OPEN_DELAY = 150;
const CLOSE_DELAY = 300;

/**
 * Returns true when the node is the ancestor or inside it in the flat tree.
 * @param {Node} node
 * @param {Node} ancestor
 * @return {boolean}
 */
function isComposedDescendant(node, ancestor) {
  let current = node;
  while (current) {
    if (current === ancestor) {
      return true;
    }
    current = current.assignedSlot || current.parentNode || current.host;
  }
  return false;
}

/**
 * `<vaadin-side-nav>` is a Web Component for navigation menus.
 *
 * ```html
 * <vaadin-side-nav>
 *   <vaadin-side-nav-item>Item 1</vaadin-side-nav-item>
 *   <vaadin-side-nav-item>Item 2</vaadin-side-nav-item>
 *   <vaadin-side-nav-item>Item 3</vaadin-side-nav-item>
 *   <vaadin-side-nav-item>Item 4</vaadin-side-nav-item>
 * </vaadin-side-nav>
 * ```
 *
 * ### Customization
 *
 * You can configure the component by using `slot` names.
 *
 * Slot name | Description
 * ----------|-------------
 * `label`   | The label (text) inside the side nav.
 *
 * #### Example
 *
 * ```html
 * <vaadin-side-nav>
 *   <span slot="label">Main menu</span>
 *   <vaadin-side-nav-item>Item</vaadin-side-nav-item>
 * </vaadin-side-nav>
 * ```
 *
 * ### Styling
 *
 * The following shadow DOM parts are available for styling:
 *
 * Part name       | Description
 * ----------------|----------------
 * `label`         | The label element
 * `children`      | The element that wraps child items
 * `toggle-button` | The toggle button
 *
 * The following state attributes are available for styling:
 *
 * Attribute    | Description
 * -------------|-------------
 * `collapsed`  | Set when the element is collapsed.
 * `compact`    | Set when the element is compact.
 * `pinned`     | Set when the panel is pinned (compact only).
 * `docked`     | Set when the panel of the current item is docked.
 * `focus-ring` | Set when the label is focused using the keyboard.
 * `focused`    | Set when the label is focused.
 *
 * The following custom CSS properties are available for styling:
 *
 * Custom CSS property                       |
 * :-----------------------------------------|
 * | `--vaadin-side-nav-child-indent`        |
 * | `--vaadin-side-nav-items-gap`           |
 * | `--vaadin-side-nav-label-color`         |
 * | `--vaadin-side-nav-label-font-size`     |
 * | `--vaadin-side-nav-label-font-weight`   |
 * | `--vaadin-side-nav-label-line-height`   |
 *
 * See [Styling Components](https://vaadin.com/docs/latest/styling/styling-components) documentation.
 *
 * @fires {CustomEvent} collapsed-changed - Fired when the `collapsed` property changes.
 * @fires {CustomEvent} pinned-changed - Fired when the `pinned` property changes.
 * @fires {CustomEvent} docked-changed - Fired when the `docked` property changes.
 *
 * @attr {string} theme - The theme variants to apply to the component.
 * @customElement vaadin-side-nav
 * @extends HTMLElement
 */
class SideNav extends SideNavChildrenMixin(
  SlotStylesMixin(FocusMixin(ElementMixin(ThemableMixin(PolylitMixin(LumoInjectionMixin(LitElement)))))),
) {
  static get is() {
    return 'vaadin-side-nav';
  }

  static get shadowRootOptions() {
    return { ...LitElement.shadowRootOptions, delegatesFocus: true };
  }

  static get properties() {
    return {
      /**
       * Whether the side nav is collapsible. When enabled, the toggle icon is shown.
       */
      collapsible: {
        type: Boolean,
        value: false,
        reflectToAttribute: true,
      },

      /**
       * Whether the side nav is collapsed. When collapsed, the items are hidden.
       */
      collapsed: {
        type: Boolean,
        value: false,
        notify: true,
        reflectToAttribute: true,
      },

      /**
       * When true, the root items only show their prefix. Their child items
       * are rendered in a popover. Nested items are not affected.
       * The label is visually hidden, and only the toggle button stays visible.
       */
      compact: {
        type: Boolean,
        value: false,
        reflectToAttribute: true,
      },

      /**
       * Callback function for router integration.
       *
       * When a side nav item link is clicked, this function is called and the default click action is cancelled.
       * This delegates the responsibility of navigation to the function's logic.
       *
       * The click event action is not cancelled in the following cases:
       * - The click event has a modifier (e.g. `metaKey`, `shiftKey`)
       * - The click event is on an external link
       * - The click event is on a link with `target="_blank"`
       * - The function explicitly returns `false`
       *
       * The function receives an object with the properties of the clicked side-nav item:
       * - `path`: The path of the navigation item.
       * - `target`: The target of the navigation item.
       * - `current`: A boolean indicating whether the navigation item is currently selected.
       * - `expanded`: A boolean indicating whether the navigation item is expanded.
       * - `pathAliases`: An array of path aliases for the navigation item.
       * - `originalEvent`: The original DOM event that triggered the navigation.
       *
       * Also see the `location` property for updating the highlighted navigation item on route change.
       *
       * @type {function(Object): boolean | undefined}
       */
      onNavigate: {
        attribute: false,
      },

      /**
       * A change to this property triggers an update of the highlighted item in the side navigation. While it typically
       * corresponds to the browser's URL, the specific value assigned to the property is irrelevant. The component has
       * its own internal logic for determining which item is highlighted.
       *
       * The main use case for this property is when the side navigation is used with a client-side router. In this case,
       * the component needs to be informed about route changes so it can update the highlighted item.
       *
       * @type {any}
       */
      location: {
        observer: '__locationChanged',
      },

      /**
       * Whether to expand parent items of the nested matching item after initial
       * rendering or navigation. By default, all the parent items are expanded.
       * Set to true to disable this behavior.
       *
       * @attr {boolean} no-auto-expand
       */
      noAutoExpand: {
        type: Boolean,
        reflectToAttribute: true,
        value: false,
      },

      /**
       * Rail mode. When true and `compact`, the panel of the current root item
       * docks in the side nav and pushes the content.
       */
      pinned: {
        type: Boolean,
        value: false,
        notify: true,
        reflectToAttribute: true,
      },

      /**
       * Rail mode. True when the side nav is compact and pinned, and the current
       * root item has a panel. The panel is then docked in the side nav.
       */
      docked: {
        type: Boolean,
        value: false,
        readOnly: true,
        notify: true,
        reflectToAttribute: true,
      },

      /** @private */
      _openedItem: {
        attribute: false,
      },

      /** @private */
      _currentItem: {
        attribute: false,
      },
    };
  }

  static get styles() {
    return sideNavStyles;
  }

  static get lumoInjector() {
    return { ...super.lumoInjector, includeBaseStyles: true };
  }

  /** @protected */
  get slotStyles() {
    return [sideNavSlotStyles];
  }

  constructor() {
    super();

    this._labelId = `side-nav-label-${generateUniqueId()}`;
    this.addEventListener('click', this.__onClick);

    // Rail mode
    this.__boundOnDocumentPointerDown = this.__onDocumentPointerDown.bind(this);
    this.__boundOnDocumentTabKeyDown = this.__onDocumentTabKeyDown.bind(this);
    this.__railObserver = new MutationObserver(() => this.__updateCurrentItem());
    this.addEventListener('pointerover', this.__onRailPointerOver);
    this.addEventListener('pointerleave', this.__onRailPointerLeave);
    this.addEventListener('focusout', this.__onRailFocusOut);
    this.addEventListener('keydown', this.__onRailKeyDown);
    this.addEventListener('click', this.__onRailClick);
    this.addEventListener('side-nav-item-toggle', this.__onItemToggle);
    this.addEventListener('side-nav-item-pin', this.__onItemPin);
  }

  /** @protected */
  connectedCallback() {
    super.connectedCallback();

    this.__railObserver.observe(this, {
      attributes: true,
      attributeFilter: ['current', 'has-current-child', 'has-children', 'has-panel'],
      subtree: true,
    });
    this.__updateCurrentItem();
  }

  /** @protected */
  disconnectedCallback() {
    super.disconnectedCallback();

    this.__railObserver.disconnect();
    document.removeEventListener('pointerdown', this.__boundOnDocumentPointerDown, true);
    document.removeEventListener('keydown', this.__boundOnDocumentTabKeyDown, true);
    this.__clearTimers();
  }

  /**
   * Name of the slot to be used for children.
   * @protected
   * @override
   */
  get _itemsSlotName() {
    return '';
  }

  /** @protected */
  get focusElement() {
    return this.shadowRoot.querySelector('button');
  }

  /** @protected */
  firstUpdated() {
    super.firstUpdated();

    // By default, if the user hasn't provided a custom role,
    // the role attribute is set to "navigation".
    if (!this.hasAttribute('role')) {
      this.setAttribute('role', 'navigation');
    }
  }

  /** @protected */
  willUpdate(props) {
    super.willUpdate(props);

    if (props.has('_items')) {
      this.__updateCurrentItem();
    }

    // Navigating to another item ends the preview, leaving compact closes the panel
    if ((props.has('_currentItem') && props.get('_currentItem')) || !this.compact) {
      this._openedItem = null;
    }

    const docked = !!(this.compact && this.pinned && this._currentItem && this._currentItem._hasPanel);
    if (docked && this._openedItem === this._currentItem) {
      this._openedItem = null;
    }
    if (docked !== this.docked) {
      this._setDocked(docked);
    }
  }

  /** @protected */
  updated(props) {
    super.updated(props);

    // Keep the items' own compact unless the side nav is or was compact
    if ((props.has('compact') || props.has('_items')) && (this.compact || props.get('compact'))) {
      this._items.forEach((item) => {
        item.compact = this.compact;
      });
    }

    if (props.has('docked')) {
      if (this.docked) {
        document.addEventListener('keydown', this.__boundOnDocumentTabKeyDown, true);
      } else {
        document.removeEventListener('keydown', this.__boundOnDocumentTabKeyDown, true);
      }
    }

    if (
      props.has('compact') ||
      props.has('_items') ||
      props.has('pinned') ||
      props.has('docked') ||
      props.has('_openedItem') ||
      props.has('_currentItem')
    ) {
      this.__applyRailState(props.get('_openedItem'));
    }
  }

  /** @protected */
  render() {
    return html`
      ${
        this.collapsible
          ? html`
              <button
                part="label"
                @click="${this._onLabelClick}"
                aria-expanded="${!this.collapsed}"
                aria-controls="children"
              >
                <slot name="label" @slotchange="${this._onLabelSlotChange}"></slot>
                <span part="toggle-button" aria-hidden="true"></span>
              </button>
            `
          : html`
              <div part="label">
                <slot name="label" @slotchange="${this._onLabelSlotChange}"></slot>
              </div>
            `
      }
      <ul
        id="children"
        role="list"
        part="children"
        ?hidden="${this.collapsed}"
        aria-hidden="${this.collapsed ? 'true' : 'false'}"
      >
        <slot></slot>
      </ul>
    `;
  }

  /**
   * @param {Event} event
   * @return {boolean}
   * @protected
   * @override
   */
  _shouldSetFocus(event) {
    return event.composedPath()[0] === this.focusElement;
  }

  /** @private */
  _onLabelClick() {
    if (this.collapsible) {
      this.__toggleCollapsed();
    }
  }

  /** @private */
  _onLabelSlotChange() {
    const label = this.querySelector('[slot="label"]');
    if (label) {
      if (!label.id) {
        label.id = this._labelId;
      }
      this.setAttribute('aria-labelledby', label.id);
    } else {
      this.removeAttribute('aria-labelledby');
    }
  }

  /** @private */
  __locationChanged() {
    window.dispatchEvent(new CustomEvent('side-nav-location-changed'));
  }

  /** @private */
  __toggleCollapsed() {
    this.collapsed = !this.collapsed;
  }

  /** @private */
  __onClick(e) {
    if (!this.onNavigate) {
      return;
    }

    const hasModifier = e.metaKey || e.shiftKey;
    if (hasModifier) {
      // Allow default action for clicks with modifiers
      return;
    }

    const composedPath = e.composedPath();
    const item = composedPath.find((el) => el.localName && el.localName.includes('side-nav-item'));
    const anchor = composedPath.find((el) => el instanceof HTMLAnchorElement);
    if (!item || !item.shadowRoot.contains(anchor)) {
      // Not a click on a side-nav-item anchor
      return;
    }

    const isRelative = anchor.href && anchor.href.startsWith(location.origin);
    if (!isRelative) {
      // Allow default action for external links
      return;
    }

    if (item.target === '_blank') {
      // Allow default action for links with target="_blank"
      return;
    }

    if (item.routerIgnore) {
      // Allow default action when client-side routing is ignored
      return;
    }

    // Call the onNavigate callback
    const result = this.onNavigate({
      path: item.path,
      target: item.target,
      current: item.current,
      expanded: item.expanded,
      pathAliases: item.pathAliases,
      originalEvent: e,
    });

    if (result !== false) {
      // Cancel the default action if the callback didn't return false
      e.preventDefault();
    }
  }

  /** @private */
  get __dockedItem() {
    return this.docked ? this._currentItem : null;
  }

  /** @private */
  get __shownItem() {
    return this._openedItem || this.__dockedItem;
  }

  /** @private */
  get __isOverlayOpen() {
    return !!this._openedItem;
  }

  /** @private */
  __updateCurrentItem() {
    this._currentItem = this._items.find((item) => item.current || item.hasAttribute('has-current-child')) || null;
    // The panel of the current item can appear or go away
    this.requestUpdate('_currentItem');
  }

  /** @private */
  __applyRailState(prevOpened) {
    const opened = this._openedItem;
    const docked = this.__dockedItem;
    // Moving along the rail swaps the overlays at once, only the first open and the last close animate
    const isSwap = !!(prevOpened && opened && prevOpened !== opened);

    if (opened) {
      // Position the overlay at the end edge of the rail, over the docked panel (LTR only)
      const rect = this.getBoundingClientRect();
      const panel = docked && docked._panelElement;
      const box = panel ? panel.getBoundingClientRect() : rect;
      this.style.setProperty('--_vaadin-side-nav-overlay-start', `${rect.right}px`);
      this.style.setProperty('--_vaadin-side-nav-overlay-top', `${box.top}px`);
      this.style.setProperty('--_vaadin-side-nav-overlay-height', `${box.height}px`);
      document.addEventListener('pointerdown', this.__boundOnDocumentPointerDown, true);
    } else {
      document.removeEventListener('pointerdown', this.__boundOnDocumentPointerDown, true);
    }

    this._items.forEach((item) => {
      const isDocked = item === docked;
      const isShown = item === opened || isDocked;
      let isSwitching = false;
      if (item._panelShown && item._isFocusInPanel()) {
        if (!isShown) {
          // Keep the focus in the side nav when its panel hides
          item._button.focus({ focusVisible: isKeyboardActive() });
        } else {
          isSwitching = item._panelDocked !== isDocked;
        }
      }
      const active = getDeepActiveElement();
      item._rail = this.compact;
      item._pinned = this.pinned;
      item._canPin = item === this._currentItem;
      item._overDock = !!docked;
      item._panelSwap = isSwap && (item === opened || item === prevOpened);
      item._panelShown = isShown;
      item._panelDocked = isDocked;
      if (isSwitching) {
        this.__restoreFocusAfterSwitch(item, active);
      }
    });
  }

  /**
   * Switching between overlay and docked re-renders the panel wrapper.
   * Restores the focus to the new pin button, or to the slotted element.
   * @private
   */
  async __restoreFocusAfterSwitch(item, active) {
    this.__isSwitchingMode = true;
    const wasPin = active.matches('[part~="pin"]');

    await item.updateComplete;
    const popover = item.shadowRoot.querySelector('vaadin-popover');
    if (popover) {
      await popover.updateComplete;
      await popover.$.overlay.updateComplete;
    }

    const target = wasPin ? item._pinButton : active.isConnected ? active : item._button;
    if (getDeepActiveElement() !== target) {
      target.focus({ focusVisible: isKeyboardActive() });
    }
    if (getDeepActiveElement() !== target) {
      // The overlay renders its content in the next frame
      await new Promise((resolve) => {
        requestAnimationFrame(resolve);
      });
      target.focus({ focusVisible: isKeyboardActive() });
    }
    this.__isSwitchingMode = false;
  }

  /**
   * Returns true when the keyboard focus is inside the overlay.
   * Hover never swaps or closes the overlay then.
   * @private
   */
  __isKeyboardFocusInOverlay() {
    const opened = this._openedItem;
    return !!opened && isKeyboardActive() && opened._isFocusInPanel();
  }

  /** @private */
  __clearTimers() {
    clearTimeout(this.__openTimeout);
    clearTimeout(this.__closeTimeout);
  }

  /** @private */
  __onRailPointerOver(event) {
    if (!this.compact || event.pointerType !== 'mouse') {
      return;
    }
    this.__isPointerInside = true;
    clearTimeout(this.__closeTimeout);

    const path = event.composedPath();
    const item = this._items.find((el) => path.includes(el));
    const target = item && !path.includes(item._panelElement) ? item : null;
    if (target === this.__hoveredItem) {
      return;
    }
    this.__hoveredItem = target;
    clearTimeout(this.__openTimeout);
    if (target) {
      this.__onItemHover(target);
    }
  }

  /** @private */
  __onItemHover(item) {
    if (this.__isKeyboardFocusInOverlay()) {
      return;
    }

    if (!item._hasPanel) {
      // Hover never changes the drawer width: the docked panel stays
      if (this.__isOverlayOpen) {
        this._openedItem = null;
      }
      return;
    }

    if (item === this.__dockedItem) {
      // The docked item opens no overlay
      this._openedItem = null;
    } else if (this._openedItem) {
      this._openedItem = item;
    } else {
      this.__openTimeout = setTimeout(() => {
        this._openedItem = item;
      }, OPEN_DELAY);
    }
  }

  /** @private */
  __onRailPointerLeave(event) {
    if (!this.compact || event.pointerType !== 'mouse') {
      return;
    }
    this.__isPointerInside = false;
    this.__hoveredItem = null;
    clearTimeout(this.__openTimeout);

    if (!this._openedItem) {
      return;
    }

    clearTimeout(this.__closeTimeout);
    this.__closeTimeout = setTimeout(() => {
      if (!this.__isKeyboardFocusInOverlay()) {
        this._openedItem = null;
      }
    }, CLOSE_DELAY);
  }

  /** @private */
  __onRailFocusOut(event) {
    if (this.__isSwitchingMode || !this._openedItem) {
      return;
    }

    const next = event.relatedTarget;
    // Tab out of the opened item closes the overlay
    if (next && !this._openedItem.contains(next)) {
      this._openedItem = null;
    }
  }

  /** @private */
  __onRailKeyDown(event) {
    const docked = this.__dockedItem;
    if (event.key === 'Escape' && !this._openedItem && docked && docked._isFocusInPanel()) {
      event.preventDefault();
      event.stopPropagation();
      this.__isDockEnteredFromRail = false;
      docked._button.focus({ focusVisible: true });
      return;
    }

    if (event.key !== 'Escape' || !this._openedItem) {
      return;
    }

    // Keep app-layout from closing the overlay drawer
    event.preventDefault();
    event.stopPropagation();
    this.__closeOverlay();
  }

  /** @private */
  __closeOverlay() {
    const item = this._openedItem;
    if (!item) {
      return;
    }
    this.__clearTimers();
    if (item.contains(this.getRootNode().activeElement)) {
      item._button.focus({ focusVisible: isKeyboardActive() });
    }
    this._openedItem = null;
  }

  /**
   * Docked: Tab reaches the docked panel after the last Tab stop of the column
   * that holds the side nav, as if the panel were a second column.
   * @private
   */
  __onDocumentTabKeyDown(event) {
    const panel = this.__dockedItem && this.__dockedItem._panelElement;
    if (event.key !== 'Tab' || event.ctrlKey || event.altKey || event.metaKey || !panel) {
      return;
    }

    const active = getDeepActiveElement();
    if (!isComposedDescendant(active, panel)) {
      this.__isDockEnteredFromRail = false;
    }

    const all = getTabbableElements(document.body);
    const dock = all.filter((el) => isComposedDescendant(el, panel));
    const rest = all.filter((el) => !dock.includes(el));
    // After Enter on the docked item, leaving the dock returns to the rail like leaving an overlay
    const column = this.closest('[slot="drawer"]') || this.parentElement;
    const dockStart = this.__isDockEnteredFromRail
      ? rest.indexOf(this.__dockedItem._button) + 1
      : rest.findLastIndex((el) => isComposedDescendant(el, column)) + 1;
    const order = [...rest.slice(0, dockStart), ...dock, ...rest.slice(dockStart)];

    const step = event.shiftKey ? -1 : 1;
    const index = order.indexOf(active);
    const next = index >= 0 ? order[index + step] : null;
    if (next && next !== all[all.indexOf(active) + step]) {
      event.preventDefault();
      next.focus({ focusVisible: true });
    }
  }

  /** @private */
  __onDocumentPointerDown(event) {
    if (this.__isOverlayOpen && !event.composedPath().includes(this)) {
      this.__clearTimers();
      this._openedItem = null;
    }
  }

  /** @private */
  __onRailClick(event) {
    // A link click closes the overlay
    const anchor = event.composedPath().find((el) => el instanceof HTMLAnchorElement && el.hasAttribute('href'));
    if (anchor && this.__isOverlayOpen) {
      this.__clearTimers();
      this._openedItem = null;
    }
  }

  /** @private */
  __onItemToggle(event) {
    const item = event.target;
    this.__clearTimers();

    // A mouse click keeps the panel opened on hover
    if (event.detail.isMouse && this.__shownItem === item) {
      return;
    }

    if (this.docked && item === this.__dockedItem) {
      // Enter on the docked item moves the focus into the dock
      this._openedItem = null;
      if (!event.detail.isMouse) {
        this.__focusDockedPage(item);
      }
      return;
    }

    if (this.docked) {
      this._openedItem = this._openedItem === item ? null : item;
    } else {
      this._openedItem = this._openedItem === item ? null : item;
    }

    // Opening with the keyboard moves the focus into the overlay
    if (!event.detail.isMouse && this._openedItem === item) {
      this.__focusFirstPage(item);
    }
  }

  /**
   * Moves the focus to the first page in the overlay of the item.
   * @private
   */
  /**
   * Focuses the current page in the dock, or its first page.
   * @private
   */
  __focusDockedPage(item) {
    const current = item.querySelector('vaadin-side-nav-item[current]');
    const first = item.querySelector(':scope > [slot="children"], :scope > [slot="panel"] vaadin-side-nav-item');
    for (const page of [current, first]) {
      const target = page && page.shadowRoot.querySelector('a[href]');
      if (target) {
        target.focus({ focusVisible: true });
        if (getDeepActiveElement() === target) {
          this.__isDockEnteredFromRail = true;
          return;
        }
      }
    }
  }

  async __focusFirstPage(item) {
    await item.updateComplete;
    const popover = item.shadowRoot.querySelector('vaadin-popover');
    if (popover) {
      await popover.updateComplete;
      await popover.$.overlay.updateComplete;
    }
    // The overlay renders its content in the next frame
    await new Promise((resolve) => {
      requestAnimationFrame(resolve);
    });
    if (this._openedItem !== item) {
      return;
    }
    const page = item.querySelector(
      ':scope > [slot="children"], :scope > [slot="panel"] vaadin-side-nav-item, :scope > [slot="panel"] a[href]',
    );
    const target = (page && page.shadowRoot && page.shadowRoot.querySelector('a[href]')) || page;
    if (target) {
      target.focus({ focusVisible: true });
    }
  }

  /** @private */
  __onItemPin(event) {
    this.__clearTimers();
    // Keep the same panel shown, in the other mode
    this._openedItem = event.target;
    this.pinned = !this.pinned;
  }
}

defineCustomElement(SideNav);

export { SideNav };
