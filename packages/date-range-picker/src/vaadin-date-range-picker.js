/**
 * @license
 * Copyright (c) 2026 - 2026 Vaadin Ltd.
 * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
 */
import { html, LitElement } from 'lit';
import { defineCustomElement } from '@vaadin/component-base/src/define.js';
import { ElementMixin } from '@vaadin/component-base/src/element-mixin.js';
import { PolylitMixin } from '@vaadin/component-base/src/polylit-mixin.js';
import { LumoInjectionMixin } from '@vaadin/vaadin-themable-mixin/lumo-injection-mixin.js';
import { dateRangePickerStyles } from './styles/vaadin-date-range-picker-base-styles.js';

/**
 * `<vaadin-date-range-picker>` is an input field that allows to enter a date range
 * by typing or by picking the dates from a calendar.
 *
 * ```html
 * <vaadin-date-range-picker></vaadin-date-range-picker>
 * ```
 *
 * The component is experimental and its API may change. To use it, enable
 * the following feature flag:
 *
 * ```js
 * window.Vaadin.featureFlags.dateRangePickerComponent = true;
 * ```
 *
 * @customElement vaadin-date-range-picker
 * @extends HTMLElement
 */
class DateRangePicker extends ElementMixin(PolylitMixin(LumoInjectionMixin(LitElement))) {
  static get is() {
    return 'vaadin-date-range-picker';
  }

  static get experimental() {
    return true;
  }

  static get styles() {
    return dateRangePickerStyles;
  }

  /** @protected */
  render() {
    return html``;
  }
}

defineCustomElement(DateRangePicker);

export { DateRangePicker };
