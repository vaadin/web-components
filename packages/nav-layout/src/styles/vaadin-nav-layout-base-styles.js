/**
 * @license
 * Copyright (c) 2000 - 2026 Vaadin Ltd.
 * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
 */
import '@vaadin/component-base/src/styles/style-props.js';
import { css } from 'lit';

export const navLayoutStyles = css`
  :host {
    display: flex;
    flex-direction: column;
    box-sizing: border-box;
    min-width: 0;
    min-height: 0;
    height: 100%;
    flex: 1;
    overflow: clip;
    white-space: nowrap;
  }

  :host([orientation='horizontal']) {
    flex-direction: row;
    align-items: center;
    margin: calc(var(--vaadin-padding-s) * -1);
  }

  :host([orientation='horizontal']) [part='content'] {
    scrollbar-width: none;
  }

  :host([hidden]) {
    display: none !important;
  }

  [part='start'],
  [part='end'] {
    flex: none;
    display: none;
    flex-direction: inherit;
    align-items: inherit;
    padding: var(--vaadin-padding-s);
    gap: var(--vaadin-gap-xs);
  }

  [part='content'] {
    flex: 1;
    min-height: 0;
    min-width: 0;
    --vaadin-scroller-padding-inline: var(--vaadin-padding-s);
    --vaadin-scroller-padding-block: var(--vaadin-padding-s);
  }

  :host([has-start]) [part='start'] {
    display: flex;
  }

  :host([has-start]) [part='content'] {
    --vaadin-scroller-overflow-indicator-top-opacity: 1;
  }

  :host([has-end]) [part='end'] {
    display: flex;
  }

  :host([has-end]) [part='content'] {
    --vaadin-scroller-overflow-indicator-bottom-opacity: 1;
  }

  slot:is([name='start'], [name='end'])::slotted(vaadin-button) {
    justify-content: start;
    text-align: start;
    --vaadin-button-text-color: var(--vaadin-text-color-secondary);
    --vaadin-button-label-flex: auto;
  }
`;

/* The internal side-nav slot styles land in the nav-layout shadow root and miss the items */
export const navLayoutSlotStyles = css`
  :where(vaadin-nav-layout:has(> vaadin-side-nav-item > vaadin-icon[slot='prefix'])) {
    --_icon-indent: 1;
  }

  :where(vaadin-side-nav-item:has(> vaadin-side-nav-item[slot='children'] > vaadin-icon[slot='prefix']))::part(
    children
  ) {
    --_icon-indent: calc(var(--_icon-indent-2, 0) + 1);
  }

  :where(vaadin-side-nav-item:has(> vaadin-icon[slot='prefix']))::part(content) {
    --_icon-indent: calc(var(--_icon-indent-2) - 1);
  }

  :where(
    vaadin-side-nav-item:has(> vaadin-icon[slot='prefix']):has(> vaadin-side-nav-item > vaadin-icon[slot='prefix'])
  )::part(children) {
    --_level: var(--_level-2, 0);
  }
`;
