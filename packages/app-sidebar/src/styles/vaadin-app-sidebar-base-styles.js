/**
 * @license
 * Copyright (c) 2026 - 2026 Vaadin Ltd.
 * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
 */
import '@vaadin/component-base/src/styles/style-props.js';
import { css } from 'lit';

export const appSidebarStyles = css`
  :host {
    display: flex;
    flex-direction: column;
    box-sizing: border-box;
    height: 100%;
    overflow-y: auto;
    scrollbar-width: thin;
  }

  :host([hidden]) {
    display: none !important;
  }

  :host(:not([has-header])) [part~='header'],
  :host(:not([has-footer])) [part~='footer'] {
    display: none;
  }

  /* With a header or footer, this spacing is part of its padding, so that the scrolled content does not show in it */
  :host(:not([has-header])) {
    padding-top: var(--vaadin-padding-s);
  }

  :host(:not([has-footer])) {
    padding-bottom: var(--vaadin-padding-s);
  }

  [part~='header'],
  [part~='footer'] {
    position: sticky;
    z-index: 1;
    background: var(--vaadin-background-color);
  }

  [part~='header'] {
    top: 0;
    padding: var(
      --vaadin-app-sidebar-header-padding,
      calc(var(--vaadin-padding-s) * 2) var(--vaadin-padding-s) var(--vaadin-padding-s)
    );
    border-bottom: var(--vaadin-app-sidebar-divider-width, 1px) solid transparent;
  }

  [part~='footer'] {
    bottom: 0;
    padding: var(
      --vaadin-app-sidebar-footer-padding,
      var(--vaadin-padding-s) var(--vaadin-padding-s) calc(var(--vaadin-padding-s) * 2)
    );
    border-top: var(--vaadin-app-sidebar-divider-width, 1px) solid transparent;
  }

  #content {
    flex: 1;
    box-sizing: border-box;
    padding: var(--vaadin-app-sidebar-content-padding, var(--vaadin-padding-s));
  }

  :host([overflow~='top']) [part~='header'] {
    border-bottom-color: var(--vaadin-app-sidebar-divider-color, var(--vaadin-border-color-secondary));
  }

  :host([overflow~='bottom']) [part~='footer'] {
    border-top-color: var(--vaadin-app-sidebar-divider-color, var(--vaadin-border-color-secondary));
  }
`;
