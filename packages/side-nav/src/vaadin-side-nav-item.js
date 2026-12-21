/**
 * @license
 * Copyright (c) 2023 - 2026 Vaadin Ltd.
 * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
 */
import '@vaadin/popover/src/vaadin-popover.js';
import { html, LitElement, nothing } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { DisabledMixin } from '@vaadin/a11y-base/src/disabled-mixin.js';
import { screenReaderOnly } from '@vaadin/a11y-base/src/styles/sr-only-styles.js';
import { defineCustomElement } from '@vaadin/component-base/src/define.js';
import { slotContent } from '@vaadin/component-base/src/directives/slot-content.js';
import { ElementMixin } from '@vaadin/component-base/src/element-mixin.js';
import { PolylitMixin } from '@vaadin/component-base/src/polylit-mixin.js';
import { matchPaths } from '@vaadin/component-base/src/url-utils.js';
import { LumoInjectionMixin } from '@vaadin/vaadin-themable-mixin/lumo-injection-mixin.js';
import { ThemableMixin } from '@vaadin/vaadin-themable-mixin/vaadin-themable-mixin.js';
import { location } from './location.js';
import { sideNavItemStyles } from './styles/vaadin-side-nav-item-base-styles.js';
import { sideNavItemContentStyles } from './styles/vaadin-side-nav-item-content-base-styles.js';
import { sharedChildrenStyles, sharedStyles } from './styles/vaadin-side-nav-shared-base-styles.js';
import { SideNavChildrenMixin } from './vaadin-side-nav-children-mixin.js';
import { SideNavItemTooltipMixin } from './vaadin-side-nav-item-tooltip-mixin.js';

const POPOVER_HOVER_TRIGGER = ['hover', 'click'];
const POPOVER_CLICK_TRIGGER = ['click'];

const openedPopoverItems = new Set();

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
 * `label`           | The element that wraps the item's text content
 * `toggle-button`   | The toggle button
 * `overlay`         | The popover panel with child items in icon modes
 * `overlay-content` | The popover content wrapper with child items in icon modes
 * `popover-label`   | The item's label, shown above the child items in the popover, links to `path` when set
 *
 * The following state attributes are available for styling:
 *
 * Attribute           | Description
 * --------------------|-------------
 * `disabled`          | Set when the element is disabled.
 * `expanded`          | Set when the element is expanded.
 * `has-children`      | Set when the element has child items.
 * `has-current-child` | Set in icon modes when a child item at any depth is current.
 * `has-prefix`        | Set when the element has content in the prefix slot.
 * `has-suffix`        | Set when the element has content in the suffix slot.
 * `has-tooltip`       | Set when the element has a slotted tooltip.
 * `mode`              | Reflects the `mode` property when it is set.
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
 * @slot - The label text of the item.
 * @slot prefix - A slot for content before the label (e.g. an icon).
 * @slot suffix - A slot for content after the label (e.g. an icon).
 * @slot children - The child `<vaadin-side-nav-item>` elements.
 * @slot tooltip - A `<vaadin-tooltip>` element.
 * @fires {CustomEvent} expanded-changed - Fired when the `expanded` property changes.
 *
 * @attr {string} theme - The theme variants to apply to the component.
 * @customElement vaadin-side-nav-item
 * @extends HTMLElement
 */
class SideNavItem extends SideNavChildrenMixin(
  SideNavItemTooltipMixin(DisabledMixin(ElementMixin(ThemableMixin(PolylitMixin(LumoInjectionMixin(LitElement)))))),
) {
  static get is() {
    return 'vaadin-side-nav-item';
  }

  static get styles() {
    return [sharedStyles, sharedChildrenStyles, sideNavItemContentStyles, sideNavItemStyles, screenReaderOnly];
  }

  static get lumoInjector() {
    return { ...super.lumoInjector, includeBaseStyles: true };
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
       * The display mode of the item. When not set, the item shows the prefix,
       * the label and the suffix. Supported values:
       * - `icon-only`: the item only shows the prefix. The label and the suffix
       *   are visually hidden but stay in the accessibility tree. The label shows
       *   as a tooltip on hover and keyboard focus. An enabled item with child
       *   items only shows the tooltip on keyboard focus.
       * - `icon-on-top`: the item shows the label under the prefix, in a smaller
       *   font. The suffix is visually hidden but stays in the accessibility tree.
       *
       * In both icon modes, an item without a prefix shows a placeholder icon
       * instead. The child items show in a popover that opens on hover and
       * on click. The popover shows the link to `path` above the child items.
       */
      mode: {
        type: String,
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
      __hasCurrentChild: {
        type: Boolean,
        value: false,
      },

      /** @private */
      __isPopoverParent: {
        type: Boolean,
        value: false,
      },

      /** @private */
      __popoverOpened: {
        type: Boolean,
        value: false,
      },

      /**
       * Set to click only once the toggle button is clicked,
       * so that the popover does not close on mouse leave.
       * @private
       */
      __popoverTrigger: {
        type: Array,
        value: () => POPOVER_HOVER_TRIGGER,
      },
    };
  }

  constructor() {
    super();

    this.__boundUpdateCurrent = this.__updateCurrent.bind(this);
  }

  /** @protected */
  get _button() {
    return this.shadowRoot.querySelector('button');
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

    // The first update is handled in `connectedCallback`, when child items are known
    if (this.hasUpdated && (props.has('path') || props.has('pathAliases') || props.has('matchNested'))) {
      this.__updateCurrent();
    }

    if (props.has('_items')) {
      this.__updateHasCurrentChild();
    }

    this.__isPopoverParent = Boolean(this.mode?.startsWith('icon') && this._items.length > 0);
  }

  /**
   * @protected
   * @override
   */
  updated(props) {
    super.updated(props);

    if (props.has('__isPopoverParent') || props.has('__hasCurrentChild')) {
      this.toggleAttribute('has-current-child', this.__isPopoverParent && this.__hasCurrentChild);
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
  }

  /** @protected */
  disconnectedCallback() {
    super.disconnectedCallback();
    window.removeEventListener('popstate', this.__boundUpdateCurrent);
    window.removeEventListener('vaadin-navigated', this.__boundUpdateCurrent);
    window.removeEventListener('side-nav-location-changed', this.__boundUpdateCurrent);
  }

  /** @protected */
  render() {
    const isPopoverParent = this.__isPopoverParent;
    // The whole item opens the popover, so the link does not navigate
    const noLink = this.disabled || isPopoverParent;
    const popoverTrigger = this.disabled ? null : this.__popoverTrigger;
    return html`
      ${
        isPopoverParent
          ? html`
              <vaadin-popover
                for="toggle"
                position="end-top"
                aria-labelledby="link"
                exportparts="overlay, content: overlay-content"
                .trigger="${popoverTrigger}"
                .opened="${this.__popoverOpened}"
                @opened-changed="${this.__onPopoverOpenedChanged}"
                @click="${this.__onPopoverContentClick}"
              >
                ${this.__renderPopoverHeader()}
                <ul id="children" part="children" role="list">
                  <slot name="children"></slot>
                </ul>
              </vaadin-popover>
            `
          : nothing
      }
      <div id="content" part="content" @click="${this._onContentClick}">
        <a
          id="link"
          ?disabled="${this.disabled}"
          tabindex="${noLink || this.path == null ? '-1' : '0'}"
          href="${ifDefined(noLink ? null : this.path)}"
          target="${ifDefined(this.target)}"
          ?router-ignore="${this.routerIgnore}"
          part="link"
          aria-current="${this.current && !isPopoverParent ? 'page' : 'false'}"
        >
          <slot name="prefix" @slotchange="${this.__onSlotChange}"></slot>
          <span part="label">
            <slot @slotchange="${this.__updateLabelText}"></slot>
          </span>
          <div class="sr-only">${this.__tooltipText}</div>
          <slot name="suffix" @slotchange="${this.__onSlotChange}"></slot>
        </a>
        <button
          id="toggle"
          part="toggle-button"
          ?disabled="${this.disabled}"
          @click="${this._onButtonClick}"
          aria-controls="${isPopoverParent ? nothing : 'children'}"
          aria-expanded="${isPopoverParent ? nothing : this.expanded}"
          aria-labelledby="${isPopoverParent ? 'link' : 'link i18n'}"
          aria-current="${isPopoverParent && (this.current || this.__hasCurrentChild) ? 'true' : nothing}"
        ></button>
      </div>
      ${
        isPopoverParent
          ? nothing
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
            `
      }
      <div hidden id="i18n">${this.__effectiveI18n.toggle}</div>
      <slot name="tooltip" ${slotContent(this.__renderLabelTooltip(), { replaceable: true })}></slot>
    `;
  }

  /** @protected */
  ready() {
    super.ready();

    this.addEventListener('focusout', (event) => this.__onFocusOut(event));
  }

  /** @private */
  __renderPopoverHeader() {
    const text = this.__labelText || this.__tooltipText;
    if (!text) {
      return nothing;
    }

    return html`
      <a
        part="popover-label"
        href="${ifDefined(this.path ?? undefined)}"
        target="${ifDefined(this.target)}"
        ?router-ignore="${this.routerIgnore}"
        aria-current="${this.current ? 'page' : 'false'}"
      >
        ${text}
      </a>
    `;
  }

  /**
   * @return {boolean}
   * @protected
   * @override
   */
  _shouldShowTooltip() {
    if (this.__popoverOpened) {
      return false;
    }
    // The popover opened on hover shows the label, so only show the tooltip on keyboard focus
    const hasHoverPopover = this.__isPopoverParent && !this.disabled;
    return !hasHoverPopover || this.$.toggle.matches(':focus-visible');
  }

  /** @private */
  _onButtonClick(event) {
    // Prevent the event from being handled
    // by the content click listener below
    event.stopPropagation();
    if (!this.__isPopoverParent) {
      this.__toggleExpanded();
      return;
    }
    // The popover toggles itself on the button click.
    // Prevent the click from closing it when opened on hover.
    if (this.__popoverOpened && this.__popoverTrigger === POPOVER_HOVER_TRIGGER) {
      event.stopImmediatePropagation();
    }
    this.__popoverTrigger = POPOVER_CLICK_TRIGGER;
  }

  /** @private */
  __onPopoverOpenedChanged(event) {
    this.__popoverOpened = event.detail.value;
    // Text updates in place do not fire slotchange
    if (this.__popoverOpened) {
      this.__updateLabelText();
      // Only keep one popover opened at a time
      openedPopoverItems.forEach((item) => {
        item.__popoverOpened = false;
      });
      openedPopoverItems.add(this);
    } else {
      this.__popoverTrigger = POPOVER_HOVER_TRIGGER;
      openedPopoverItems.delete(this);
    }
  }

  /** @private */
  __onFocusOut(event) {
    const target = event.relatedTarget;
    if (target && !this.contains(target)) {
      this.__popoverOpened = false;
    }
  }

  /** @private */
  __onPopoverContentClick(event) {
    const link = event.composedPath().find((el) => el instanceof HTMLAnchorElement);
    if (link && link.hasAttribute('href')) {
      this.__popoverOpened = false;
    }
  }

  /** @private */
  _onContentClick(e) {
    // Navigate if path is defined and not clicking on the link directly
    if (this.path != null && !e.composedPath().find((el) => el === this.$.link)) {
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
    const hasCurrentChild = this._items.some((item) => item.current || item.__hasCurrentChild);
    if (hasCurrentChild !== this.__hasCurrentChild) {
      this.__hasCurrentChild = hasCurrentChild;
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
