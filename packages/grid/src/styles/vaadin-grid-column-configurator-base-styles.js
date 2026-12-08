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

  /* Keeps the button at the end when there is no title */
  ::slotted([slot='sort-button']) {
    margin-inline-start: auto;
  }

  :host(:not([search-expanded])) ::slotted([slot='search-field']) {
    --vaadin-input-field-background: transparent;
    --vaadin-input-field-border-color: transparent;
  }

  :host([search-expanded]) ::slotted([slot='search-field']) {
    flex: 1 1 0;
  }

  [part~='list'] {
    display: flex;
    flex-direction: column;
    gap: var(--_gap);
    flex: 1 1 auto;
    min-height: 0;
    margin: 0;
    padding: 0;
    overflow: auto;
    list-style: none;
    border-top: 1px solid transparent;
  }

  :host([overflow~='top']) [part~='list'] {
    border-top-color: var(--vaadin-grid-column-configurator-divider-color, var(--vaadin-border-color-secondary));
  }
`;

/**
 * Styles for the light DOM list items. Inserted into the root node of the
 * host, since nested lists are not reachable with `::slotted()`.
 */
export const gridColumnConfiguratorSlotStyles = css`
  :where(vaadin-grid-column-configurator) :where(li) {
    display: flex;
    flex-direction: column;
    gap: var(--vaadin-grid-column-configurator-gap, var(--vaadin-gap-s));
  }

  :where(vaadin-grid-column-configurator) :where(li > div) {
    display: flex;
    align-items: center;
    gap: var(--vaadin-gap-s);
  }

  :where(vaadin-grid-column-configurator) :where(li > div > vaadin-checkbox) {
    flex: 1;
  }

  :where(vaadin-grid-column-configurator) :where(li > div > vaadin-button) {
    flex: none;
    margin-block: calc(var(--vaadin-padding-block-container) * -1);
  }

  :where(vaadin-grid-column-configurator) :where(li > ol) {
    display: flex;
    flex-direction: column;
    gap: var(--vaadin-grid-column-configurator-gap, var(--vaadin-gap-s));
    margin: 0;
    padding: 0;
    padding-inline-start: calc(
      var(--vaadin-checkbox-size, round(1.125em, 2px)) + var(--vaadin-checkbox-gap, var(--vaadin-gap-s))
    );
  }

  :where(vaadin-grid-column-configurator) > :where([slot='search-field']) > :where([slot='prefix']) {
    pointer-events: none;
  }
`;
