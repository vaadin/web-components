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
    padding-block: var(--vaadin-padding-s);
  }

  :host([hidden]) {
    display: none !important;
  }

  :host(:not([has-header])) [part~='header'],
  :host(:not([has-footer])) [part~='footer'] {
    display: none;
  }

  [part~='header'] {
    padding: var(--vaadin-app-sidebar-header-padding, var(--vaadin-padding-s));
  }

  [part~='footer'] {
    padding: var(--vaadin-app-sidebar-footer-padding, var(--vaadin-padding-s));
  }

  [part~='brand'] {
    --_icon-size: var(--vaadin-icon-size, 1lh);
    --_logo-size: calc(var(--_icon-size) * 1.4);
    --_logo-overflow: calc((var(--_logo-size) - var(--_icon-size)) / 2);
    display: flex;
    align-items: center;
    gap: var(
      --vaadin-app-sidebar-brand-gap,
      calc(var(--vaadin-side-nav-item-gap, var(--vaadin-gap-s)) + var(--_logo-overflow))
    );
    padding: var(
      --vaadin-app-sidebar-brand-padding-inline,
      var(--vaadin-side-nav-item-padding, 0 var(--vaadin-padding-inline-container))
    );
    padding-block: 0;
  }

  /* Takes the space of a side nav item icon, the logo overflows it by --_logo-overflow on all sides */
  #logo {
    display: flex;
    flex: none;
    align-items: center;
    justify-content: center;
    width: var(--_icon-size);
    height: var(--_icon-size);
  }

  #logo[hidden] {
    display: none;
  }

  ::slotted([slot='logo']) {
    flex: none;
    width: var(--_logo-size);
    height: var(--_logo-size);
  }

  #content {
    flex: 1;
    min-height: 0;
    box-sizing: border-box;
    overflow-y: auto;
    scrollbar-width: thin;
    padding: var(--vaadin-app-sidebar-content-padding, var(--vaadin-padding-s));
    border-block: var(--vaadin-app-sidebar-divider-width, 1px) solid transparent;
  }

  :host([overflow~='top']) #content {
    border-top-color: var(--vaadin-app-sidebar-divider-color, var(--vaadin-border-color-secondary));
  }

  :host([overflow~='bottom']) #content {
    border-bottom-color: var(--vaadin-app-sidebar-divider-color, var(--vaadin-border-color-secondary));
  }
`;
