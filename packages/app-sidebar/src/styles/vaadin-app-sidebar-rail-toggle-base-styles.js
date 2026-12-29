/**
 * @license
 * Copyright (c) 2026 - 2026 Vaadin Ltd.
 * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
 */
import '@vaadin/component-base/src/styles/style-props.js';
import { css } from 'lit';

export const appSidebarRailToggleStyles = css`
  :host {
    display: flex;
    flex-direction: column;
    min-width: 0;
    max-width: 100%;
    -webkit-tap-highlight-color: transparent;
  }

  :host([hidden]) {
    display: none !important;
  }

  [part~='button'] {
    appearance: none;
    box-sizing: border-box;
    display: flex;
    align-items: center;
    margin: 0;
    padding: var(
      --vaadin-app-sidebar-rail-toggle-padding,
      var(--vaadin-side-nav-item-padding, var(--vaadin-padding-block-container) var(--vaadin-padding-inline-container))
    );
    gap: var(--vaadin-app-sidebar-rail-toggle-gap, var(--vaadin-side-nav-item-gap, var(--vaadin-gap-s)));
    font: inherit;
    font-size: var(--vaadin-app-sidebar-rail-toggle-font-size, var(--vaadin-side-nav-item-font-size, 1em));
    font-weight: var(--vaadin-app-sidebar-rail-toggle-font-weight, var(--vaadin-side-nav-item-font-weight, 500));
    line-height: var(--vaadin-app-sidebar-rail-toggle-line-height, var(--vaadin-side-nav-item-line-height, inherit));
    text-align: inherit;
    color: var(
      --vaadin-app-sidebar-rail-toggle-text-color,
      var(--vaadin-side-nav-item-text-color, var(--vaadin-text-color-secondary))
    );
    background: var(--vaadin-app-sidebar-rail-toggle-background, var(--vaadin-side-nav-item-background, transparent));
    background-origin: border-box;
    border: var(--vaadin-app-sidebar-rail-toggle-border-width, var(--vaadin-side-nav-item-border-width, 0)) solid
      var(--vaadin-app-sidebar-rail-toggle-border-color, var(--vaadin-side-nav-item-border-color, transparent));
    border-radius: var(
      --vaadin-app-sidebar-rail-toggle-border-radius,
      var(--vaadin-side-nav-item-border-radius, var(--vaadin-radius-m))
    );
    cursor: var(--vaadin-clickable-cursor);
    touch-action: manipulation;
  }

  [part~='button']:focus-visible {
    outline: var(--vaadin-focus-ring-width) solid var(--vaadin-focus-ring-color);
  }

  [part~='label'] {
    flex: auto;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    /* Don't clip ascenders or descenders */
    padding-block: 0.25em;
    margin-block: -0.25em;
  }

  :host([rail][rail-mode='icon-only']) [part~='button'] {
    gap: 0;
  }

  :host([rail][rail-mode='icon-only']) [part~='label'] {
    flex: none;
    max-width: 0;
    white-space: nowrap;
  }

  :host([rail][rail-mode='icon-on-top']) [part~='button'] {
    flex-direction: column;
    width: 4.5rem;
    padding: var(
      --vaadin-app-sidebar-rail-toggle-padding,
      var(--vaadin-side-nav-item-padding, var(--vaadin-padding-xs) 0.125rem)
    );
    gap: var(--vaadin-app-sidebar-rail-toggle-gap, var(--vaadin-side-nav-item-gap, 0.125rem));
  }

  :host([rail][rail-mode='icon-on-top']) [part~='label'] {
    width: 100%;
    font-size: 0.8em;
    line-height: var(--vaadin-app-sidebar-rail-toggle-line-height, var(--vaadin-side-nav-item-line-height, 1.3));
    text-align: center;
  }

  [part~='icon'] {
    flex: none;
    width: var(--vaadin-icon-size, 1lh);
    height: var(--vaadin-icon-size, 1lh);
    background: currentColor;
    mask: var(--_vaadin-icon-panel-close) 50% / var(--vaadin-icon-visual-size, 100%) no-repeat;
  }

  :host([rail]) [part~='icon'] {
    mask-image: var(--_vaadin-icon-panel-open);
  }

  :host([dir='rtl']) [part~='icon'] {
    scale: -1 1;
  }

  @media (forced-colors: active) {
    [part~='button'] {
      border: 1px solid Canvas !important;
    }

    [part~='icon'] {
      background: CanvasText;
    }
  }
`;
