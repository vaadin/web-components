/**
 * @license
 * Copyright (c) 2026 - 2026 Vaadin Ltd.
 * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
 */
import '@vaadin/button/src/vaadin-button.js';
import '@vaadin/date-picker/src/vaadin-date-picker-month-scroller.js';
import '@vaadin/date-picker/src/vaadin-date-picker-year-scroller.js';
import '@vaadin/date-picker/src/vaadin-date-picker-year.js';
import '@vaadin/date-picker/src/vaadin-month-calendar.js';
import { html, LitElement } from 'lit';
import { defineCustomElement } from '@vaadin/component-base/src/define.js';
import { DirMixin } from '@vaadin/component-base/src/dir-mixin.js';
import { PolylitMixin } from '@vaadin/component-base/src/polylit-mixin.js';
import { overlayContentStyles } from '@vaadin/date-picker/src/styles/vaadin-date-picker-overlay-content-base-styles.js';
import { DatePickerOverlayContentMixin } from '@vaadin/date-picker/src/vaadin-date-picker-overlay-content-mixin.js';
import { LumoInjectionMixin } from '@vaadin/vaadin-themable-mixin/lumo-injection-mixin.js';

/**
 * An element used internally by `<vaadin-date-range-picker>`. Not intended to be used separately.
 *
 * @customElement vaadin-date-range-picker-overlay-content
 * @extends HTMLElement
 * @private
 */
class DateRangePickerOverlayContent extends DatePickerOverlayContentMixin(
  DirMixin(PolylitMixin(LumoInjectionMixin(LitElement))),
) {
  static get is() {
    return 'vaadin-date-range-picker-overlay-content';
  }

  static get styles() {
    return overlayContentStyles;
  }

  static get properties() {
    return {
      /**
       * The first date of the displayed range.
       */
      rangeStart: {
        type: Object,
        value: null,
        sync: true,
      },

      /**
       * The last date of the displayed range.
       */
      rangeEnd: {
        type: Object,
        value: null,
        sync: true,
      },

      /**
       * The end of the range being edited: `start` or `end`.
       */
      activeRangeEnd: {
        type: String,
        sync: true,
      },
    };
  }

  /** @protected */
  render() {
    return html`
      <slot name="months"></slot>
      <slot name="years"></slot>

      <div role="toolbar" part="toolbar">
        <slot name="today-button"></slot>
        <div
          part="years-toggle-button"
          ?hidden="${this._desktopMode}"
          aria-hidden="true"
          @click="${this._toggleYearScroller}"
        >
          ${this._yearAfterXMonths(this._visibleMonthIndex)}
        </div>
        <slot name="cancel-button"></slot>
      </div>
    `;
  }

  /** @protected */
  firstUpdated(props) {
    super.firstUpdated(props);

    this.setAttribute('role', 'dialog');

    this._initControllers();
  }

  /** @protected */
  updated(props) {
    super.updated(props);

    if (props.has('calendars') || props.has('rangeStart') || props.has('rangeEnd') || props.has('activeRangeEnd')) {
      this.calendars.forEach((calendar) => {
        calendar.rangeStart = this.rangeStart;
        calendar.rangeEnd = this.rangeEnd;
        calendar.activeRangeEnd = this.activeRangeEnd;
      });
    }
  }
}

defineCustomElement(DateRangePickerOverlayContent);
