/**
 * @license
 * Copyright (c) 2026 - 2026 Vaadin Ltd.
 * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
 */
import '@vaadin/component-base/src/styles/style-props.js';
import { css } from 'lit';

export const headerLayoutStyles = css`
  :host {
    --_gap: var(--vaadin-header-layout-gap, var(--vaadin-gap-m));
    /* The themes set the title font sizes of the size variants. */
    --_title-font-size-small: 1.25rem;
    --_title-font-size-medium: 1.5rem;
    --_title-font-size-large: 1.75rem;
    --_title-font-size: var(--_title-font-size-medium);

    display: grid;
    grid-template-columns: auto minmax(0, 1fr) auto;
    align-items: center;
    /* Fill the row also inside a flex layout, such as the View Layout header. */
    flex-grow: 1;
    min-inline-size: 0;
    container-type: inline-size;
  }

  :host([hidden]) {
    display: none !important;
  }

  :host([theme~='small']) {
    --_title-font-size: var(--_title-font-size-small);
    --_title-font-weight: 550;
  }

  :host([theme~='large']) {
    --_title-font-size: var(--_title-font-size-large);
    --_title-font-weight: 650;
  }

  /* The overline and the other content span all columns, above and below the rest. */
  slot[name='overline'],
  slot:not([name]) {
    display: block;
    grid-column: 1 / -1;
    min-inline-size: 0;
  }

  slot[name='overline'] {
    grid-row: 1;
  }

  :host([has-overline]) slot[name='overline'] {
    padding-block-end: var(--vaadin-gap-s);
  }

  slot:not([name]) {
    grid-row: 4;
  }

  :host([has-content]) slot:not([name]) {
    padding-block-start: var(--_gap);
  }

  slot[name='prefix'],
  slot[name='suffix'] {
    display: flex;
    align-items: center;
    gap: var(--vaadin-gap-s);
    grid-row: 2 / span 2;
  }

  slot[name='prefix'] {
    grid-column: 1;
  }

  slot[name='suffix'] {
    grid-column: 3;
  }

  :host([has-prefix]) slot[name='prefix'] {
    padding-inline-end: var(--_gap);
  }

  :host([has-suffix]) slot[name='suffix'] {
    padding-inline-start: var(--_gap);
  }

  slot[name='title'],
  slot[name='subtitle'] {
    display: block;
    grid-column: 2;
    min-inline-size: 0;
  }

  slot[name='title'] {
    grid-row: 2;
  }

  slot[name='subtitle'] {
    grid-row: 3;
  }

  /* The important declarations override the styles of the heading element and of the theme. */
  ::slotted([slot='title']) {
    color: var(--vaadin-header-layout-title-color, var(--vaadin-text-color)) !important;
    font-size: var(--vaadin-header-layout-title-font-size, var(--_title-font-size)) !important;
    font-weight: var(--vaadin-header-layout-title-font-weight, var(--_title-font-weight, 600)) !important;
    line-height: var(--vaadin-header-layout-title-line-height, 1.125) !important;
    margin: 0 !important;
  }

  ::slotted([slot='subtitle']) {
    color: var(--vaadin-header-layout-subtitle-color, var(--vaadin-text-color-secondary)) !important;
    font-size: var(--vaadin-header-layout-subtitle-font-size, inherit) !important;
    font-weight: var(--vaadin-header-layout-subtitle-font-weight, 450) !important;
    line-height: var(--vaadin-header-layout-subtitle-line-height, inherit) !important;
    margin: 0 !important;
  }

  /* In a narrow layout, the suffix moves below the title and the subtitle. */
  @container (width < 30rem) {
    slot[name='suffix'] {
      grid-column: 2 / -1;
      grid-row: 4;
    }

    slot:not([name]) {
      grid-row: 5;
    }

    :host([has-suffix]) slot[name='suffix'] {
      padding-inline-start: 0;
      padding-block-start: var(--vaadin-gap-s);
    }
  }
`;
