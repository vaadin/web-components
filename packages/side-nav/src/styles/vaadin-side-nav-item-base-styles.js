/**
 * @license
 * Copyright (c) 2023 - 2026 Vaadin Ltd.
 * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
 */
import '@vaadin/component-base/src/styles/style-props.js';
import { css } from 'lit';

export const sideNavItemStyles = css`
  :host([current]) [part='popover-label'] {
    --vaadin-side-nav-item-background: var(--vaadin-background-container);
    --vaadin-side-nav-item-text-color: var(--vaadin-text-color);
  }

  :host(:not([has-children])) {
    gap: 0;
  }

  :host(:not([has-children])) [part='toggle-button'] {
    display: none !important;
  }

  [part='content']:not(:has([href])):has([part='toggle-button']:focus-visible),
  [part='content']:has([href]) [part='toggle-button']:focus-visible,
  [part='popover-label']:focus-visible {
    outline: var(--vaadin-focus-ring-width) solid var(--vaadin-focus-ring-color);
  }

  [part='content']:not(:has([href])) [part='toggle-button']:focus-visible {
    outline: 0;
  }

  [part='children'] {
    --_level: calc(var(--_level-2, 0) + 1);
  }

  [part='children'] ::slotted(*) {
    --_level-2: var(--_level);
  }

  /* Toggle covers the whole item, chevron in the corner */
  :host([mode^='icon']) [part='toggle-button'] {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: end;
    justify-content: end;
    width: auto;
    height: auto;
    margin: 0;
    padding: 0;
    rotate: none !important;
  }

  :host([mode^='icon']) [part='toggle-button']::before {
    width: calc(var(--vaadin-icon-size, 1lh) / 2);
    height: calc(var(--vaadin-icon-size, 1lh) / 2);
    mask-size: 100%;
  }

  [part='popover-label'] {
    display: block;
    margin-bottom: var(--vaadin-gap-xs);
    padding: var(
      --vaadin-side-nav-item-padding,
      var(--vaadin-padding-block-container) var(--vaadin-padding-inline-container)
    );
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: var(--vaadin-side-nav-item-font-size, 1em);
    font-weight: var(--vaadin-side-nav-item-font-weight, 500);
    line-height: var(--vaadin-side-nav-item-line-height, inherit);
    color: var(--vaadin-side-nav-item-text-color, var(--vaadin-text-color-secondary));
    background: var(--vaadin-side-nav-item-background, transparent);
    background-origin: border-box;
    border: var(--vaadin-side-nav-item-border-width, 0) solid var(--vaadin-side-nav-item-border-color, transparent);
    border-radius: var(--vaadin-side-nav-item-border-radius, var(--vaadin-radius-m));
  }

  [part='popover-label']:any-link {
    text-decoration: none;
    cursor: var(--vaadin-clickable-cursor);
  }

  [part='popover-label']:not(:any-link) {
    font-size: 0.875em;
    font-weight: 600;
    line-height: 1.25;
    color: var(--vaadin-text-color);
  }

  vaadin-popover {
    --vaadin-popover-padding: var(--vaadin-gap-s);
  }

  [part='popover-label']:any-link + [part='children']::before {
    content: '';
    display: block;
    height: 1px;
    background: var(--vaadin-border-color-secondary);
    margin-inline: calc(var(--vaadin-gap-s) * -1);
    margin-top: var(--vaadin-gap-xs);
    margin-bottom: calc(
      var(--vaadin-gap-xs) + (var(--vaadin-gap-xs) - var(--vaadin-side-nav-items-gap, var(--vaadin-gap-s)))
    );
  }

  /* Child items in the popover start a new hierarchy */
  :host([mode^='icon']) [part='children'] {
    --_level: 0;
    --_icon-indent: 0;
    --_icon-indent-2: 0;
  }

  @media (forced-colors: active) {
    :host([disabled]) [part='toggle-button']::before {
      background: GrayText !important;
    }
  }
`;
