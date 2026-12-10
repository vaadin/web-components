/**
 * @license
 * Copyright (c) 2016 - 2026 Vaadin Ltd.
 * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
 */
import { dateEquals } from './vaadin-date-picker-helper.js';
import { DatePickerOverlayContentBaseMixin } from './vaadin-date-picker-overlay-content-base-mixin.js';

/**
 * A mixin that adds the selection of a single date to the calendar overlay content.
 *
 * @mixes DatePickerOverlayContentBaseMixin
 */
export const DatePickerOverlayContentMixin = (superClass) =>
  class DatePickerOverlayContentMixin extends DatePickerOverlayContentBaseMixin(superClass) {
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
     * Override method from `DatePickerOverlayContentBaseMixin` to focus the
     * selected date when no date is given.
     * @override
     */
    focusDate(date, keepMonth) {
      return super.focusDate(date || this.selectedDate, keepMonth);
    }

    /**
     * Override method from `DatePickerOverlayContentBaseMixin` to select the date.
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
     * Override method from `DatePickerOverlayContentBaseMixin` to move the focus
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
  };
