/**
 * @license
 * Copyright (c) 2023 - 2026 Vaadin Ltd.
 * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
 */
import '@vaadin/popover/src/vaadin-popover.js';
import '@vaadin/tooltip/src/vaadin-tooltip.js';
import { html, LitElement, nothing } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { DisabledMixin } from '@vaadin/a11y-base/src/disabled-mixin.js';
import { defineCustomElement } from '@vaadin/component-base/src/define.js';
import { ElementMixin } from '@vaadin/component-base/src/element-mixin.js';
import { PolylitMixin } from '@vaadin/component-base/src/polylit-mixin.js';
import { matchPaths } from '@vaadin/component-base/src/url-utils.js';
import { LumoInjectionMixin } from '@vaadin/vaadin-themable-mixin/lumo-injection-mixin.js';
import { ThemableMixin } from '@vaadin/vaadin-themable-mixin/vaadin-themable-mixin.js';
import { location } from './location.js';
import { sideNavItemStyles } from './styles/vaadin-side-nav-item-base-styles.js';
import { SideNavChildrenMixin } from './vaadin-side-nav-children-mixin.js';
import { SideNavItemTooltipController } from './vaadin-side-nav-item-tooltip-controller.js';

const popoverTrigger = ['hover', 'click'];

// Rail mode: the side nav opens and closes the popover
const railTrigger = [];

/**
 * A navigation item to be used within `<vaadin-side-nav>`. Represents a navigation target.
 * Not intended to be used separately.
 *
 * ```html
 * <vaadin-side-nav-item>
 *   Item 1
 *   <vaadin-side-nav-item path="/path1" slot="children">
 *     Child item 1
 *   </vaadin-side-nav-item>
 *   <vaadin-side-nav-item path="/path2" slot="children">
 *     Child item 2
 *   </vaadin-side-nav-item>
 * </vaadin-side-nav-item>
 * ```
 *
 * ### Customization
 *
 * You can configure the item by using `slot` names.
 *
 * Slot name | Description
 * ----------|-------------
 * `prefix`  | A slot for content before the label (e.g. an icon).
 * `suffix`  | A slot for content after the label (e.g. an icon).
 *
 * #### Example
 *
 * ```html
 * <vaadin-side-nav-item>
 *   <vaadin-icon icon="vaadin:chart" slot="prefix"></vaadin-icon>
 *   Item
 *   <vaadin-badge slot="suffix">Suffix</vaadin-badge>
 * </vaadin-side-nav-item>
 * ```
 *
 * ### Styling
 *
 * The following shadow DOM parts are available for styling:
 *
 * Part name         | Description
 * ------------------|----------------
 * `content`         | The element that wraps link and toggle button
 * `children`        | The element that wraps child items
 * `link`            | The clickable anchor used for navigation
 * `toggle-button`   | The toggle button
 * `overlay`         | The outer panel of the popover with child items
 * `overlay-content` | The inner wrapper of the popover with child items
 * `popover-link`    | The link to the item's path, shown above the child items in the popover
 * `popover-label`   | The item's label, shown above the child items in the popover when there is no path
 *
 * The following state attributes are available for styling:
 *
 * Attribute           | Description
 * --------------------|-------------
 * `compact`           | Set when the element is compact.
 * `disabled`          | Set when the element is disabled.
 * `expanded`          | Set when the element is expanded.
 * `has-children`      | Set when the element has child items.
 * `has-current-child` | Set when a child item at any depth is current.
 * `has-prefix`        | Set when the element has content in the prefix slot.
 * `has-suffix`        | Set when the element has content in the suffix slot.
 * `has-tooltip`       | Set when the element has a slotted tooltip.
 * `icon-on-top`       | Set when the side nav has the `icon-on-top` theme variant.
 *
 * The following custom CSS properties are available for styling:
 *
 * Custom CSS property                       |
 * :-----------------------------------------|
 * | `--vaadin-side-nav-item-background`     |
 * | `--vaadin-side-nav-item-border-color`   |
 * | `--vaadin-side-nav-item-border-radius`  |
 * | `--vaadin-side-nav-item-border-width`   |
 * | `--vaadin-side-nav-item-font-size`      |
 * | `--vaadin-side-nav-item-font-weight`    |
 * | `--vaadin-side-nav-item-gap`            |
 * | `--vaadin-side-nav-item-line-height`    |
 * | `--vaadin-side-nav-item-padding`        |
 * | `--vaadin-side-nav-item-text-color`     |
 *
 * See [Styling Components](https://vaadin.com/docs/latest/styling/styling-components) documentation.
 *
 * @fires {CustomEvent} expanded-changed - Fired when the `expanded` property changes.
 *
 * @attr {string} theme - The theme variants to apply to the component.
 * @customElement vaadin-side-nav-item
 * @extends HTMLElement
 */
class SideNavItem extends SideNavChildrenMixin(
  DisabledMixin(ElementMixin(ThemableMixin(PolylitMixin(LumoInjectionMixin(LitElement))))),
) {
  static get is() {
    return 'vaadin-side-nav-item';
  }

  static get properties() {
    return {
      /**
       * The path to navigate to
       */
      path: {
        type: String,
      },

      /**
       * The list of alternative paths matching this item
       *
       * @type {!Array<string>}
       */
      pathAliases: {
        type: Array,
        value: () => [],
      },

      /**
       * Whether to show the child items or not
       */
      expanded: {
        type: Boolean,
        value: false,
        notify: true,
        reflectToAttribute: true,
      },

      /**
       * When true, the item only shows its prefix. The label and the suffix
       * are visually hidden but stay in the accessibility tree. The child
       * items are rendered in a popover next to the item. Hovering or clicking
       * the item opens the popover, and the link to `path` moves into it.
       * Items without child items show the hidden label as a tooltip
       * on hover and keyboard focus. Items with child items show no tooltip.
       */
      compact: {
        type: Boolean,
        value: false,
        reflectToAttribute: true,
      },

      /**
       * Whether to also match nested paths / routes. `false` by default.
       *
       * When enabled, an item with the path `/path` is considered current when
       * the browser URL is `/path`, `/path/child`, `/path/child/grandchild`,
       * etc.
       *
       * Note that this only affects matching of the URLs path, not the base
       * origin or query parameters.
       *
       * @attr {boolean} match-nested
       */
      matchNested: {
        type: Boolean,
        value: false,
      },

      /**
       * Whether the item's path matches the current browser URL.
       *
       * A match occurs when both share the same base origin (like https://example.com),
       * the same path (like /path/to/page), and the browser URL contains at least
       * all the query parameters with the same values from the item's path.
       *
       * See [`matchNested`](#/elements/vaadin-side-nav-item#property-matchNested) for how to change the path matching behavior.
       *
       * The state is updated when the item is added to the DOM or when the browser
       * navigates to a new page.
       */
      current: {
        type: Boolean,
        value: false,
        readOnly: true,
        reflectToAttribute: true,
      },

      /**
       * The target of the link. Works only when `path` is set.
       */
      target: {
        type: String,
      },

      /**
       * Whether to exclude the item from client-side routing. When enabled,
       * this causes the item to behave like a regular anchor, causing a full
       * page reload. This only works with supported routers, such as the one
       * provided in Vaadin apps, or when using the side nav `onNavigate` hook.
       *
       * @attr {boolean} router-ignore
       */
      routerIgnore: {
        type: Boolean,
        value: false,
      },

      /** @private */
      __tooltipText: {
        type: String,
      },

      /** @private */
      __hasPanel: {
        type: Boolean,
        value: false,
      },

      /**
       * Rail mode: set by a compact side nav on its root items.
       * @private
       */
      _rail: {
        type: Boolean,
        value: false,
      },

      /**
       * Rail mode: whether the panel is shown, as an overlay or docked.
       * @private
       */
      _panelShown: {
        type: Boolean,
        value: false,
      },

      /**
       * Rail mode: whether the shown panel is docked in the side nav.
       * @private
       */
      _panelDocked: {
        type: Boolean,
        value: false,
      },

      /**
       * Rail mode: the `pinned` state of the side nav.
       * @private
       */
      _pinned: {
        type: Boolean,
        value: false,
      },

      /**
       * Rail mode: whether the panel shows the pin button. Only the panel
       * of the current item can be pinned.
       * @private
       */
      _canPin: {
        type: Boolean,
        value: false,
      },

      /**
       * Compact mode: whether the label shows under the prefix icon,
       * set by the `icon-on-top` theme variant of the side nav.
       * @private
       */
      _iconOnTop: {
        type: Boolean,
        value: false,
      },

      /**
       * Rail mode: whether the overlay opens over the docked panel.
       * @private
       */
      _overDock: {
        type: Boolean,
        value: false,
      },

      /**
       * Rail mode: whether the overlay swaps with another one, without animation.
       * @private
       */
      _panelSwap: {
        type: Boolean,
        value: false,
      },

      /** @private */
      __labelText: {
        type: String,
      },
    };
  }

  static get styles() {
    return sideNavItemStyles;
  }

  static get lumoInjector() {
    return { ...super.lumoInjector, includeBaseStyles: true };
  }

  constructor() {
    super();

    this.__boundUpdateCurrent = this.__updateCurrent.bind(this);
    this.__panelObserver = new MutationObserver(() => this.__updateHasPanel());
  }

  /** @protected */
  get _button() {
    // The docked item is a link: its child items are in the docked panel
    return this.__isDockedLink ? this.shadowRoot.querySelector('#link') : this.shadowRoot.querySelector('button');
  }

  /** @private */
  get __isDockedLink() {
    return this.__isDocked && this.path != null;
  }

  /**
   * Whether the item has child items or content in the `panel` slot.
   * @protected
   */
  get _hasPanel() {
    return this._items.length > 0 || this.__hasPanel;
  }

  /** @protected */
  get _pinButton() {
    return this.shadowRoot.querySelector('[part~="pin"]');
  }

  /**
   * The popover, or the docked panel.
   * @protected
   */
  get _panelElement() {
    return this.shadowRoot.querySelector('vaadin-popover, [part~="panel"]');
  }

  /**
   * @protected
   * @override
   */
  firstUpdated() {
    super.firstUpdated();

    // By default, if the user hasn't provided a custom role,
    // the role attribute is set to "listitem".
    if (!this.hasAttribute('role')) {
      this.setAttribute('role', 'listitem');
    }
  }

  /**
   * @protected
   * @override
   */
  willUpdate(props) {
    super.willUpdate(props);

    // The popover goes away when docked: clear its popup attributes on the toggle button
    const popover = this.__isDocked && this.shadowRoot && this.shadowRoot.querySelector('vaadin-popover');
    if (popover) {
      popover.target = null;
    }
  }

  /**
   * @protected
   * @override
   */
  updated(props) {
    super.updated(props);

    if (props.has('path') || props.has('pathAliases') || props.has('matchNested')) {
      this.__updateCurrent();
    }

    if (props.has('_items')) {
      this.__updateHasCurrentChild();
    }

    this.toggleAttribute('overlay-open', !!this._rail && this._panelShown && !this._panelDocked);

    // Rail mode re-renders the popover when the panel stops being docked
    const popover = this.compact && this.shadowRoot.querySelector('vaadin-popover');
    if (popover && popover.target !== this._button) {
      popover.target = this._button;
    }

    if (popover && this._rail) {
      popover.opened = this._panelShown && !this._panelDocked;
    }

    if (props.has('_iconOnTop')) {
      this.toggleAttribute('icon-on-top', this._iconOnTop);
    }

    if (props.has('compact') || props.has('__labelText') || props.has('_iconOnTop')) {
      this.__updateLabelTooltip();
    }

    if (props.has('compact') || props.has('_items') || props.has('__hasPanel')) {
      this.__updateTooltipText();
    }

    if (props.has('disabled') || props.has('_items')) {
      this._items.forEach((item) => {
        item.disabled = this.disabled;
      });
    }
  }

  /** @protected */
  connectedCallback() {
    super.connectedCallback();
    this.__updateCurrent();

    window.addEventListener('popstate', this.__boundUpdateCurrent);
    window.addEventListener('vaadin-navigated', this.__boundUpdateCurrent);
    window.addEventListener('side-nav-location-changed', this.__boundUpdateCurrent);

    this.__panelObserver.observe(this, { childList: true });
    this.__updateHasPanel();
  }

  /** @protected */
  disconnectedCallback() {
    super.disconnectedCallback();
    window.removeEventListener('popstate', this.__boundUpdateCurrent);
    window.removeEventListener('vaadin-navigated', this.__boundUpdateCurrent);
    window.removeEventListener('side-nav-location-changed', this.__boundUpdateCurrent);
    this.__panelObserver.disconnect();
  }

  /** @protected */
  render() {
    // The whole item opens the popover, and the link moves into the popover
    const noLink = this.disabled || (this.__isPopoverParent && !this.__isDockedLink);
    return html`
      <div id="content" part="content" @click="${this._onContentClick}">
        <a
          id="link"
          ?disabled="${this.disabled}"
          tabindex="${noLink || this.path == null ? '-1' : '0'}"
          href="${ifDefined(noLink ? null : this.path)}"
          target="${ifDefined(this.target)}"
          ?router-ignore="${this.routerIgnore}"
          part="link"
          aria-current="${this.current ? 'page' : 'false'}"
        >
          <slot name="prefix" @slotchange="${this.__onSlotChange}"></slot>
          <slot @slotchange="${this.__onLabelSlotChange}"></slot>
          <div class="sr-only">${this.__tooltipText}</div>
          <slot name="suffix" @slotchange="${this.__onSlotChange}"></slot>
        </a>
        <button
          part="toggle-button"
          ?hidden="${this.__isDockedLink}"
          ?disabled="${this.disabled}"
          @click="${this._onButtonClick}"
          aria-controls="${this.compact ? nothing : 'children'}"
          aria-expanded="${this.compact ? nothing : this.expanded}"
          aria-labelledby="${this.__isDocked ? 'link' : 'link i18n'}"
        ></button>
      </div>
      ${
        this.__isDocked
          ? this.__renderDockedPanel()
          : this.compact
            ? html`
                <vaadin-popover
                  position="end-top"
                  aria-labelledby="link"
                  exportparts="overlay, content: overlay-content"
                  ?rail="${this._rail}"
                  ?over-dock="${this._overDock}"
                  ?swap="${this._panelSwap}"
                  .trigger="${this._rail ? railTrigger : popoverTrigger}"
                  .noCloseOnEsc="${this._rail}"
                  .noCloseOnOutsideClick="${this._rail}"
                  @focusin="${this.__onPopoverFocusIn}"
                >
                  ${this.__renderPopoverHeader()}
                  <ul id="children" part="children" role="list" @click="${this.__onPopoverContentClick}">
                    <slot name="children"></slot>
                  </ul>
                  ${this.__hasPanel ? html`<slot name="panel"></slot>` : nothing}
                </vaadin-popover>
              `
            : html`
                <ul
                  id="children"
                  part="children"
                  role="list"
                  ?hidden="${!this.expanded}"
                  aria-hidden="${this.expanded ? 'false' : 'true'}"
                >
                  <slot name="children"></slot>
                </ul>
                ${
                  this.__hasPanel
                    ? html`
                        <div part="panel-content" ?hidden="${!this.expanded}">
                          <slot name="panel"></slot>
                        </div>
                      `
                    : nothing
                }
              `
      }
      <div hidden id="i18n">${this.__effectiveI18n.toggle}</div>
      <slot name="tooltip"></slot>
    `;
  }

  /** @protected */
  ready() {
    super.ready();

    this._tooltipController = new SideNavItemTooltipController(this, this.$.content);
    // The popover shows the label, so a tooltip would overlap it
    this._tooltipController.setShouldShow(() => !this.__isPopoverParent);
    this._tooltipController.addEventListener('tooltip-changed', () => {
      this.__updateTooltipText();
    });
    this.addController(this._tooltipController);
  }

  /** @private */
  __onSlotChange(event) {
    const slot = event.target;
    this.toggleAttribute(`has-${slot.name}`, slot.assignedElements().length > 0);
    this.__updateLabelTooltip();
  }

  /** @private */
  _onButtonClick(event) {
    // Prevent the event from being handled
    // by the content click listener below
    event.stopPropagation();
    if (!this.compact) {
      this.__toggleExpanded();
      return;
    }
    // Rail mode: the side nav opens the panel
    if (this._rail) {
      /** @internal to not document it in CEM */
      this.dispatchEvent(
        new CustomEvent('side-nav-item-toggle', { bubbles: true, detail: { isMouse: event.detail > 0 } }),
      );
      return;
    }
    // The popover toggles itself on the button click. Keep the popover
    // opened on hover from closing on a pointer click. This listener
    // runs first, as the popover adds its listener after render.
    const popover = this.shadowRoot.querySelector('vaadin-popover');
    if (popover.opened && event.detail > 0) {
      event.stopImmediatePropagation();
    }
  }

  /** @private */
  get __isPopoverParent() {
    return this.compact && this._hasPanel;
  }

  /** @private */
  get __isDocked() {
    return this._panelDocked && this.__isPopoverParent;
  }

  /** @private */
  __renderPopoverHeader() {
    const label =
      this.path == null
        ? html`<div part="popover-label">${this.__labelText}</div>`
        : html`
            <a
              part="popover-link"
              href="${this.path}"
              target="${ifDefined(this.target)}"
              ?router-ignore="${this.routerIgnore}"
              aria-current="${this.current ? 'page' : 'false'}"
              @click="${this.__onPopoverContentClick}"
            >
              ${this.__labelText}
            </a>
          `;

    if (!this._rail) {
      return label;
    }

    return html`
      <div part="popover-header">
        ${label}
        <slot name="panel-action"></slot>
        ${
          this._canPin
            ? html`
                <button
                  part="pin"
                  aria-pressed="${this._pinned ? 'true' : 'false'}"
                  aria-label="${this._pinned ? 'Unpin panel' : 'Pin panel'}"
                  @click="${this.__onPinClick}"
                ></button>
              `
            : nothing
        }
      </div>
    `;
  }

  /** @private */
  __renderDockedPanel() {
    return html`
      <div id="panel" part="panel" role="group" aria-labelledby="link">
        ${this.__renderPopoverHeader()}
        <ul id="children" part="children" role="list">
          <slot name="children"></slot>
        </ul>
        ${this.__hasPanel ? html`<slot name="panel"></slot>` : nothing}
      </div>
    `;
  }

  /**
   * Returns true when the focused element is inside the shown panel.
   * @protected
   */
  _isFocusInPanel() {
    const active = this.shadowRoot.activeElement;
    const panel = this._panelElement;
    if (active && panel && panel.contains(active)) {
      return true;
    }
    // Slotted content, checked in the item's own scope
    const rootActive = this.getRootNode().activeElement;
    return [...this.children].some(
      (el) => ['children', 'panel', 'panel-action'].includes(el.slot) && el.contains(rootActive),
    );
  }

  /** @private */
  __updateHasPanel() {
    this.__hasPanel = !!this.querySelector(':scope > [slot="panel"]');
    this.toggleAttribute('has-panel', this.__hasPanel);
  }

  /**
   * Rail mode: the popover host is not a tab stop of its own.
   * @private
   */
  __onPopoverFocusIn(event) {
    const popover = event.currentTarget;
    if (!this._rail || event.composedPath()[0] !== popover) {
      return;
    }
    if (event.relatedTarget && popover.contains(event.relatedTarget)) {
      // Shift+Tab from the first element of the popover
      this._button.focus();
    } else {
      const link = popover.querySelector('[part="popover-link"]');
      (link || this.querySelector(':scope > [slot="panel-action"]') || this._pinButton).focus();
    }
  }

  /** @private */
  __onPinClick() {
    /** @internal to not document it in CEM */
    this.dispatchEvent(new CustomEvent('side-nav-item-pin', { bubbles: true }));
  }

  /** @private */
  __updateLabelTooltip() {
    const isLabelHidden = this.compact && !this._iconOnTop && this.hasAttribute('has-prefix');
    this._tooltipController.setLabel(isLabelHidden ? this.__labelText : null);
  }

  /** @private */
  __updateTooltipText() {
    this.__tooltipText = this.__isPopoverParent ? '' : this._tooltipController.description;
  }

  /** @private */
  __onLabelSlotChange(event) {
    this.__labelText = event.target
      .assignedNodes({ flatten: true })
      .map((node) => node.textContent)
      .join('')
      .trim();
  }

  /** @private */
  __onPopoverContentClick(event) {
    // Rail mode: the side nav closes the panel
    if (this._rail) {
      return;
    }
    const link = event.composedPath().find((el) => el instanceof HTMLAnchorElement);
    if (link && link.hasAttribute('href')) {
      this.shadowRoot.querySelector('vaadin-popover').opened = false;
    }
  }

  /** @private */
  _onContentClick(e) {
    // Toggle the popover, which also holds the link
    if (this.__isPopoverParent && !this.disabled) {
      this._button.click();
    }
    // Navigate if path is defined and not clicking on the link directly
    else if (this.path != null && !e.composedPath().find((el) => el === this.$.link)) {
      this.$.link.click();
    }
    // Toggle item expanded state unless path is defined
    else if (this.path == null && this.hasAttribute('has-children') && !this.disabled) {
      this.__toggleExpanded();
    }
  }

  /** @private */
  __toggleExpanded() {
    this.expanded = !this.expanded;
  }

  /** @private */
  __updateCurrent() {
    const wasCurrent = this.current;
    this._setCurrent(this.__isCurrent());
    if (this.current !== wasCurrent) {
      this.__getParentItem()?.__updateHasCurrentChild();
    }
    if (this.current) {
      this.__expandParentItems();
      this.expanded = this._items.length > 0;
    }
  }

  /** @private */
  __expandParentItems() {
    const sideNav = this.closest('vaadin-side-nav');
    if (sideNav?.noAutoExpand) {
      return;
    }

    const parentItem = this.__getParentItem();
    if (parentItem) {
      parentItem.__expandParentItems();
      parentItem.expanded = true;
    }
  }

  /** @private */
  __updateHasCurrentChild() {
    const hasCurrentChild = this._items.some((item) => item.current || item.hasAttribute('has-current-child'));
    if (hasCurrentChild !== this.hasAttribute('has-current-child')) {
      this.toggleAttribute('has-current-child', hasCurrentChild);
      this.__getParentItem()?.__updateHasCurrentChild();
    }
  }

  /** @private */
  __getParentItem() {
    return this.parentElement instanceof SideNavItem ? this.parentElement : null;
  }

  /** @private */
  __isCurrent() {
    if (this.path == null) {
      return false;
    }

    const browserPath = `${location.pathname}${location.search}`;
    const matchOptions = { matchNested: this.matchNested };
    return (
      matchPaths(browserPath, this.path, matchOptions) ||
      this.pathAliases.some((alias) => matchPaths(browserPath, alias, matchOptions))
    );
  }
}

defineCustomElement(SideNavItem);

export { SideNavItem };
