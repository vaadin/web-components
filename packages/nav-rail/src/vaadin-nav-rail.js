/**
 * @license
 * Copyright (c) 2000 - 2026 Vaadin Ltd.
 * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
 */
import { html, LitElement } from 'lit';
import { isKeyboardActive } from '@vaadin/a11y-base/src/focus-utils.js';
import { defineCustomElement } from '@vaadin/component-base/src/define.js';
import { ElementMixin } from '@vaadin/component-base/src/element-mixin.js';
import { PolylitMixin } from '@vaadin/component-base/src/polylit-mixin.js';
import { matchPaths } from '@vaadin/component-base/src/url-utils.js';
import { ThemableMixin } from '@vaadin/vaadin-themable-mixin/vaadin-themable-mixin.js';
import { navRailStyles } from './styles/vaadin-nav-rail-base-styles.js';
import { NavRailItem } from './vaadin-nav-rail-item.js';

const OPEN_DELAY = 150;
const CLOSE_DELAY = 300;

/**
 * `<vaadin-nav-rail>` is a vertical icon rail for top-level navigation.
 * Each item can have a section panel. Unpinned, the panel opens as an
 * overlay next to the rail on hover or with the item toggle. Pinned,
 * the panel of the current section docks in the rail and pushes the
 * content.
 *
 * Set `--vaadin-app-layout-drawer-width: auto` on `<vaadin-app-layout>`
 * so that the drawer follows the rail width.
 *
 * ```html
 * <vaadin-nav-rail slot="drawer">
 *   <vaadin-icon slot="start" icon="vaadin:vaadin-h"></vaadin-icon>
 *   <vaadin-nav-rail-item path="/people/directory">
 *     <vaadin-icon slot="prefix" icon="vaadin:users"></vaadin-icon>
 *     People
 *     <vaadin-side-nav slot="panel">...</vaadin-side-nav>
 *   </vaadin-nav-rail-item>
 *   <vaadin-nav-rail-item slot="end" path="/help">...</vaadin-nav-rail-item>
 * </vaadin-nav-rail>
 * ```
 *
 * ### Styling
 *
 * The following shadow DOM parts are available for styling:
 *
 * Part name | Description
 * ----------|------------
 * `start`   | The container wrapping the `start` slot
 * `items`   | The list wrapping the items
 *
 * The following state attributes are available for styling:
 *
 * Attribute | Description
 * ----------|------------
 * `pinned`  | Set when the panel is pinned
 * `docked`  | Set when the panel of the current section is docked in the rail
 *
 * The following custom CSS properties are available for styling:
 *
 * Custom CSS property                |
 * :----------------------------------|
 * | `--vaadin-nav-rail-panel-width`  |
 * | `--vaadin-nav-rail-item-width`   |
 * | `--vaadin-nav-rail-item-height`  |
 *
 * See [Styling Components](https://vaadin.com/docs/latest/styling/styling-components) documentation.
 *
 * @fires {CustomEvent} pinned-changed - Fired when the `pinned` property changes.
 * @fires {CustomEvent} docked-changed - Fired when the `docked` property changes.
 *
 * @customElement vaadin-nav-rail
 * @extends HTMLElement
 */
class NavRail extends ElementMixin(ThemableMixin(PolylitMixin(LitElement))) {
  static get is() {
    return 'vaadin-nav-rail';
  }

  static get styles() {
    return navRailStyles;
  }

  static get properties() {
    return {
      /**
       * When true, the panel of the current section docks in the rail.
       */
      pinned: {
        type: Boolean,
        value: false,
        notify: true,
        reflectToAttribute: true,
      },

      /**
       * True when the rail is pinned and the current section has a panel.
       * The panel is then docked in the rail.
       */
      docked: {
        type: Boolean,
        value: false,
        readOnly: true,
        notify: true,
        reflectToAttribute: true,
      },

      /**
       * A change to this property updates the current section, and the
       * current items of the side-navs in the panels.
       *
       * @type {unknown}
       */
      location: {
        observer: '__locationChanged',
      },

      /**
       * Callback for client-side navigation, the same as in `<vaadin-side-nav>`.
       * Applies to the rail item links and to the side-navs in the panels.
       *
       * @type {((event: { path: string, current: boolean, originalEvent: Event }) => boolean) | undefined}
       */
      onNavigate: {
        attribute: false,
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

  constructor() {
    super();

    this.__boundUpdateCurrent = this.__updateCurrent.bind(this);
    this.__boundOnDocumentPointerDown = this.__onDocumentPointerDown.bind(this);
    this.__mutationObserver = new MutationObserver((records) => {
      if (records.some((r) => r.target.localName === 'vaadin-side-nav-item')) {
        this.__updateCurrent();
      }
    });

    this.addEventListener('pointerover', this.__onPointerOver);
    this.addEventListener('pointerleave', this.__onPointerLeave);
    this.addEventListener('focusout', this.__onFocusOut);
    this.addEventListener('keydown', this.__onKeyDown);
    this.addEventListener('click', this.__onClick);
    this.addEventListener('nav-rail-item-toggle', this.__onItemToggle);
    this.addEventListener('nav-rail-item-pin', this.__onItemPin);
    this.addEventListener('nav-rail-item-panel-changed', this.__onItemsChanged);
  }

  /** @protected */
  render() {
    return html`
      <div part="start">
        <slot name="start" @slotchange="${this.__onStartSlotChange}"></slot>
      </div>
      <div part="items" role="list">
        <slot @slotchange="${this.__onItemsChanged}"></slot>
        <div part="spacer"></div>
        <slot name="end" @slotchange="${this.__onItemsChanged}"></slot>
      </div>
    `;
  }

  /**
   * @protected
   * @override
   */
  firstUpdated() {
    super.firstUpdated();

    if (!this.hasAttribute('role')) {
      this.setAttribute('role', 'navigation');
    }
    if (!this.hasAttribute('aria-label') && !this.hasAttribute('aria-labelledby')) {
      this.setAttribute('aria-label', 'Main');
    }
  }

  /** @protected */
  connectedCallback() {
    super.connectedCallback();

    this.__mutationObserver.observe(this, { attributes: true, attributeFilter: ['current'], subtree: true });
    window.addEventListener('popstate', this.__boundUpdateCurrent);
    window.addEventListener('vaadin-navigated', this.__boundUpdateCurrent);
    this.__updateCurrent();
  }

  /** @protected */
  disconnectedCallback() {
    super.disconnectedCallback();

    this.__mutationObserver.disconnect();
    window.removeEventListener('popstate', this.__boundUpdateCurrent);
    window.removeEventListener('vaadin-navigated', this.__boundUpdateCurrent);
    document.removeEventListener('pointerdown', this.__boundOnDocumentPointerDown, true);
    this.__clearTimers();
  }

  /**
   * @protected
   * @override
   */
  willUpdate(props) {
    super.willUpdate(props);

    // Navigating to another section ends the preview
    if (props.has('_currentItem') && props.get('_currentItem')) {
      this._openedItem = null;
    }

    const docked = !!(this.pinned && this._currentItem && this._currentItem._hasPanel);
    if (docked && this._openedItem === this._currentItem) {
      this._openedItem = null;
    }
    if (docked !== this.docked) {
      this._setDocked(docked);
    }
  }

  /**
   * @protected
   * @override
   */
  updated(props) {
    super.updated(props);

    if (props.has('onNavigate')) {
      this.__propagateToSideNavs();
    }

    if (props.has('pinned') || props.has('docked') || props.has('_openedItem') || props.has('_currentItem')) {
      this.__applyState();
    }
  }

  /** @private */
  get __items() {
    return [...this.children].filter((el) => el instanceof NavRailItem);
  }

  /** @private */
  get __shownItem() {
    return this._openedItem || (this.docked ? this._currentItem : null);
  }

  /** @private */
  get __isOverlayOpen() {
    return !!this._openedItem && !this.docked;
  }

  /** @private */
  __applyState() {
    const shown = this.__shownItem;
    const overlay = !!shown && !this.docked;

    if (overlay) {
      // Position the overlay at the end edge of the rail (LTR only)
      const rect = this.getBoundingClientRect();
      this.style.setProperty('--_vaadin-nav-rail-overlay-start', `${rect.right}px`);
      this.style.setProperty('--_vaadin-nav-rail-overlay-top', `${rect.top}px`);
      this.style.setProperty('--_vaadin-nav-rail-overlay-height', `${rect.height}px`);
      document.addEventListener('pointerdown', this.__boundOnDocumentPointerDown, true);
    } else {
      document.removeEventListener('pointerdown', this.__boundOnDocumentPointerDown, true);
    }

    this.__items.forEach((item) => {
      const isShown = item === shown;
      if (!isShown && item._panelShown && item._isFocusInPanel()) {
        // Keep the focus in the rail when its panel hides
        item._link.focus({ focusVisible: isKeyboardActive() });
      }
      item._panelShown = isShown;
      item._panelOverlay = isShown && overlay;
      item._pinned = this.pinned;
      item._setCurrent(item === this._currentItem);
    });
  }

  /** @private */
  __propagateToSideNavs() {
    this.querySelectorAll('vaadin-side-nav').forEach((nav) => {
      nav.onNavigate = this.onNavigate;
    });
  }

  /** @private */
  __locationChanged(location) {
    this.querySelectorAll('vaadin-side-nav').forEach((nav) => {
      nav.location = location;
    });
    this.__updateCurrent();
  }

  /** @private */
  __updateCurrent() {
    const browserPath = `${document.location.pathname}${document.location.search}`;
    const items = this.__items;
    items.forEach((item) => {
      item._exactMatch = item.path != null && matchPaths(browserPath, item.path);
    });
    this._currentItem =
      items.find((item) => item._exactMatch) ||
      items.find((item) => item.querySelector('vaadin-side-nav-item[current]')) ||
      null;
  }

  /** @private */
  __onItemsChanged() {
    this.__propagateToSideNavs();
    this.__updateCurrent();
    this.requestUpdate('_currentItem');
  }

  /** @private */
  __onStartSlotChange(event) {
    this.toggleAttribute('has-start', event.target.assignedElements().length > 0);
  }

  /**
   * Returns true when the keyboard focus is inside the shown panel.
   * Hover never swaps or restores the panel then.
   * @private
   */
  __isKeyboardFocusInShownPanel() {
    const shown = this.__shownItem;
    return !!shown && isKeyboardActive() && shown._isFocusInPanel();
  }

  /** @private */
  __clearTimers() {
    clearTimeout(this.__openTimeout);
    clearTimeout(this.__closeTimeout);
  }

  /** @private */
  __onPointerOver(event) {
    if (event.pointerType !== 'mouse') {
      return;
    }
    this.__isPointerInside = true;
    clearTimeout(this.__closeTimeout);

    const path = event.composedPath();
    const item = path.find((el) => el instanceof NavRailItem);
    const target = item && !path.includes(item._panel) ? item : null;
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
    if (this.__isKeyboardFocusInShownPanel()) {
      return;
    }

    if (!item._hasPanel) {
      // Hover never changes the drawer width: the docked panel stays
      if (this.__isOverlayOpen) {
        this._openedItem = null;
      }
      return;
    }

    if (this.docked) {
      this._openedItem = item === this._currentItem ? null : item;
    } else if (this._openedItem) {
      this._openedItem = item;
    } else {
      this.__openTimeout = setTimeout(() => {
        this._openedItem = item;
      }, OPEN_DELAY);
    }
  }

  /** @private */
  __onPointerLeave(event) {
    if (event.pointerType !== 'mouse') {
      return;
    }
    this.__isPointerInside = false;
    this.__hoveredItem = null;
    clearTimeout(this.__openTimeout);

    if (!this._openedItem) {
      return;
    }

    if (this.docked) {
      // Keep a preview opened with the keyboard
      if (!(isKeyboardActive() && this._openedItem.contains(document.activeElement))) {
        this._openedItem = null;
      }
      return;
    }

    clearTimeout(this.__closeTimeout);
    this.__closeTimeout = setTimeout(() => {
      if (!this.__isKeyboardFocusInShownPanel()) {
        this._openedItem = null;
      }
    }, CLOSE_DELAY);
  }

  /** @private */
  __onFocusOut(event) {
    if (this.__isSwitchingMode || !this._openedItem) {
      return;
    }

    const next = event.relatedTarget;
    if (this.docked) {
      // Restore the current section when the focus leaves the rail
      if (!this.__isPointerInside && (!next || !this.contains(next))) {
        this._openedItem = null;
      }
      return;
    }

    // Tab out of the opened item closes the overlay
    if (next && !this._openedItem.contains(next)) {
      this._openedItem = null;
    }
  }

  /** @private */
  __onKeyDown(event) {
    if (event.key !== 'Escape' || !this._openedItem) {
      return;
    }

    // Keep app-layout from closing the overlay drawer
    event.preventDefault();
    event.stopPropagation();

    const item = this._openedItem;
    this.__clearTimers();
    if (item.contains(document.activeElement)) {
      item._toggleButton.focus({ focusVisible: true });
    }
    this._openedItem = null;
  }

  /** @private */
  __onDocumentPointerDown(event) {
    if (this.__isOverlayOpen && !event.composedPath().includes(this)) {
      this.__clearTimers();
      this._openedItem = null;
    }
  }

  /** @private */
  __onClick(event) {
    const path = event.composedPath();
    const anchor = path.find((el) => el instanceof HTMLAnchorElement && el.hasAttribute('href'));
    if (!anchor) {
      return;
    }

    const item = path.find((el) => el instanceof NavRailItem);
    const isRailLink = !!item && item.shadowRoot.contains(anchor);
    if (isRailLink && event.defaultPrevented) {
      // A tap that opened the panel
      return;
    }

    // A link click closes the overlay
    if (this.__isOverlayOpen) {
      this.__clearTimers();
      this._openedItem = null;
    }

    if (!isRailLink || !this.onNavigate || event.metaKey || event.shiftKey) {
      return;
    }

    if (!anchor.href.startsWith(window.location.origin)) {
      return;
    }

    const result = this.onNavigate({ path: item.path, current: item.current, originalEvent: event });
    if (result !== false) {
      event.preventDefault();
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

    if (this.docked) {
      this._openedItem = item === this._currentItem || this._openedItem === item ? null : item;
    } else {
      this._openedItem = this._openedItem === item ? null : item;
    }
  }

  /** @private */
  async __onItemPin(event) {
    const item = event.target;
    this.__clearTimers();
    this.__isSwitchingMode = true;

    // Keep the same panel shown, in the other mode
    this._openedItem = item;
    this.pinned = !this.pinned;

    await this.updateComplete;
    await item.updateComplete;

    const pin = item._pinButton;
    if (item.shadowRoot.activeElement !== pin) {
      pin.focus({ focusVisible: isKeyboardActive() });
    }
    this.__isSwitchingMode = false;
  }
}

defineCustomElement(NavRail);

export { NavRail };
