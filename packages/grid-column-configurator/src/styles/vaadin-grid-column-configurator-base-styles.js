/**
 * @license
 * Copyright (c) 2026 - 2026 Vaadin Ltd.
 * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
 */
import '@vaadin/component-base/src/styles/style-props.js';
import { css } from 'lit';

export const gridColumnConfiguratorStyles = css`
  :host {
    --_gap: var(--vaadin-grid-column-configurator-gap, var(--vaadin-gap-s));
    display: flex;
    flex-direction: column;
    gap: var(--_gap);
    box-sizing: border-box;
    width: fit-content;
    max-width: 100%;
    max-height: 100%;
    min-height: 0;
  }

  :host([hidden]) {
    display: none !important;
  }

  [part~='header'] {
    display: flex;
    align-items: center;
    gap: var(--vaadin-gap-xs);
    min-height: var(--vaadin-input-field-height, 2.25rem);
  }

  [part~='title'] {
    flex: 1;
    font-weight: 600;
    white-space: nowrap;
  }

  [part~='header'][hidden],
  [part~='title'][hidden] {
    display: none;
  }

  /* Keep the heading in the accessibility tree while the search field covers it */
  :host([search-expanded]) [part~='title'] {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }

  ::slotted([slot='search-field']) {
    --vaadin-field-default-width: var(--vaadin-input-field-height, 2.25rem);
    flex: none;
    min-width: 0;
    padding: 0;
  }

  /* Keep the button at the end when there is no title */
  ::slotted([slot='sort-button']) {
    margin-inline-start: auto;
  }

  /* Show that the list is sorted, and that the button turns the sorting off */
  ::slotted([slot='sort-button'][aria-pressed='true']) {
    background: var(--vaadin-background-container-strong);
  }

  :host(:not([search-expanded])) ::slotted([slot='search-field']) {
    --vaadin-input-field-background: transparent;
    --vaadin-input-field-border-color: transparent;
  }

  :host([search-expanded]) ::slotted([slot='search-field']) {
    flex: 1 1 0;
  }

  [part~='list'] {
    /* Room for the focus ring of the checkboxes, which the scrolling list would clip */
    --_focus-ring-space: calc(var(--vaadin-focus-ring-width, 2px) + 2px);
    display: flex;
    flex-direction: column;
    gap: var(--_gap);
    flex: 1 1 auto;
    min-height: 0;
    margin: calc(var(--_focus-ring-space) * -1);
    padding: var(--_focus-ring-space);
    scroll-padding-block: var(--_focus-ring-space);
    overflow: auto;
    list-style: none;
    border-top: 1px solid transparent;
  }

  :host([overflow~='top']) [part~='list'] {
    border-top-color: var(
      --vaadin-grid-column-configurator-overflow-indicator-color,
      var(--vaadin-border-color-secondary)
    );
  }

  @media (forced-colors: active) {
    /* Forced colors replace the transparent color of the overflow indicator */
    :host(:not([overflow~='top'])) [part~='list'] {
      border-top-color: Canvas;
    }

    ::slotted([slot='sort-button'][aria-pressed='true']) {
      background: Highlight;
      color: HighlightText;
    }
  }
`;

/**
 * Styles for the column list items, which are rendered in the light DOM.
 * Inserted into the root node of the host, since nested lists cannot be
 * reached with `::slotted()`.
 */
export const gridColumnConfiguratorSlotStyles = css`
  :where(vaadin-grid-column-configurator) > :where(li),
  :where(vaadin-grid-column-configurator) > :where(li) :where(li) {
    display: flex;
    flex-direction: column;
    gap: var(--vaadin-grid-column-configurator-gap, var(--vaadin-gap-s));
  }

  :where(vaadin-grid-column-configurator) > :where(li) :where(ol) {
    display: flex;
    flex-direction: column;
    gap: var(--vaadin-grid-column-configurator-gap, var(--vaadin-gap-s));
    margin: 0;
    padding: 0;
    padding-inline-start: var(
      --vaadin-grid-column-configurator-indent,
      calc(var(--vaadin-checkbox-size, round(1.125em, 2px)) + var(--vaadin-checkbox-gap, var(--vaadin-gap-s)))
    );
    list-style: none;
  }

  :where(vaadin-grid-column-configurator) > :where([slot='search-field']) > :where([slot='prefix']) {
    pointer-events: none;
  }

  :where(vaadin-grid-column-configurator) > :where([slot='search-field']) > :where([slot='prefix']),
  :where(vaadin-grid-column-configurator) > :where([slot='sort-button']) > :where(:not([slot])) {
    display: block;
    flex: none;
    width: var(--vaadin-icon-size, 1lh);
    height: var(--vaadin-icon-size, 1lh);
    background: var(--vaadin-icon-color, currentColor);
    mask: var(--_vaadin-icon-search) 50% / var(--vaadin-icon-visual-size, 100%) no-repeat;
  }

  :where(vaadin-grid-column-configurator) > :where([slot='sort-button']) > :where(:not([slot])) {
    mask-image: var(--_vaadin-icon-sort-alphabetical);
  }

  @media (forced-colors: active) {
    :where(vaadin-grid-column-configurator) > :where([slot='search-field']) > :where([slot='prefix']) {
      background: CanvasText;
    }

    :where(vaadin-grid-column-configurator) > :where([slot='sort-button']) > :where(:not([slot])) {
      background: ButtonText;
    }

    :where(vaadin-grid-column-configurator) > :where([slot='sort-button'][aria-pressed='true']) > :where(:not([slot])) {
      background: HighlightText;
    }
  }
`;
