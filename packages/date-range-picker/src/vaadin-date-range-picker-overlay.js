/**
 * @license
 * Copyright (c) 2026 - 2026 Vaadin Ltd.
 * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
 */
import { html, LitElement } from 'lit';
import { defineCustomElement } from '@vaadin/component-base/src/define.js';
import { DirMixin } from '@vaadin/component-base/src/dir-mixin.js';
import { PolylitMixin } from '@vaadin/component-base/src/polylit-mixin.js';
import { datePickerOverlayStyles } from '@vaadin/date-picker/src/styles/vaadin-date-picker-overlay-base-styles.js';
import { DatePickerOverlayMixin } from '@vaadin/date-picker/src/vaadin-date-picker-overlay-mixin.js';
import { overlayStyles } from '@vaadin/overlay/src/styles/vaadin-overlay-base-styles.js';
import { LumoInjectionMixin } from '@vaadin/vaadin-themable-mixin/lumo-injection-mixin.js';

/**
 * An element used internally by `<vaadin-date-range-picker>`. Not intended to be used separately.
 *
 * @customElement vaadin-date-range-picker-overlay
 * @extends HTMLElement
 * @private
 */
class DateRangePickerOverlay extends DatePickerOverlayMixin(DirMixin(PolylitMixin(LumoInjectionMixin(LitElement)))) {
  static get is() {
    return 'vaadin-date-range-picker-overlay';
  }

  static get styles() {
    return [overlayStyles, datePickerOverlayStyles];
  }

  /**
   * Override getter from `OverlayFocusMixin` to turn off the focus handling
   * of the overlay. The date range picker moves and restores focus itself,
   * because the input to focus can change while the overlay is opened.
   *
   * @protected
   * @override
   */
  static get manageFocus() {
    return false;
  }

  /** @protected */
  render() {
    return html`
      <div id="backdrop" part="backdrop" ?hidden="${!this.withBackdrop}"></div>
      <div part="overlay" id="overlay">
        <div part="content" id="content">
          <slot></slot>
        </div>
      </div>
    `;
  }
}

defineCustomElement(DateRangePickerOverlay);
