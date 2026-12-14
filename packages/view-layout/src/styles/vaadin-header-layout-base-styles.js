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
    /* The themes set the default title font sizes, full and shrunk. */
    --_default-title-font-size: 1.5rem;
    --_compact-title-font-size: 1.125rem;
    --_full-title-font-size: var(--vaadin-header-layout-title-font-size, var(--_default-title-font-size));
    --_title-font-size: var(--_full-title-font-size);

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

  slot[name='prefix'],
  slot[name='suffix'] {
    display: flex;
    align-items: center;
    gap: var(--vaadin-gap-s);
    grid-row: 1 / span 3;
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
  slot:not([name]),
  slot[name='subtitle'] {
    display: block;
    grid-column: 2;
    min-inline-size: 0;
  }

  slot[name='title'] {
    grid-row: 1;
  }

  slot:not([name]) {
    grid-row: 2;
  }

  slot[name='subtitle'] {
    grid-row: 3;
  }

  /* The important declarations override the styles of the heading element and of the theme. */
  ::slotted([slot='title']),
  ::slotted(.header-layout-title:not([slot])) {
    color: var(--vaadin-header-layout-title-color, var(--vaadin-text-color)) !important;
    font-size: var(--_title-font-size) !important;
    font-weight: var(--vaadin-header-layout-title-font-weight, 600) !important;
    line-height: var(--vaadin-header-layout-title-line-height, 1.25) !important;
    margin: 0 !important;
  }

  ::slotted([slot='subtitle']) {
    color: var(--vaadin-header-layout-subtitle-color, var(--vaadin-text-color-secondary)) !important;
    font-size: var(--vaadin-header-layout-subtitle-font-size, inherit) !important;
    font-weight: var(--vaadin-header-layout-subtitle-font-weight, 400) !important;
    line-height: var(--vaadin-header-layout-subtitle-line-height, inherit) !important;
    margin: 0 !important;
  }

  /* In a narrow layout, the suffix moves below the other content. */
  @container (width < 30rem) {
    slot[name='suffix'] {
      grid-column: 2 / -1;
      grid-row: 4;
    }

    :host([has-suffix]) slot[name='suffix'] {
      padding-inline-start: 0;
      padding-block-start: var(--vaadin-gap-s);
    }
  }

  /* In the View Layout header, the title gets smaller and the subtitle collapses as
     content scrolls under the header. */
  :host(.view-layout-header-shrink) {
    --_progress: var(--vaadin-view-layout-header-progress, 0);
    --_title-font-size: calc(
      var(--_full-title-font-size) + (var(--_compact-title-font-size) - var(--_full-title-font-size)) * var(--_progress)
    );
  }

  /* The slot uses the subtitle text size, so that 1lh is the height of a subtitle line. */
  :host(.view-layout-header-shrink) slot[name='subtitle'] {
    font-size: var(--vaadin-header-layout-subtitle-font-size, inherit);
    line-height: var(--vaadin-header-layout-subtitle-line-height, inherit);
    max-block-size: calc((1 - var(--_progress)) * 1lh);
    opacity: calc(1 - var(--_progress));
    overflow: clip;
  }
`;
