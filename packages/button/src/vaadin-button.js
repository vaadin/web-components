/**
 * @license
 * Copyright (c) 2017 - 2026 Vaadin Ltd.
 * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
 */
import { html, LitElement, nothing } from 'lit';
import { defineCustomElement } from '@vaadin/component-base/src/define.js';
import { ElementMixin } from '@vaadin/component-base/src/element-mixin.js';
import { PolylitMixin } from '@vaadin/component-base/src/polylit-mixin.js';
import { loaderStyles } from '@vaadin/component-base/src/styles/loader-styles.js';
import { TooltipController } from '@vaadin/component-base/src/tooltip-controller.js';
import { LumoInjectionMixin } from '@vaadin/vaadin-themable-mixin/lumo-injection-mixin.js';
import { ThemableMixin } from '@vaadin/vaadin-themable-mixin/vaadin-themable-mixin.js';
import { buttonStyles } from './styles/vaadin-button-base-styles.js';
import { ButtonMixin } from './vaadin-button-mixin.js';

/**
 * `<vaadin-button>` is an accessible and customizable button that allows users to perform actions.
 *
 * ```html
 * <vaadin-button>Press me</vaadin-button>
 * ```
 *
 * ### Styling
 *
 * The following state attributes are available for styling:
 *
 * Attribute          | Description
 * -------------------|-------------
 * `active`           | Set when the button is pressed down, either with mouse, touch or the keyboard
 * `disabled`         | Set when the button is disabled
 * `focus-ring`       | Set when the button is focused using the keyboard
 * `focused`          | Set when the button is focused
 * `has-tooltip`      | Set when the button has a slotted tooltip
 * `loading`          | Set when the button is in the loading state
 * `has-loading-text` | Set when the button is in the loading state and shows a loading text
 *
 * The following custom CSS properties are available for styling:
 *
 * Custom CSS property                |
 * :----------------------------------|
 * | `--vaadin-button-background`     |
 * | `--vaadin-button-border-color`   |
 * | `--vaadin-button-border-radius`  |
 * | `--vaadin-button-border-width`   |
 * | `--vaadin-button-font-family`    |
 * | `--vaadin-button-font-size`      |
 * | `--vaadin-button-font-weight`    |
 * | `--vaadin-button-gap`            |
 * | `--vaadin-button-height`         |
 * | `--vaadin-button-label-wrap`     |
 * | `--vaadin-button-line-height`    |
 * | `--vaadin-button-margin`         |
 * | `--vaadin-button-padding`        |
 * | `--vaadin-button-text-color`     |
 *
 * See [Styling Components](https://vaadin.com/docs/latest/styling/styling-components) documentation.
 *
 * @slot - The label text or content of the button.
 * @slot prefix - The content before the label, such as an icon.
 * @slot suffix - The content after the label, such as an icon.
 * @slot tooltip - A `<vaadin-tooltip>` element.
 *
 * @csspart label - The element that wraps the button's text content.
 * @csspart prefix - The element that wraps the slotted content before the label.
 * @csspart suffix - The element that wraps the slotted content after the label.
 * @csspart loader - The spinner shown in the loading state.
 * @csspart loading-text - The loading text shown in the loading state.
 *
 * @attr {string} theme - The theme variants to apply to the component.
 * @customElement vaadin-button
 * @extends HTMLElement
 */
class Button extends ButtonMixin(ElementMixin(ThemableMixin(PolylitMixin(LumoInjectionMixin(LitElement))))) {
  static get is() {
    return 'vaadin-button';
  }

  static get styles() {
    return [loaderStyles, buttonStyles];
  }

  static get properties() {
    return {
      /**
       * When disabled, the button is rendered as "dimmed".
       *
       * By default, disabled buttons are not focusable and don't react to hover.
       * As a result, they are hidden from assistive technologies, and it's not
       * possible to show a tooltip to explain why they are disabled. This can
       * be addressed by enabling the feature flag `accessibleDisabledButtons`,
       * which makes disabled buttons focusable and hoverable, while still
       * preventing them from being activated:
       *
       * ```js
       * // Set before any button is attached to the DOM.
       * window.Vaadin.featureFlags.accessibleDisabledButtons = true
       * ```
       */
      disabled: {
        type: Boolean,
        value: false,
        observer: '_disabledChanged',
        reflectToAttribute: true,
        sync: true,
      },

      /**
       * When set, the button is in the loading state. In the loading state,
       * the button shows a spinner instead of its content, while keeping its
       * size. When the value is a non-empty string, the button shows the
       * spinner and the string as loading text in place of its content. Then
       * the button resizes to fit the loading text. The loading text also
       * becomes the accessible name, unless the button has an `aria-label`.
       *
       * Set `loadingSpinnerHidden` to not show the spinner.
       *
       * The loading state does not prevent the button from being clicked.
       * Set `disabled` as well to prevent repeated clicks while loading.
       *
       * ```html
       * <!-- Spinner only -->
       * <vaadin-button loading-indicator disabled>Save</vaadin-button>
       *
       * <!-- Spinner and loading text -->
       * <vaadin-button loading-indicator="Saving…" disabled>Save</vaadin-button>
       * ```
       *
       * Set the property to `null`, or remove the attribute, to leave the
       * loading state.
       *
       * @attr {string} loading-indicator
       */
      loadingIndicator: {
        type: String,
        sync: true,
      },

      /**
       * When true, the spinner is not shown in the loading state.
       * Use it together with a loading text in `loadingIndicator`
       * to show only the loading text. Without a loading text, the
       * button then appears empty in the loading state.
       *
       * @attr {boolean} loading-spinner-hidden
       */
      loadingSpinnerHidden: {
        type: Boolean,
        value: false,
        sync: true,
      },
    };
  }

  /** @protected */
  render() {
    return html`
      <div class="vaadin-button-container" role="presentation">
        <span part="prefix" aria-hidden="true">
          <slot name="prefix"></slot>
        </span>
        <span part="label">
          <slot></slot>
        </span>
        <span part="suffix" aria-hidden="true">
          <slot name="suffix"></slot>
        </span>
        ${
          this.#isLoading && !this.loadingSpinnerHidden ? html`<span part="loader" aria-hidden="true"></span>` : nothing
        }
        ${this.#hasLoadingText ? html`<span part="loading-text">${this.loadingIndicator}</span>` : nothing}

        <slot name="tooltip"></slot>
      </div>
    `;
  }

  /** @protected */
  ready() {
    super.ready();

    this._tooltipController = new TooltipController(this);
    this.addController(this._tooltipController);
  }

  /** @protected */
  updated(props) {
    super.updated(props);

    if (props.has('loadingIndicator')) {
      this.toggleAttribute('loading', this.#isLoading);
      this.toggleAttribute('has-loading-text', this.#hasLoadingText);
    }
  }

  /** @override */
  __shouldAllowFocusWhenDisabled() {
    return window.Vaadin.featureFlags.accessibleDisabledButtons;
  }

  /** @private */
  get #isLoading() {
    return this.loadingIndicator != null;
  }

  /** @private */
  get #hasLoadingText() {
    return this.#isLoading && this.loadingIndicator !== '';
  }
}

defineCustomElement(Button);

export { Button };
