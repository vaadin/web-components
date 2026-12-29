/**
 * @license
 * Copyright (c) 2026 - 2026 Vaadin Ltd.
 * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
 */
import '@vaadin/component-base/src/styles/style-props.js';
import { css } from 'lit';

export const appSidebarRailToggleStyles = css`
  :host {
    --_side-nav-item-background: var(--vaadin-side-nav-item-background);
    --_side-nav-item-border-color: var(--vaadin-side-nav-item-border-color);
    --_side-nav-item-border-radius: var(--vaadin-side-nav-item-border-radius);
    --_side-nav-item-border-width: var(--vaadin-side-nav-item-border-width);
    --_side-nav-item-font-size: var(--vaadin-side-nav-item-font-size);
    --_side-nav-item-font-weight: var(--vaadin-side-nav-item-font-weight);
    --_side-nav-item-gap: var(--vaadin-side-nav-item-gap);
    --_side-nav-item-line-height: var(--vaadin-side-nav-item-line-height);
    --_side-nav-item-padding: var(--vaadin-side-nav-item-padding);
    --_side-nav-item-text-color: var(--vaadin-side-nav-item-text-color);
  }

  /* Own properties take priority and fall back to the side nav item ones */
  [part~='content'] {
    --vaadin-side-nav-item-background: var(
      --vaadin-app-sidebar-rail-toggle-background,
      var(--_side-nav-item-background)
    );
    --vaadin-side-nav-item-border-color: var(
      --vaadin-app-sidebar-rail-toggle-border-color,
      var(--_side-nav-item-border-color)
    );
    --vaadin-side-nav-item-border-radius: var(
      --vaadin-app-sidebar-rail-toggle-border-radius,
      var(--_side-nav-item-border-radius)
    );
    --vaadin-side-nav-item-border-width: var(
      --vaadin-app-sidebar-rail-toggle-border-width,
      var(--_side-nav-item-border-width)
    );
    --vaadin-side-nav-item-font-size: var(--vaadin-app-sidebar-rail-toggle-font-size, var(--_side-nav-item-font-size));
    --vaadin-side-nav-item-font-weight: var(
      --vaadin-app-sidebar-rail-toggle-font-weight,
      var(--_side-nav-item-font-weight)
    );
    --vaadin-side-nav-item-gap: var(--vaadin-app-sidebar-rail-toggle-gap, var(--_side-nav-item-gap));
    --vaadin-side-nav-item-line-height: var(
      --vaadin-app-sidebar-rail-toggle-line-height,
      var(--_side-nav-item-line-height)
    );
    --vaadin-side-nav-item-padding: var(--vaadin-app-sidebar-rail-toggle-padding, var(--_side-nav-item-padding));
    --vaadin-side-nav-item-text-color: var(
      --vaadin-app-sidebar-rail-toggle-text-color,
      var(--_side-nav-item-text-color)
    );
  }

  /* The toggle always has an icon, so it needs no placeholder */
  #button::before {
    content: none;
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
    [part~='icon'] {
      background: CanvasText;
    }
  }
`;
