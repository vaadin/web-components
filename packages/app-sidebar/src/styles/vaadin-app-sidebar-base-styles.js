/**
 * @license
 * Copyright (c) 2026 - 2026 Vaadin Ltd.
 * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
 */
import { css } from 'lit';

export const appSidebarStyles = css`
  :host {
    display: flex;
    flex-direction: column;
    box-sizing: border-box;
    height: 100%;
    padding-block: var(--vaadin-padding-s);
  }

  :host([hidden]) {
    display: none !important;
  }

  :host(:not([has-header])) [part~='header'] {
    display: none;
  }

  [part~='header'],
  [part~='footer'] {
    padding-inline: var(--vaadin-padding-s);
  }

  :host([has-header]) [part~='header'],
  :host([has-footer]) [part~='footer'] {
    padding-block: var(--vaadin-padding-m);
  }

  [part~='content'] {
    flex: 1;
    scrollbar-width: thin;
    --vaadin-scroller-padding-block: var(--vaadin-padding-s);
    --vaadin-scroller-padding-inline: var(--vaadin-padding-s);
    /* Show dividers at the edges where content overflows */
    --vaadin-scroller-overflow-indicator-top-opacity: 1;
    --vaadin-scroller-overflow-indicator-bottom-opacity: 1;
  }
`;
