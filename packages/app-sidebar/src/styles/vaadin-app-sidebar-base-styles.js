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
  }

  :host([hidden]) {
    display: none !important;
  }

  :host(:not([has-header])) [part~='header'],
  :host(:not([has-footer])) [part~='footer'] {
    display: none;
  }

  :host(:not([has-header])) {
    padding-top: var(--vaadin-padding-s);
  }

  :host(:not([has-footer])) {
    padding-bottom: var(--vaadin-padding-s);
  }

  [part~='header'],
  [part~='footer'] {
    z-index: 1;
  }

  [part~='header'] {
    padding: var(
      --vaadin-app-sidebar-header-padding,
      calc(var(--vaadin-padding-s) * 2) var(--vaadin-padding-s) var(--vaadin-padding-s)
    );
    border-bottom: var(--vaadin-app-sidebar-divider-width, 1px) solid transparent;
  }

  [part~='footer'] {
    padding: var(
      --vaadin-app-sidebar-footer-padding,
      var(--vaadin-padding-s) var(--vaadin-padding-s) calc(var(--vaadin-padding-s) * 2)
    );
    border-top: var(--vaadin-app-sidebar-divider-width, 1px) solid transparent;
  }

  #content {
    flex: 1;
    min-height: 0;
    box-sizing: border-box;
    overflow-y: auto;
    scrollbar-width: thin;
    padding: var(--vaadin-app-sidebar-content-padding, var(--vaadin-padding-s));

    /* Extend under the header and footer, so that the scrollbar spans the whole sidebar */
    margin-block: calc(var(--_header-height) * -1) calc(var(--_footer-height) * -1);
    scroll-padding-block: var(--_header-height) var(--_footer-height);

    /* Hide the content under the header and footer. The second layer keeps the scrollbar visible. */
    mask-image: linear-gradient(#000, #000), linear-gradient(#000, #000);
    mask-repeat: no-repeat;
    mask-position:
      0 var(--_header-height),
      100% 0;
    mask-size:
      100% calc(100% - var(--_header-height) - var(--_footer-height)),
      12px 100%;
  }

  :host([dir='rtl']) #content {
    mask-position:
      0 var(--_header-height),
      0 0;
  }

  #content::before,
  #content::after {
    content: '';
    display: block;
  }

  #content::before {
    height: var(--_header-height);
  }

  #content::after {
    height: var(--_footer-height);
  }

  :host([overflow~='top']) [part~='header'] {
    border-bottom-color: var(--vaadin-app-sidebar-divider-color, var(--vaadin-border-color-secondary));
  }

  :host([overflow~='bottom']) [part~='footer'] {
    border-top-color: var(--vaadin-app-sidebar-divider-color, var(--vaadin-border-color-secondary));
  }
`;
