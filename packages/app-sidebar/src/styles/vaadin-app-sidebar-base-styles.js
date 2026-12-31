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

  [part~='header'],
  [part~='content'],
  [part~='footer'] {
    display: flex;
    flex-direction: column;
  }

  :host(:not([has-logo], [has-title], [has-header])) [part~='header'],
  :host(:not([has-logo], [has-title])) [part~='brand'],
  :host(:not([has-footer])) [part~='footer'] {
    display: none;
  }

  [part~='header'] {
    gap: var(--vaadin-app-sidebar-header-gap, var(--vaadin-gap-m));
    padding: var(--vaadin-app-sidebar-header-padding, var(--vaadin-padding-s));
  }

  [part~='content'] {
    gap: var(--vaadin-app-sidebar-content-gap, var(--vaadin-side-nav-items-gap, var(--vaadin-gap-s)));
  }

  [part~='footer'] {
    gap: var(--vaadin-app-sidebar-footer-gap, var(--vaadin-side-nav-items-gap, var(--vaadin-gap-s)));
    padding: var(--vaadin-app-sidebar-footer-padding, var(--vaadin-padding-s));
  }

  @layer {
    [part~='brand'] {
      padding: var(--vaadin-side-nav-item-padding, 0 var(--vaadin-padding-inline-container));
      padding-block: 0;
    }
  }

  [part~='brand'] {
    --_icon-size: var(--vaadin-icon-size, 1lh);
    --_logo-size: var(--vaadin-app-sidebar-logo-size, calc(var(--_icon-size) * 1.4));
    display: flex;
    align-items: center;
    gap: var(--vaadin-app-sidebar-brand-gap, var(--vaadin-side-nav-item-gap, var(--vaadin-gap-s)));
    padding: var(--vaadin-app-sidebar-brand-padding, revert-layer);
    border-inline: var(--vaadin-side-nav-item-border-width, 0) solid transparent;
  }

  ::slotted([slot='logo']) {
    flex: none;
    width: var(--_logo-size);
    height: var(--_logo-size);
    object-fit: contain;
    margin-inline-start: calc((var(--_icon-size) - var(--_logo-size)) / 2);
  }

  ::slotted([slot='title']) {
    font-size: var(--vaadin-app-sidebar-title-font-size, 1.125em);
    font-weight: var(--vaadin-app-sidebar-title-font-weight, 600);
  }

  slot.sr-only {
    display: block;
  }

  :host([rail][rail-mode='icon-only'][has-title]:not([has-logo])) [part~='brand'],
  :host([rail][rail-mode='icon-only'][has-title]:not([has-logo], [has-header])) [part~='header'] {
    display: contents;
  }

  :host([rail]) [part~='brand'] {
    flex-direction: column;
    align-self: stretch;
  }

  :host([rail]) ::slotted([slot='title']) {
    align-self: stretch;
    /* The title wraps to the rail width instead of making the rail wider */
    contain: inline-size;
    text-align: center;
  }

  :host([rail]) ::slotted([slot='logo']) {
    margin-inline: calc((var(--_icon-size) - var(--_logo-size)) / 2);
  }

  :host([rail]) :is([part~='header'], [part~='content'], [part~='footer']) {
    align-items: center;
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

  #content ::slotted(*) {
    flex-shrink: 0;
  }

  :host([overflow~='top']) #content {
    border-top-color: var(--vaadin-app-sidebar-divider-color, var(--vaadin-border-color-secondary));
  }

  :host([overflow~='bottom']) #content {
    border-bottom-color: var(--vaadin-app-sidebar-divider-color, var(--vaadin-border-color-secondary));
  }
`;

export const appSidebarSlotStyles = css`
  vaadin-app-sidebar:where([rail]) > vaadin-side-nav:where(:has(> [slot='label'])) {
    &:where(:not([slot]) ~ :not([slot]), [slot='footer'] ~ [slot='footer'])::before {
      content: '';
      margin: var(--vaadin-gap-s) var(--vaadin-padding-s);
      border-top: var(--vaadin-app-sidebar-divider-width, 1px) solid
        var(--vaadin-app-sidebar-divider-color, var(--vaadin-divider-color, var(--vaadin-border-color-secondary)));
    }
  }
`;
