/**
 * @license
 * Copyright (c) 2000 - 2026 Vaadin Ltd.
 * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
 */
import '@vaadin/component-base/src/styles/style-props.js';
import { css } from 'lit';

export const navRailStyles = css`
  :host {
    /* Containing block of the docked panel */
    position: relative;
    display: flex;
    flex-direction: column;
    flex: 1;
    box-sizing: border-box;
    height: 100%;
    min-height: 0;
    padding: var(--vaadin-padding-s) var(--vaadin-padding-xs);
    gap: var(--vaadin-gap-s);
    -webkit-tap-highlight-color: transparent;
  }

  :host([hidden]) {
    display: none !important;
  }

  /* Never transition this padding: app-layout freezes the drawer offset during slotted transitions */
  :host([docked]) {
    padding-inline-end: calc(var(--vaadin-padding-xs) + var(--vaadin-nav-rail-panel-width, 16rem));
  }

  [part~='start'] {
    display: flex;
    flex-direction: column;
    align-items: center;
    flex: none;
    padding-block: var(--vaadin-padding-s);
  }

  :host(:not([has-start])) [part~='start'] {
    display: none;
  }

  [part~='items'] {
    display: flex;
    flex-direction: column;
    align-items: center;
    flex: 1;
    min-height: 0;
    gap: var(--vaadin-gap-xs);
    padding: var(--vaadin-focus-ring-width);
    overflow: hidden auto;
  }

  [part~='spacer'] {
    flex: 1 1 0;
  }
`;
