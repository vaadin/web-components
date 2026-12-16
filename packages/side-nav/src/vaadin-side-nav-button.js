/**
 * @license
 * Copyright (c) 2026 - 2026 Vaadin Ltd.
 * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
 */
import { html, LitElement } from 'lit';
import { DisabledMixin } from '@vaadin/a11y-base/src/disabled-mixin.js';
import { screenReaderOnly } from '@vaadin/a11y-base/src/styles/sr-only-styles.js';
import { defineCustomElement } from '@vaadin/component-base/src/define.js';
import { slotContent } from '@vaadin/component-base/src/directives/slot-content.js';
import { ElementMixin } from '@vaadin/component-base/src/element-mixin.js';
import { PolylitMixin } from '@vaadin/component-base/src/polylit-mixin.js';
import { LumoInjectionMixin } from '@vaadin/vaadin-themable-mixin/lumo-injection-mixin.js';
import { ThemableMixin } from '@vaadin/vaadin-themable-mixin/vaadin-themable-mixin.js';
import { sideNavItemContentStyles } from './styles/vaadin-side-nav-item-content-base-styles.js';
import { sharedStyles } from './styles/vaadin-side-nav-shared-base-styles.js';
import { SideNavItemTooltipMixin } from './vaadin-side-nav-item-tooltip-mixin.js';

/**
 * A button item to be used within `<vaadin-side-nav>`. Runs an action on click
 * instead of navigating, for example opens a popover or a dialog.
 * The button has no child items. Not intended to be used separately.
 *
 * ```html
 * <vaadin-side-nav>
 *   <vaadin-side-nav-item path="/inbox">Inbox</vaadin-side-nav-item>
 *   <vaadin-side-nav-button>
 *     <vaadin-icon icon="vaadin:bell" slot="prefix"></vaadin-icon>
 *     Notifications
 *   </vaadin-side-nav-button>
 * </vaadin-side-nav>
 * ```
 *
 * ### Styling
 *
 * The following shadow DOM parts are available for styling:
 *
 * Part name | Description
 * ----------|----------------
 * `content` | The element that wraps the button
 * `button`  | The native button element
 * `label`   | The element that wraps the button's text content
 *
 * The following state attributes are available for styling:
 *
 * Attribute     | Description
 * --------------|-------------
 * `disabled`    | Set when the element is disabled.
 * `has-prefix`  | Set when the element has content in the prefix slot.
 * `has-suffix`  | Set when the element has content in the suffix slot.
 * `has-tooltip` | Set when the element has a slotted tooltip.
 * `mode`        | Reflects the `mode` property when it is set.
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
 * @slot - The label text of the button.
 * @slot prefix - A slot for content before the label (e.g. an icon).
 * @slot suffix - A slot for content after the label (e.g. a badge).
 * @slot tooltip - A `<vaadin-tooltip>` element.
 *
 * @attr {string} theme - The theme variants to apply to the component.
 * @customElement vaadin-side-nav-button
 * @extends HTMLElement
 */
class SideNavButton extends SideNavItemTooltipMixin(
  DisabledMixin(ElementMixin(ThemableMixin(PolylitMixin(LumoInjectionMixin(LitElement))))),
) {
  static get is() {
    return 'vaadin-side-nav-button';
  }

  static get properties() {
    return {
      /**
       * The display mode of the button. When not set, the button shows the
       * prefix, the label and the suffix. Supported values:
       * - `icon-only`: the button only shows the prefix. The label and the
       *   suffix are visually hidden but stay in the accessibility tree.
       *   The label shows as a tooltip on hover and keyboard focus.
       * - `icon-on-top`: the button shows the label under the prefix, in a
       *   smaller font. The suffix is visually hidden but stays in the
       *   accessibility tree.
       *
       * In both icon modes, a `<vaadin-badge>` in the suffix slot stays visible
       * and moves next to the prefix. Both modes only apply to buttons with a prefix.
       */
      mode: {
        type: String,
        reflectToAttribute: true,
      },

      /**
       * A target element to which ARIA attributes are set.
       * @protected
       */
      ariaTarget: {
        type: Object,
      },
    };
  }

  /** @protected */
  static get shadowRootOptions() {
    return { ...LitElement.shadowRootOptions, delegatesFocus: true };
  }

  static get styles() {
    return [sharedStyles, screenReaderOnly, sideNavItemContentStyles];
  }

  static get lumoInjector() {
    return { ...super.lumoInjector, includeBaseStyles: true };
  }

  /**
   * The native button, used by `vaadin-popover` to restore focus.
   * @protected
   */
  get focusElement() {
    return this.$?.button;
  }

  /** @protected */
  ready() {
    super.ready();

    this.ariaTarget = this.$.button;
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
   * @return {boolean}
   * @protected
   * @override
   */
  _shouldShowTooltip() {
    return this.$.button.getAttribute('aria-expanded') !== 'true';
  }

  /** @protected */
  render() {
    return html`
      <div id="content" part="content" @click="${this.__onContentClick}">
        <button id="button" part="button" type="button" tabindex="0" ?disabled="${this.disabled}">
          <slot name="prefix" @slotchange="${this.__onSlotChange}"></slot>
          <span part="label">
            <slot @slotchange="${this.__updateLabelText}"></slot>
          </span>
          <div class="sr-only">${this.__tooltipText}</div>
          <slot name="suffix" @slotchange="${this.__onSlotChange}"></slot>
        </button>
      </div>
      <slot name="tooltip" ${slotContent(this.__renderLabelTooltip())}></slot>
    `;
  }

  /** @private */
  __onContentClick(event) {
    // Forward clicks on the content padding to the button,
    // so that the host gets a single click event
    if (!event.composedPath().includes(this.$.button)) {
      event.stopPropagation();
      this.$.button.click();
    }
  }
}

defineCustomElement(SideNavButton);

export { SideNavButton };
