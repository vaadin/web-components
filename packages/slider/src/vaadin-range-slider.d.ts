/**
 * @license
 * Copyright (c) 2026 - 2026 Vaadin Ltd.
 * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
 */
import { LitElement } from 'lit';
import { FocusMixin } from '@vaadin/a11y-base/src/focus-mixin.js';
import { ElementMixin } from '@vaadin/component-base/src/element-mixin.js';
import { FieldMixin } from '@vaadin/field-base/src/field-mixin.js';
import { ThemableMixin } from '@vaadin/vaadin-themable-mixin/vaadin-themable-mixin.js';
import { SliderMixin } from './vaadin-slider-mixin.js';

/**
 * Fired when the user commits a value change.
 */
export type RangeSliderChangeEvent = Event & {
  target: RangeSlider;
};

/**
 * Fired when the slider value changes during user interaction.
 */
export type RangeSliderInputEvent = InputEvent & {
  target: RangeSlider;
};

/**
 * Fired when the `invalid` property changes.
 */
export type RangeSliderInvalidChangedEvent = CustomEvent<{ value: boolean }>;

/**
 * Fired when the `value` property changes.
 */
export type RangeSliderValueChangedEvent = CustomEvent<{ value: number[] }>;

/**
 * Fired whenever the slider is validated.
 */
export type RangeSliderValidatedEvent = CustomEvent<{ valid: boolean }>;

export interface RangeSliderCustomEventMap {
  'invalid-changed': RangeSliderInvalidChangedEvent;

  'value-changed': RangeSliderValueChangedEvent;

  validated: RangeSliderValidatedEvent;
}

export interface RangeSliderEventMap extends HTMLElementEventMap, RangeSliderCustomEventMap {
  change: RangeSliderChangeEvent;
  input: RangeSliderInputEvent;
}

/**
 * `<vaadin-range-slider>` is a web component that represents a range slider
 * for selecting a subset of the given range.
 *
 * ```html
 * <vaadin-range-slider min="0" max="100" step="1"></vaadin-range-slider>
 * ```
 *
 * ### Styling
 *
 * The following shadow DOM parts are available for styling:
 *
 * Part name            | Description
 * ---------------------|-----------------
 * `label`              | The label element
 * `required-indicator` | The required indicator element
 * `helper-text`        | The helper text element
 * `error-message`      | The error message element
 * `track`              | The slider track
 * `track-fill`         | The filled portion of the track
 * `thumb`              | The slider thumb (applies to both thumbs)
 * `thumb-start`        | The start (lower value) thumb
 * `thumb-end`          | The end (upper value) thumb
 * `marks`              | Container for min/max labels
 * `min`                | Minimum value label
 * `max`                | Maximum value label
 *
 * The following state attributes are available for styling:
 *
 * Attribute          | Description
 * -------------------|-------------
 * `disabled`         | Set when the slider is disabled
 * `readonly`         | Set when the slider is read-only
 * `focused`          | Set when the slider has focus
 * `focus-ring`       | Set when the slider is focused using the keyboard
 * `start-active`     | Set when the start thumb is activated with mouse or touch
 * `end-active`       | Set when the end thumb is activated with mouse or touch
 * `start-focused`    | Set when the start thumb has focus
 * `end-focused`      | Set when the end thumb has focus
 * `min-max-visible`  | Set when the min/max labels are displayed
 *
 * The following custom CSS properties are available for styling:
 *
 * Custom CSS property                              |
 * :------------------------------------------------|
 * | `--vaadin-field-default-width`                 |
 * | `--vaadin-input-field-error-color`             |
 * | `--vaadin-input-field-error-font-size`         |
 * | `--vaadin-input-field-error-font-weight`       |
 * | `--vaadin-input-field-helper-color`            |
 * | `--vaadin-input-field-helper-font-size`        |
 * | `--vaadin-input-field-helper-font-weight`      |
 * | `--vaadin-input-field-label-aside-gap`         |
 * | `--vaadin-input-field-label-aside-text-align`  |
 * | `--vaadin-input-field-label-aside-width`       |
 * | `--vaadin-input-field-label-color`             |
 * | `--vaadin-input-field-label-font-size`         |
 * | `--vaadin-input-field-label-font-weight`       |
 * | `--vaadin-input-field-required-indicator`      |
 * | `--vaadin-slider-bubble-arrow-border-radius`   |
 * | `--vaadin-slider-bubble-arrow-size`            |
 * | `--vaadin-slider-bubble-background`            |
 * | `--vaadin-slider-bubble-border-color`          |
 * | `--vaadin-slider-bubble-border-radius`         |
 * | `--vaadin-slider-bubble-border-width`          |
 * | `--vaadin-slider-bubble-font-size`             |
 * | `--vaadin-slider-bubble-font-weight`           |
 * | `--vaadin-slider-bubble-line-height`           |
 * | `--vaadin-slider-bubble-offset`                |
 * | `--vaadin-slider-bubble-padding`               |
 * | `--vaadin-slider-bubble-shadow`                |
 * | `--vaadin-slider-bubble-text-color`            |
 * | `--vaadin-slider-fill-background`              |
 * | `--vaadin-slider-fill-border-color`            |
 * | `--vaadin-slider-fill-border-width`            |
 * | `--vaadin-slider-marks-color`                  |
 * | `--vaadin-slider-marks-font-size`              |
 * | `--vaadin-slider-marks-font-weight`            |
 * | `--vaadin-slider-thumb-background`             |
 * | `--vaadin-slider-thumb-border-color`           |
 * | `--vaadin-slider-thumb-border-radius`          |
 * | `--vaadin-slider-thumb-border-width`           |
 * | `--vaadin-slider-thumb-cursor`                 |
 * | `--vaadin-slider-thumb-cursor-active`          |
 * | `--vaadin-slider-thumb-height`                 |
 * | `--vaadin-slider-thumb-width`                  |
 * | `--vaadin-slider-track-background`             |
 * | `--vaadin-slider-track-border-color`           |
 * | `--vaadin-slider-track-border-radius`          |
 * | `--vaadin-slider-track-border-width`           |
 * | `--vaadin-slider-track-height`                 |
 *
 * In order to style the slider bubble, use `<vaadin-slider-bubble>` shadow DOM parts:
 *
 * Part name        | Description
 * -----------------|----------------------
 * `overlay`        | The overlay container
 * `content`        | The overlay content
 * `arrow`          | Arrow pointing to the thumb
 *
 * See [Styling Components](https://vaadin.com/docs/latest/styling/styling-components) documentation.
 *
 * @slot label - A `<label>` element with custom label content.
 * @slot helper - Custom helper content, displayed below the slider.
 * @slot error-message - Custom error message content, displayed when the slider is invalid.
 * @fires {Event} change - Fired when the user commits a value change.
 * @fires {Event} input - Fired when the slider value changes during user interaction.
 * @fires {CustomEvent} invalid-changed - Fired when the `invalid` property changes.
 * @fires {CustomEvent} value-changed - Fired when the `value` property changes.
 * @fires {CustomEvent} validated - Fired whenever the field is validated.
 */
declare class RangeSlider extends FieldMixin(SliderMixin(FocusMixin(ThemableMixin(ElementMixin(LitElement))))) {
  /**
   * The value of the slider.
   */
  value: number[];

  /**
   * Custom accessible name for the start (minimum) input.
   * When not set, defaults to "${label} min" or "min" if no label.
   * @attr {string} accessible-name-start
   */
  accessibleNameStart: string | null | undefined;

  /**
   * Custom accessible name for the end (maximum) input.
   * When not set, defaults to "${label} max" or "max" if no label.
   * @attr {string} accessible-name-end
   */
  accessibleNameEnd: string | null | undefined;

  addEventListener<K extends keyof RangeSliderEventMap>(
    type: K,
    listener: (this: RangeSlider, ev: RangeSliderEventMap[K]) => void,
    options?: AddEventListenerOptions | boolean,
  ): void;

  removeEventListener<K extends keyof RangeSliderEventMap>(
    type: K,
    listener: (this: RangeSlider, ev: RangeSliderEventMap[K]) => void,
    options?: EventListenerOptions | boolean,
  ): void;
}

declare global {
  interface HTMLElementTagNameMap {
    'vaadin-range-slider': RangeSlider;
  }
}

export { RangeSlider };
