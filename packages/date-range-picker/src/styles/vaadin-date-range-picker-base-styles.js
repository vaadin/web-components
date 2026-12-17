/**
 * @license
 * Copyright (c) 2026 - 2026 Vaadin Ltd.
 * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
 */
import '@vaadin/component-base/src/styles/style-props.js';
import { css } from 'lit';

export const dateRangePickerStyles = css`
  :host {
    width: 20em;
  }

  :host([opened]) {
    pointer-events: auto;
  }

  :host([week-numbers]) {
    --_vaadin-date-picker-week-numbers-visible: 1;
  }

  :host([dir='rtl']) [part~='input-field'] {
    direction: ltr;
  }

  :host([dir='rtl']) [part~='separator'] {
    order: 1;
  }

  :host([dir='rtl']) ::slotted([slot='start-input']) {
    order: 2;
  }

  :host([dir='rtl']) [slot='suffix'] {
    order: 3;
  }

  [part~='separator'] {
    display: flex;
    align-items: center;
    align-self: stretch;
    color: var(--vaadin-input-field-placeholder-color, var(--vaadin-text-color-secondary));
    pointer-events: none;
  }

  [part~='toggle-button']::before {
    mask-image: var(--_vaadin-icon-calendar);
  }

  :host([readonly]) [part~='toggle-button'] {
    display: none;
  }
`;
