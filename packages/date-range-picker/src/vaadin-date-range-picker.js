/**
 * @license
 * Copyright (c) 2026 - 2026 Vaadin Ltd.
 * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
 */
import './vaadin-date-range-picker-container.js';
import './vaadin-date-range-picker-overlay.js';
import './vaadin-date-range-picker-overlay-content.js';
import { html, LitElement, nothing } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { hideOthers } from '@vaadin/a11y-base/src/aria-hidden.js';
import { DisabledMixin } from '@vaadin/a11y-base/src/disabled-mixin.js';
import { FocusMixin } from '@vaadin/a11y-base/src/focus-mixin.js';
import { getDeepActiveElement, isElementFocused, isKeyboardActive } from '@vaadin/a11y-base/src/focus-utils.js';
import { KeyboardMixin } from '@vaadin/a11y-base/src/keyboard-mixin.js';
import { defineCustomElement } from '@vaadin/component-base/src/define.js';
import { slotContent } from '@vaadin/component-base/src/directives/slot-content.js';
import { ElementMixin } from '@vaadin/component-base/src/element-mixin.js';
import { I18nMixin } from '@vaadin/component-base/src/i18n-mixin.js';
import { MediaQueryController } from '@vaadin/component-base/src/media-query-controller.js';
import { PolylitMixin } from '@vaadin/component-base/src/polylit-mixin.js';
import { TooltipController } from '@vaadin/component-base/src/tooltip-controller.js';
import { extractDateParts, formatISODate, parseDate } from '@vaadin/date-picker/src/vaadin-date-picker-helper.js';
import { datePickerI18nDefaults } from '@vaadin/date-picker/src/vaadin-date-picker-mixin.js';
import { FieldMixin } from '@vaadin/field-base/src/field-mixin.js';
import { inputFieldShared } from '@vaadin/field-base/src/styles/input-field-shared-styles.js';
import { LumoInjectionMixin } from '@vaadin/vaadin-themable-mixin/lumo-injection-mixin.js';
import { dateRangePickerStyles } from './styles/vaadin-date-range-picker-base-styles.js';
import { pickRangeDate } from './vaadin-date-range-picker-helper.js';

// Same as in the overlay styles, which position the overlay at the bottom of the viewport
const FULLSCREEN_MEDIA_QUERY = '(max-width: 450px), (max-height: 450px)';

const DEFAULT_I18N = Object.freeze({
  ...datePickerI18nDefaults,
  startAccessibleName: 'Start date',
  endAccessibleName: 'End date',
});

/**
 * `<vaadin-date-range-picker>` is an input field that allows to enter a date range
 * by typing or by picking the dates from a calendar.
 *
 * ```html
 * <vaadin-date-range-picker label="Trip dates"></vaadin-date-range-picker>
 * ```
 *
 * The component is experimental and its API may change. To use it, enable
 * the following feature flag:
 *
 * ```js
 * window.Vaadin.featureFlags.dateRangePickerComponent = true;
 * ```
 *
 * ### Styling
 *
 * The following state attributes are available for styling:
 *
 * Attribute            | Description
 * ---------------------|---------------------------------
 * `disabled`           | Set when the element is disabled
 * `has-value`          | Set when the element has a value
 * `has-label`          | Set when the element has a label
 * `has-helper`         | Set when the element has helper text or slot
 * `has-error-message`  | Set when the element has an error message
 * `has-tooltip`        | Set when the element has a slotted tooltip
 * `invalid`            | Set when the element is invalid
 * `focused`            | Set when the element is focused
 * `focus-ring`         | Set when the element is keyboard focused
 * `readonly`           | Set when the element is readonly
 * `opened`             | Set when the overlay is opened
 * `week-numbers`       | Set when week numbers are shown in the calendar
 * `active-input`       | The end of the range being edited: `start` or `end`. Resets to `start` when the field has no focus
 *
 * The following custom CSS properties are available for styling:
 *
 * Custom CSS property                                |
 * :--------------------------------------------------|
 * | `--vaadin-input-field-background`                |
 * | `--vaadin-input-field-border-color`              |
 * | `--vaadin-input-field-border-radius`             |
 * | `--vaadin-input-field-border-width`              |
 * | `--vaadin-input-field-bottom-end-radius`         |
 * | `--vaadin-input-field-bottom-start-radius`       |
 * | `--vaadin-input-field-button-text-color`         |
 * | `--vaadin-input-field-container-gap`             |
 * | `--vaadin-input-field-disabled-background`       |
 * | `--vaadin-input-field-disabled-text-color`       |
 * | `--vaadin-input-field-error-color`               |
 * | `--vaadin-input-field-error-font-size`           |
 * | `--vaadin-input-field-error-font-weight`         |
 * | `--vaadin-input-field-error-line-height`         |
 * | `--vaadin-input-field-gap`                       |
 * | `--vaadin-input-field-height`                    |
 * | `--vaadin-input-field-helper-color`              |
 * | `--vaadin-input-field-helper-font-size`          |
 * | `--vaadin-input-field-helper-font-weight`        |
 * | `--vaadin-input-field-helper-line-height`        |
 * | `--vaadin-input-field-label-aside-gap`           |
 * | `--vaadin-input-field-label-aside-text-align`    |
 * | `--vaadin-input-field-label-aside-width`         |
 * | `--vaadin-input-field-label-color`               |
 * | `--vaadin-input-field-label-font-size`           |
 * | `--vaadin-input-field-label-font-weight`         |
 * | `--vaadin-input-field-label-line-height`         |
 * | `--vaadin-input-field-padding`                   |
 * | `--vaadin-input-field-placeholder-color`         |
 * | `--vaadin-input-field-required-indicator`        |
 * | `--vaadin-input-field-required-indicator-color`  |
 * | `--vaadin-input-field-top-end-radius`            |
 * | `--vaadin-input-field-top-start-radius`          |
 * | `--vaadin-input-field-value-color`               |
 * | `--vaadin-input-field-value-font-size`           |
 * | `--vaadin-input-field-value-font-weight`         |
 * | `--vaadin-input-field-value-line-height`         |
 *
 * See [Styling Components](https://vaadin.com/docs/latest/styling/styling-components) documentation.
 *
 * @slot label - A `<label>` element with custom label content.
 * @slot prefix - The content before the inputs, such as an icon.
 * @slot helper - Custom helper content, displayed below the field.
 * @slot error-message - Custom error message content, displayed when the field is invalid.
 * @slot tooltip - A `<vaadin-tooltip>` element.
 *
 * @csspart label - The slotted label element wrapper.
 * @csspart input-field - The element that wraps prefix, inputs and toggle button.
 * @csspart separator - The separator between the start and the end input.
 * @csspart field-button - Set on the toggle button.
 * @csspart toggle-button - The toggle button.
 * @csspart error-message - The slotted error message element wrapper.
 * @csspart helper-text - The slotted helper text element wrapper.
 * @csspart required-indicator - The `required` state indicator element.
 * @csspart backdrop - The backdrop of the overlay.
 * @csspart overlay - The overlay container.
 * @csspart content - The overlay content.
 *
 * @fires {Event} change - Fired when the user commits a value change.
 * @fires {CustomEvent} invalid-changed - Fired when the `invalid` property changes.
 * @fires {CustomEvent} opened-changed - Fired when the `opened` property changes.
 * @fires {CustomEvent} value-changed - Fired when the `value` property changes.
 * @fires {CustomEvent} validated - Fired whenever the field is validated.
 *
 * @attr {string} theme - The theme variants to apply to the component.
 * @customElement vaadin-date-range-picker
 * @extends HTMLElement
 */
class DateRangePicker extends I18nMixin(
  FieldMixin(FocusMixin(DisabledMixin(KeyboardMixin(ElementMixin(PolylitMixin(LumoInjectionMixin(LitElement))))))),
) {
  static get is() {
    return 'vaadin-date-range-picker';
  }

  static get experimental() {
    return true;
  }

  static get styles() {
    return [inputFieldShared, dateRangePickerStyles];
  }

  static get properties() {
    return {
      /**
       * The selected range as an ISO 8601 time interval of two dates,
       * `"YYYY-MM-DD/YYYY-MM-DD"`, or an empty string when no range is selected.
       * Both the start and the end date are part of the range.
       *
       * The value only holds complete ranges. While only one of the dates is
       * entered, or text that cannot be parsed, the value is an empty string.
       * Setting a value that cannot be parsed has no effect, and the previous value is kept.
       */
      value: {
        type: String,
        value: '',
        notify: true,
        sync: true,
      },

      /**
       * Set true to open the calendar overlay.
       */
      opened: {
        type: Boolean,
        value: false,
        reflectToAttribute: true,
        notify: true,
        sync: true,
      },

      /**
       * When present, it specifies that the field is read-only.
       */
      readonly: {
        type: Boolean,
        value: false,
        reflectToAttribute: true,
      },

      /**
       * Specify that this control should have input focus when the page loads.
       */
      autofocus: {
        type: Boolean,
      },

      /**
       * A hint to the user of what can be entered in the start input.
       * @attr {string} start-placeholder
       */
      startPlaceholder: {
        type: String,
      },

      /**
       * A hint to the user of what can be entered in the end input.
       * @attr {string} end-placeholder
       */
      endPlaceholder: {
        type: String,
      },

      /**
       * Set true to display ISO-8601 week numbers in the calendar. Notice that
       * displaying week numbers is only supported when `i18n.firstDayOfWeek`
       * is 1 (Monday).
       * @attr {boolean} show-week-numbers
       */
      showWeekNumbers: {
        type: Boolean,
        value: false,
      },

      /** @private */
      __startText: {
        type: String,
        value: '',
        attribute: false,
      },

      /** @private */
      __endText: {
        type: String,
        value: '',
        attribute: false,
      },

      /** @private */
      __activeInput: {
        type: String,
        value: 'start',
        attribute: 'active-input',
        reflectToAttribute: true,
        sync: true,
      },

      /** @private */
      __fullscreen: {
        type: Boolean,
        value: false,
        attribute: false,
      },
    };
  }

  static get defaultI18n() {
    return DEFAULT_I18N;
  }

  /**
   * The object used to localize this component. To change the default
   * localization, replace this with an object that provides all properties, or
   * just the individual properties you want to change.
   *
   * The object has the following JSON structure and default values:
   * ```js
   * {
   *   // An array with the full names of months starting
   *   // with January.
   *   monthNames: [
   *     'January', 'February', 'March', 'April', 'May',
   *     'June', 'July', 'August', 'September',
   *     'October', 'November', 'December'
   *   ],
   *
   *   // An array of weekday names starting with Sunday. Used
   *   // in screen reader announcements.
   *   weekdays: [
   *     'Sunday', 'Monday', 'Tuesday', 'Wednesday',
   *     'Thursday', 'Friday', 'Saturday'
   *   ],
   *
   *   // An array of short weekday names starting with Sunday.
   *   // Displayed in the calendar.
   *   weekdaysShort: [
   *     'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'
   *   ],
   *
   *   // An integer indicating the first day of the week
   *   // (0 = Sunday, 1 = Monday, etc.).
   *   firstDayOfWeek: 0,
   *
   *   // Translation of the Today shortcut button text.
   *   today: 'Today',
   *
   *   // Translation of the Cancel button text.
   *   cancel: 'Cancel',
   *
   *   // Accessible name of the overlay content, announced by screen readers
   *   // when the overlay opens.
   *   dialogAccessibleName: 'Calendar',
   *
   *   // Accessible name of the start input.
   *   startAccessibleName: 'Start date',
   *
   *   // Accessible name of the end input.
   *   endAccessibleName: 'End date',
   *
   *   // Used for adjusting the year value when parsing dates with short years.
   *   // The year values between 0 and 99 are evaluated and adjusted.
   *   // Example: for a referenceDate of 1970-10-30;
   *   //   dateToBeParsed: 40-10-30, result: 1940-10-30
   *   //   dateToBeParsed: 80-10-30, result: 1980-10-30
   *   //   dateToBeParsed: 10-10-30, result: 2010-10-30
   *   // Supported date format: ISO 8601 `"YYYY-MM-DD"` (default)
   *   // The default value is the current date.
   *   referenceDate: '',
   *
   *   // A function to format given `Object` as
   *   // date string. Object is in the format `{ day: ..., month: ..., year: ... }`
   *   // Note: The argument month is 0-based. This means that January = 0 and December = 11.
   *   formatDate: d => {
   *     // returns a string representation of the given
   *     // object in 'MM/DD/YYYY' -format
   *   },
   *
   *   // A function to parse the given text to an `Object` in the format `{ day: ..., month: ..., year: ... }`.
   *   // Must properly parse (at least) text formatted by `formatDate`.
   *   // Note: The argument month is 0-based. This means that January = 0 and December = 11.
   *   parseDate: text => {
   *     // Parses a string in 'MM/DD/YY', 'MM/DD' or 'DD' -format to
   *     // an `Object` in the format `{ day: ..., month: ..., year: ... }`.
   *   },
   *
   *   // A function to format given `monthName` and
   *   // `fullYear` integer as calendar title string.
   *   formatTitle: (monthName, fullYear) => {
   *     return monthName + ' ' + fullYear;
   *   }
   * }
   * ```
   * @type {DateRangePickerI18n | undefined}
   */
  get i18n() {
    return super.i18n;
  }

  set i18n(value) {
    super.i18n = value;
  }

  #startInput;

  #endInput;

  #overlayContentRendered = false;

  #focusOverlayOnOpen = false;

  #keepFocusRing = false;

  #showOthers = null;

  #tooltipController;

  /** @type {Date | null} */
  #startDate = null;

  /** @type {Date | null} */
  #endDate = null;

  #committedValue = '';

  /** @type {Date | null} */
  #displayedStartDate = null;

  /** @type {Date | null} */
  #displayedEndDate = null;

  /** @protected */
  render() {
    return html`
      <div class="vaadin-date-range-picker-container">
        <div part="label" @click="${this.#onLabelClick}">
          <slot name="label"></slot>
          <span part="required-indicator" aria-hidden="true"></span>
        </div>

        <vaadin-date-range-picker-container
          part="input-field"
          .readonly="${this.readonly}"
          .disabled="${this.disabled}"
          .invalid="${this.invalid}"
          .noFocusOnClick="${this.__fullscreen}"
          @click="${this.#onInputFieldClick}"
        >
          <slot name="prefix" slot="prefix"></slot>
          <slot
            name="start-input"
            ${slotContent(
              this.#renderInput({
                slot: 'start-input',
                text: this.__startText,
                placeholder: this.startPlaceholder,
                accessibleName: this.__effectiveI18n.startAccessibleName,
                onInput: this.#onStartInput,
              }),
            )}
          ></slot>
          <span part="separator" aria-hidden="true">–</span>
          <slot
            name="end-input"
            ${slotContent(
              this.#renderInput({
                slot: 'end-input',
                text: this.__endText,
                placeholder: this.endPlaceholder,
                accessibleName: this.__effectiveI18n.endAccessibleName,
                onInput: this.#onEndInput,
              }),
            )}
          ></slot>
          <div
            id="toggleButton"
            part="field-button toggle-button"
            slot="suffix"
            aria-hidden="true"
            @mousedown="${this.#onToggleButtonMouseDown}"
          ></div>
        </vaadin-date-range-picker-container>

        <div part="helper-text">
          <slot name="helper"></slot>
        </div>

        <div part="error-message">
          <slot name="error-message"></slot>
        </div>

        <slot name="tooltip"></slot>
      </div>

      <vaadin-date-range-picker-overlay
        id="overlay"
        exportparts="backdrop, overlay, content"
        no-vertical-overlap
        .owner="${this}"
        .opened="${this.opened}"
        ?fullscreen="${this.__fullscreen}"
        @opened-changed="${this.#onOverlayOpenedChanged}"
        @vaadin-overlay-open="${this.#onOverlayOpen}"
        @vaadin-overlay-close="${this.#onOverlayClose}"
        @vaadin-overlay-closing="${this.#onOverlayClosing}"
      >
        <slot name="overlay" ${slotContent(this.#renderOverlayContent())}></slot>
      </vaadin-date-range-picker-overlay>
    `;
  }

  /** @protected */
  willUpdate(props) {
    super.willUpdate(props);

    // The overlay content is rendered on first open, and stays after that
    if (props.has('opened') && this.opened) {
      this.#overlayContentRendered = true;
    }

    let datesChanged = false;

    // A value that differs from the current dates was set by the application.
    // It becomes the committed value, so that it does not count as a user change.
    if (props.has('value') && this.value !== this.#formatValue()) {
      const dates = this.#parseValue(this.value);
      if (this.value && !dates) {
        this.value = props.get('value') ?? '';
      } else {
        [this.#startDate, this.#endDate] = dates ?? [null, null];
        this.value = this.#formatValue();
        this.#committedValue = this.value;
        datesChanged = true;

        if (this.hasUpdated && this.invalid) {
          this._requestValidation();
        }
      }
    }

    if (datesChanged || props.has('__effectiveI18n')) {
      this.#resetInputTexts();
    }

    if (props.has('__startText') || props.has('__endText') || props.has('__effectiveI18n')) {
      this.#displayedStartDate = this.#parseDate(this.__startText);
      this.#displayedEndDate = this.#parseDate(this.__endText);
    }
  }

  /** @protected */
  firstUpdated(props) {
    super.firstUpdated(props);

    this.#startInput = this.querySelector('[slot="start-input"]');
    this.#endInput = this.querySelector('[slot="end-input"]');

    if (!this.hasAttribute('role')) {
      this.setAttribute('role', 'group');
    }
    this.ariaTarget = this;

    this.$.overlay.positionTarget = this.shadowRoot.querySelector('[part~="input-field"]');

    this.#tooltipController = new TooltipController(this);
    this.#tooltipController.setPosition('top');
    this.#tooltipController.setAriaTarget(this.#startInput);
    this.#tooltipController.setShouldShow((target) => !target.opened);
    this.addController(this.#tooltipController);

    this.addController(
      new MediaQueryController(FULLSCREEN_MEDIA_QUERY, (matches) => {
        this.__fullscreen = matches;
      }),
    );

    if (this.autofocus && !this.disabled) {
      requestAnimationFrame(() => this.focus());
    }
  }

  /** @protected */
  updated(props) {
    super.updated(props);

    if (props.has('value')) {
      this.toggleAttribute('has-value', !!this.value);
    }

    if (props.has('showWeekNumbers') || props.has('__effectiveI18n')) {
      // Currently only supported for locales that start the week on Monday.
      this.toggleAttribute('week-numbers', !!this.showWeekNumbers && this.__effectiveI18n.firstDayOfWeek === 1);
    }
  }

  /** @protected */
  disconnectedCallback() {
    super.disconnectedCallback();

    this.opened = false;
  }

  /**
   * Opens the calendar overlay.
   */
  open() {
    if (!this.disabled && !this.readonly) {
      this.opened = true;
    }
  }

  /**
   * Closes the calendar overlay.
   */
  close() {
    if (this.opened) {
      this.$?.overlay.close();
    }
  }

  /**
   * Override method from `FocusMixin` to focus the start input. When the
   * inputs cannot hold focus, the calendar overlay opens instead.
   *
   * @param {FocusOptions=} options
   * @protected
   * @override
   */
  focus(options) {
    if (!this.#startInput || this.disabled) {
      return;
    }

    if (!this.#canFocusInputs()) {
      this.open();
      return;
    }

    // Only forward the native option, `focusVisible` is handled below.
    this.#startInput.focus({ preventScroll: !!options?.preventScroll });

    // Focus did not move, e.g. while hidden in a closed dialog
    if (!isElementFocused(this.#startInput)) {
      return;
    }

    // Set focus-ring attribute on programmatic focus by default
    // unless explicitly disabled by `{ focusVisible: false }`.
    if (options?.focusVisible !== false) {
      this.setAttribute('focus-ring', '');
    }
  }

  /**
   * Override method from `FocusMixin` to keep the `focus-ring` attribute
   * when focus returns to an input after a click, for example a click
   * outside that closes the overlay.
   *
   * @param {FocusEvent} _event
   * @return {boolean}
   * @protected
   * @override
   */
  _shouldSetFocus(_event) {
    return !this.#keepFocusRing;
  }

  /**
   * Override method from `FocusMixin` to keep the focused state while focus
   * moves between the inputs and the overlay content.
   *
   * @param {FocusEvent} event
   * @return {boolean}
   * @protected
   * @override
   */
  _shouldRemoveFocus(event) {
    const { relatedTarget } = event;

    if (this.opened && !relatedTarget) {
      return false;
    }

    return !this.contains(relatedTarget);
  }

  /**
   * Override method from `FocusMixin` to commit typed text when focus leaves the field.
   *
   * @param {boolean} focused
   * @protected
   * @override
   */
  _setFocused(focused) {
    const wasFocused = this.hasAttribute('focused');

    super._setFocused(focused);

    this.#keepFocusRing = focused && isKeyboardActive();

    if (wasFocused && !focused) {
      this.__activeInput = 'start';
      this.#commitInputValues('blur');
    }
  }

  /**
   * Override method from `KeyboardMixin` to open the overlay with the arrow
   * keys, and to include the opened overlay in the Tab order of the field.
   *
   * @param {KeyboardEvent} event
   * @protected
   * @override
   */
  _onKeyDown(event) {
    super._onKeyDown(event);

    if (event.target !== this.#startInput && event.target !== this.#endInput) {
      return;
    }

    // In fullscreen, the inputs do not accept typing
    if (this.__fullscreen && event.key !== 'Tab' && event.key !== 'Escape') {
      event.preventDefault();
    }

    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowUp':
        // Prevent scrolling the page
        event.preventDefault();
        if (this.opened) {
          this.#overlayContent.focusDateElement();
        } else {
          this.open();
          this.#focusOverlayOnOpen = this.opened;
        }
        break;
      case 'Tab':
        if (!this.opened) {
          break;
        }
        if (event.shiftKey && event.target === this.#startInput) {
          event.preventDefault();
          event.stopPropagation();
          this.#overlayContent.focusCancel();
        } else if (!event.shiftKey && event.target === this.#endInput) {
          event.preventDefault();
          event.stopPropagation();
          this.#overlayContent.focusDateElement();
        }
        break;
      default:
        break;
    }
  }

  /**
   * Override method from `KeyboardMixin` to commit typed text
   * and close the overlay on Enter.
   *
   * @param {KeyboardEvent} event
   * @protected
   * @override
   */
  _onEnter(event) {
    if (this.#isFromOverlayContent(event)) {
      return;
    }

    if (this.opened) {
      this.close();
    } else {
      this.#commitInputValues('enter');
    }
  }

  /**
   * Override method from `KeyboardMixin` to discard typed text on Escape,
   * and to close the overlay.
   *
   * @param {KeyboardEvent} event
   * @protected
   * @override
   */
  _onEscape(event) {
    this.#resetInputTexts();

    if (this.opened) {
      // Do not close a parent overlay, such as a dialog
      event.stopPropagation();
      this.close();
    }
  }

  get #overlayContent() {
    return this.querySelector(':scope > vaadin-date-range-picker-overlay-content');
  }

  #renderInput({ slot, text, placeholder, accessibleName, onInput }) {
    return html`
      <input
        type="text"
        slot="${slot}"
        autocomplete="off"
        placeholder="${ifDefined(placeholder)}"
        .disabled="${this.disabled}"
        .readOnly="${this.readonly}"
        .value="${text}"
        role="combobox"
        aria-label="${accessibleName}"
        aria-required="${this.required ? 'true' : nothing}"
        aria-haspopup="dialog"
        aria-expanded="${this.opened ? 'true' : 'false'}"
        @focus="${this.#onInputFocus}"
        @mousedown="${this.#onInputMouseDown}"
        @input="${onInput}"
        @change="${this.#onInputChange}"
      />
    `;
  }

  #renderOverlayContent() {
    if (!this.#overlayContentRendered) {
      return nothing;
    }

    return html`
      <vaadin-date-range-picker-overlay-content
        slot="overlay"
        .i18n="${this.__effectiveI18n}"
        .showWeekNumbers="${!!this.showWeekNumbers}"
        .rangeStart="${this.#displayedStartDate}"
        .rangeEnd="${this.#displayedEndDate}"
        .activeRangeEnd="${this.__activeInput}"
        ?fullscreen="${this.__fullscreen}"
        @date-pick="${this.#onOverlayContentDatePick}"
        @cancel="${this.#onOverlayContentCancel}"
        @focus-input="${this.#onOverlayContentFocusInput}"
      ></vaadin-date-range-picker-overlay-content>
    `;
  }

  #onStartInput(event) {
    this.__startText = event.target.value;
    this.#onTyping(event.target);
  }

  #onEndInput(event) {
    this.__endText = event.target.value;
    this.#onTyping(event.target);
  }

  #onTyping(input) {
    if (!input.value) {
      return;
    }

    if (!this.opened) {
      this.open();
      return;
    }

    const date = this.#parseDate(input.value);
    if (date) {
      this.#overlayContent.focusedDate = date;
    }
  }

  #onInputFocus(event) {
    this.#setActiveInput(event.target);
  }

  #onInputMouseDown(event) {
    // In fullscreen, a click opens the overlay without focusing the input
    if (this.__fullscreen) {
      event.preventDefault();
      if (!this.readonly) {
        this.#setActiveInput(event.target);
      }
    }
  }

  #onInputChange(event) {
    event.stopPropagation();
  }

  #onLabelClick() {
    if (!this.hasAttribute('focused')) {
      this.focus({ focusVisible: isKeyboardActive() });
    }
    this.open();
  }

  #onToggleButtonMouseDown(event) {
    // Keep focus in the focused input
    event.preventDefault();
  }

  #onInputFieldClick(event) {
    if (event.composedPath().includes(this.$.toggleButton)) {
      if (this.opened) {
        this.close();
        return;
      }

      if (!this.hasAttribute('focused')) {
        this.focus({ focusVisible: isKeyboardActive() });
      }
    }

    this.open();
  }

  #onOverlayOpenedChanged(event) {
    this.opened = event.detail.value;
  }

  #onOverlayOpen() {
    const content = this.#overlayContent;
    content.reset();

    const [activeDate, otherDate] =
      this.__activeInput === 'end'
        ? [this.#displayedEndDate, this.#displayedStartDate]
        : [this.#displayedStartDate, this.#displayedEndDate];
    const date = activeDate || otherDate || new Date();
    content.initialPosition = date;
    content.scrollToDate(date);
    content.focusedDate = date;

    if (this.#focusOverlayOnOpen || this.__fullscreen) {
      this.#focusOverlayOnOpen = false;
      content.focusDateElement();
    } else {
      this.#focusActiveInput();
    }

    // In fullscreen, the inputs cannot be used while the overlay is opened
    this.#showOthers = hideOthers(this.__fullscreen ? content : this);
  }

  #onOverlayClose(event) {
    // Do not close on a click on the label, which opens the overlay
    const label = this.shadowRoot.querySelector('[part~="label"]');
    if (event.detail.sourceEvent?.composedPath().includes(label)) {
      event.preventDefault();
    }
  }

  #onOverlayClosing() {
    this.#showOthers?.();
    this.#showOthers = null;

    // Return focus to the field, unless it moved to another element
    const isFocusInContent = this.#overlayContent.contains(this.getRootNode().activeElement);
    if (isFocusInContent || getDeepActiveElement() === document.body) {
      this.#focusActiveInput();
    }

    if (isElementFocused(this.#startInput) || isElementFocused(this.#endInput)) {
      this.#commitInputValues('close');
    } else if (this.hasAttribute('focused')) {
      // While the overlay was opened, the field kept the focused state without a focused input
      this._setFocused(false);
    }
  }

  #onOverlayContentDatePick(event) {
    const { date, source } = event.detail;
    const { start, end, nextInput, done } = pickRangeDate(
      date,
      this.#displayedStartDate,
      this.#displayedEndDate,
      this.__activeInput,
    );

    if (start !== this.#displayedStartDate) {
      this.__startText = this.#formatDate(start);
    }
    if (end !== this.#displayedEndDate) {
      this.__endText = this.#formatDate(end);
    }
    this.#overlayContent.focusedDate = date;

    if (start && end) {
      this.#commitInputValues('pick');
    }

    if (done) {
      if (source !== 'space') {
        this.close();
      }
      return;
    }

    // In fullscreen, focus stays on the picked date
    if (this.__fullscreen) {
      this.__activeInput = nextInput;
      return;
    }

    this.#setActiveInput(nextInput === 'end' ? this.#endInput : this.#startInput);
    this.#focusActiveInput();
  }

  #onOverlayContentCancel() {
    this.#resetInputTexts();
    this.close();
  }

  #resetInputTexts() {
    this.__startText = this.#formatDate(this.#startDate);
    this.__endText = this.#formatDate(this.#endDate);
  }

  #onOverlayContentFocusInput() {
    // Tab on the Cancel button continues with the start input,
    // and Shift+Tab on the calendar goes back to the end input.
    const cancelButton = this.#overlayContent.querySelector('[slot="cancel-button"]');
    const input = isElementFocused(cancelButton) ? this.#startInput : this.#endInput;
    input.focus({ focusVisible: true });
    input.select();
  }

  #setActiveInput(input) {
    const activeInput = input === this.#endInput ? 'end' : 'start';
    if (activeInput === this.__activeInput) {
      return;
    }
    this.__activeInput = activeInput;

    const date = activeInput === 'end' ? this.#displayedEndDate : this.#displayedStartDate;
    if (this.opened && date) {
      this.#overlayContent.focusedDate = date;
    }
  }

  #focusActiveInput() {
    const input = this.__activeInput === 'end' ? this.#endInput : this.#startInput;
    if (this.#canFocusInputs() && !isElementFocused(input)) {
      input.focus({ focusVisible: isKeyboardActive() });
    }
  }

  /**
   * In fullscreen, an input only gets focus when the user works with the keyboard.
   * Focus from a pointer would open the virtual keyboard, which covers the overlay.
   */
  #canFocusInputs() {
    return !this.__fullscreen || isKeyboardActive();
  }

  #isFromOverlayContent(event) {
    return event.composedPath().includes(this.#overlayContent);
  }

  /**
   * @param {'blur' | 'enter' | 'close' | 'pick'} source what caused the commit
   */
  #commitInputValues(source) {
    if (this.readonly) {
      return;
    }

    this.#startDate = this.#parseDate(this.__startText);
    this.#endDate = this.#parseDate(this.__endText);

    if (this.#startDate) {
      this.__startText = this.#formatDate(this.#startDate);
    }
    if (this.#endDate) {
      this.__endText = this.#formatDate(this.#endDate);
    }

    const committedValue = this.#committedValue;
    this.value = this.#formatValue();
    const changed = committedValue !== this.value;

    // Validate an unchanged value only on blur, and not when the document
    // lost focus, which happens on browser tab switch.
    if (changed || (source === 'blur' && document.hasFocus())) {
      this._requestValidation();
    }

    if (changed) {
      this.#committedValue = this.value;
      this.dispatchEvent(new Event('change', { bubbles: true }));
    }
  }

  #formatValue() {
    if (!this.#startDate || !this.#endDate) {
      return '';
    }
    return `${formatISODate(this.#startDate)}/${formatISODate(this.#endDate)}`;
  }

  #parseValue(value) {
    if (!value || typeof value !== 'string') {
      return null;
    }
    const parts = value.split('/');
    const [start, end] = parts.map((part) => parseDate(part));
    if (parts.length !== 2 || !start || !end) {
      return null;
    }
    return [start, end];
  }

  #formatDate(date) {
    return date ? this.__effectiveI18n.formatDate(extractDateParts(date)) : '';
  }

  #parseDate(text) {
    if (!text) {
      return null;
    }
    const parts = this.__effectiveI18n.parseDate(text);
    const date = parts && parseDate(`${parts.year}-${parts.month + 1}-${parts.day}`);
    if (date && !isNaN(date.getTime())) {
      return date;
    }
    return null;
  }
}

defineCustomElement(DateRangePicker);

export { DateRangePicker };
