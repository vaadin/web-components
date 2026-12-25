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
import { dateEquals } from '@vaadin/date-picker/src/vaadin-date-picker-helper.js';
import { DatePickerOverlayContentMixin } from '@vaadin/date-picker/src/vaadin-date-picker-overlay-content-mixin.js';
import { LumoInjectionMixin } from '@vaadin/vaadin-themable-mixin/lumo-injection-mixin.js';
import { pickRangeDate } from './vaadin-date-range-picker-helper.js';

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

      /** @private */
      __hoveredDate: {
        type: Object,
        value: null,
        attribute: false,
        sync: true,
      },

      /** @private */
      __calendarFocused: {
        type: Boolean,
        value: false,
        attribute: false,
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

    this._monthScroller.addEventListener('mousemove', (event) => {
      const date = event.composedPath()[0].closest?.('[part~="date"]')?.date ?? null;
      if (!dateEquals(date, this.__hoveredDate)) {
        this.__hoveredDate = date;
      }
    });

    this._monthScroller.addEventListener('mouseleave', () => {
      this.__hoveredDate = null;
    });

    this._monthScroller.addEventListener('focusin', () => {
      this.__calendarFocused = true;
    });

    this._monthScroller.addEventListener('focusout', () => {
      this.__calendarFocused = false;
    });
  }

  /** @protected */
  updated(props) {
    super.updated(props);

    if (
      props.has('calendars') ||
      props.has('rangeStart') ||
      props.has('rangeEnd') ||
      props.has('activeRangeEnd') ||
      props.has('focusedDate') ||
      props.has('__hoveredDate') ||
      props.has('__calendarFocused')
    ) {
      const { rangeStart, rangeEnd, activeRangeEnd } = this.#getPreviewedRange() ?? this;
      this.calendars.forEach((calendar) => {
        calendar.rangeStart = rangeStart;
        calendar.rangeEnd = rangeEnd;
        calendar.activeRangeEnd = activeRangeEnd;
      });
    }
  }

  /**
   * Override method from `DatePickerOverlayContentMixin` to notify the date range picker.
   *
   * @protected
   * @override
   */
  _onDatePick(date, source) {
    if (!date) {
      return false;
    }

    /** @internal to not document it in CEM */
    this.dispatchEvent(new CustomEvent('date-pick', { detail: { date, source } }));
    return true;
  }

  /**
   * Override method from `DatePickerOverlayContentMixin` to notify the date range picker.
   *
   * @protected
   * @override
   */
  _cancel() {
    /** @internal to not document it in CEM */
    this.dispatchEvent(new CustomEvent('cancel'));
  }

  /**
   * Returns the range after a pick of the hovered date, or of the focused date
   * while the calendar has focus. Only a range with a single date is
   * previewed, and only while the other end is active.
   */
  #getPreviewedRange() {
    const date = this.__hoveredDate || (this.__calendarFocused ? this.focusedDate : null);
    const [activeDate, otherDate] =
      this.activeRangeEnd === 'end' ? [this.rangeEnd, this.rangeStart] : [this.rangeStart, this.rangeEnd];
    if (!date || activeDate || !otherDate) {
      return undefined;
    }

    const { start, end } = pickRangeDate(date, this.rangeStart, this.rangeEnd, this.activeRangeEnd);
    return { rangeStart: start, rangeEnd: end, activeRangeEnd: dateEquals(end, date) ? 'end' : 'start' };
  }
}

defineCustomElement(DateRangePickerOverlayContent);
