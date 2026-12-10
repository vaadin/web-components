/**
 * @license
 * Copyright (c) 2016 - 2026 Vaadin Ltd.
 * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
 */
import '@vaadin/button/src/vaadin-button.js';
import './vaadin-date-picker-month-scroller.js';
import './vaadin-date-picker-year-scroller.js';
import './vaadin-date-picker-year.js';
import './vaadin-month-calendar.js';
import { html, LitElement } from 'lit';
import { defineCustomElement } from '@vaadin/component-base/src/define.js';
import { DirMixin } from '@vaadin/component-base/src/dir-mixin.js';
import { PolylitMixin } from '@vaadin/component-base/src/polylit-mixin.js';
import { loaderStyles } from '@vaadin/component-base/src/styles/loader-styles.js';
import { LumoInjectionMixin } from '@vaadin/vaadin-themable-mixin/lumo-injection-mixin.js';
import { ThemableMixin } from '@vaadin/vaadin-themable-mixin/vaadin-themable-mixin.js';
import { overlayContentStyles } from './styles/vaadin-date-picker-overlay-content-base-styles.js';
import { dateEquals } from './vaadin-date-picker-helper.js';
import { DatePickerOverlayContentMixin } from './vaadin-date-picker-overlay-content-mixin.js';

/**
 * @attr {string} theme - The theme variants to apply to the component.
 * @customElement vaadin-date-picker-overlay-content
 * @extends HTMLElement
 * @private
 */
class DatePickerOverlayContent extends DatePickerOverlayContentMixin(
  ThemableMixin(DirMixin(PolylitMixin(LumoInjectionMixin(LitElement)))),
) {
  static get is() {
    return 'vaadin-date-picker-overlay-content';
  }

  static get styles() {
    return [loaderStyles, overlayContentStyles];
  }

  static get properties() {
    return {
      /**
       * The value for this element.
       */
      selectedDate: {
        type: Object,
        value: null,
        sync: true,
      },
    };
  }

  static get lumoInjector() {
    return { ...super.lumoInjector, includeBaseStyles: true };
  }

  /** @protected */
  render() {
    return html`
      <slot name="months"></slot>
      <slot name="years"></slot>

      <div part="loader" aria-hidden="true"></div>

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
  firstUpdated() {
    super.firstUpdated();

    this.setAttribute('role', 'dialog');

    this._initControllers();
  }

  /** @protected */
  updated(props) {
    super.updated(props);

    if (props.has('calendars') || props.has('selectedDate')) {
      this.calendars.forEach((calendar) => {
        calendar.selectedDate = this.selectedDate;
      });
    }

    if (props.has('years') || props.has('selectedDate')) {
      this.years.forEach((year) => {
        year.selectedDate = this.selectedDate;
      });
    }
  }

  /**
   * Override method from `DatePickerOverlayContentMixin` to focus the
   * selected date when no date is given.
   * @override
   */
  focusDate(date, keepMonth) {
    return super.focusDate(date || this.selectedDate, keepMonth);
  }

  /**
   * Override method from `DatePickerOverlayContentMixin` to select the date.
   * Space clears the selection when the date is the selected one. Enter and the
   * Today button also close the overlay.
   * @protected
   * @override
   */
  _onDatePick(date, source) {
    switch (source) {
      case 'tap':
        // The date picker commits the date and closes when it receives `date-tap`.
        this.selectedDate = date;
        return true;
      case 'space':
        this.__toggleDate(date);
        return true;
      case 'today':
        this._selectDate(date);
        this._close();
        return true;
      case 'enter': {
        const selected = this._selectDate(date);
        if (selected) {
          this._close();
        }
        return selected;
      }
      default:
        return false;
    }
  }

  /**
   * Override method from `DatePickerOverlayContentMixin` to move the focus
   * back to the selected date before closing.
   * @protected
   * @override
   */
  _cancel() {
    this.focusedDate = this.selectedDate;
    this._close();
  }

  /**
   * Select a date and fire event indicating user interaction.
   * @protected
   */
  _selectDate(dateToSelect) {
    if (!this._dateSelectable(dateToSelect)) {
      return false;
    }
    this.selectedDate = dateToSelect;
    this.dispatchEvent(
      new CustomEvent('date-selected', { detail: { date: dateToSelect }, bubbles: true, composed: true }),
    );
    return true;
  }

  /** @private */
  _clear() {
    this._selectDate('');
  }

  /** @private */
  __toggleDate(date) {
    if (dateEquals(date, this.selectedDate)) {
      this._clear();
      this.focusedDate = date;
    } else {
      this._selectDate(date);
    }
  }
}

defineCustomElement(DatePickerOverlayContent);
