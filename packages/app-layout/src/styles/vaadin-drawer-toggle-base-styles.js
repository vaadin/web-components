/**
 * @license
 * Copyright (c) 2018 - 2026 Vaadin Ltd.
 * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
 */
import '@vaadin/component-base/src/styles/style-props.js';
import { css } from 'lit';

export const drawerToggle = css`
  [part='icon'] {
    background: currentColor;
    display: block;
    height: var(--vaadin-icon-size, 1lh);
    mask: var(--_vaadin-icon-menu) 50% / var(--vaadin-icon-visual-size, 100%) no-repeat;
    width: var(--vaadin-icon-size, 1lh);
  }

  [hidden] {
    display: none !important;
  }

  /* With the overlay-only variant, the toggle is visible only when the drawer of the App
     Layout around it is an overlay. The App Layout sets the property, and descendants inherit
     it, also inside shadow roots. Without support for style queries, the toggle is visible. */
  @container not style(--vaadin-app-layout-drawer-overlay: true) {
    :host([theme~='overlay-only']) {
      display: none !important;
    }
  }

  @media (forced-colors: active) {
    [part='icon'] {
      background: CanvasText;
    }
  }
`;
