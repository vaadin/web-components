/**
 * @license
 * Copyright (c) 2000 - 2026 Vaadin Ltd.
 * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
 */
import '@vaadin/component-base/src/styles/style-props.js';
import { css } from 'lit';
import { screenReaderOnly } from '@vaadin/a11y-base/src/styles/sr-only-styles.js';

const navRailItem = css`
  :host {
    /* Link and toggle share one grid cell. No position here: the docked panel uses the rail as containing block */
    display: grid;
    flex: none;
    --_icon-pin: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/></svg>');
    --_icon-unpin: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m11 17-5-5 5-5"/><path d="m18 17-5-5 5-5"/></svg>');
  }

  :host([hidden]),
  [hidden] {
    display: none !important;
  }

  button {
    appearance: none;
    margin: 0;
    padding: 0;
    border: 0;
    background: transparent;
    color: inherit;
    font: inherit;
    cursor: var(--vaadin-clickable-cursor);
    outline: 0;
  }

  button:focus-visible {
    outline: var(--vaadin-focus-ring-width) solid var(--vaadin-focus-ring-color);
  }

  [part~='link'] {
    grid-area: 1 / 1;
    /* Containing block of the suffix dot */
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
    width: var(--vaadin-nav-rail-item-width, 2.5rem);
    height: var(--vaadin-nav-rail-item-height, 2.5rem);
    border-radius: var(--vaadin-radius-m);
    color: var(--vaadin-text-color-secondary);
    text-decoration: none;
    cursor: var(--vaadin-clickable-cursor);
    outline: 0;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
  }

  [part~='link']:focus-visible {
    outline: var(--vaadin-focus-ring-width) solid var(--vaadin-focus-ring-color);
  }

  /* The label is hidden: a badge becomes a dot, its text stays in the link name */
  slot[name='suffix']::slotted(*) {
    position: absolute;
    top: 0.375rem;
    inset-inline-end: 0.375rem;
    min-width: 0;
    width: 0.5rem;
    height: 0.5rem;
    --vaadin-badge-font-size: 0;
    --vaadin-badge-padding: 0;
    --vaadin-badge-border-width: 0px;
    --vaadin-badge-background: currentColor;
  }

  :host([current]) [part~='link'] {
    background: var(--vaadin-background-container);
    color: var(--vaadin-text-color);
  }

  @media (any-hover: hover) {
    [part~='link']:hover {
      color: var(--vaadin-text-color);
    }
  }

  /* Small triangle in the corner of the link */
  [part~='toggle'] {
    grid-area: 1 / 1;
    place-self: end end;
    display: flex;
    align-items: end;
    justify-content: end;
    width: 0.875rem;
    height: 0.875rem;
    border-radius: var(--vaadin-radius-s);
    color: var(--vaadin-text-color-secondary);
  }

  [part~='toggle']::before {
    content: '';
    width: 0.3125rem;
    height: 0.5rem;
    margin: 0.1875rem;
    background: currentColor;
    clip-path: polygon(0 0, 100% 50%, 0 100%);
  }

  [part~='panel'] {
    position: absolute;
    inset-block: 0;
    inset-inline-end: 0;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    gap: var(--vaadin-gap-s);
    width: var(--vaadin-nav-rail-panel-width, 16rem);
    padding: var(--vaadin-padding-s);
    overflow: auto;
    overscroll-behavior: contain;
    color: var(--vaadin-text-color);
    border-inline-start: 1px solid var(--vaadin-border-color-secondary);
    white-space: normal;
  }

  /* Overlay: same element in the top layer, next to the rail */
  [part~='panel'][popover] {
    inset: var(--_vaadin-nav-rail-overlay-top, 0) auto auto var(--_vaadin-nav-rail-overlay-start, 0);
    position: fixed;
    height: var(--_vaadin-nav-rail-overlay-height, 100vh);
    margin: 0;
    border: 0;
    border-radius: var(--vaadin-radius-l);
    background: var(--vaadin-overlay-background, var(--vaadin-background-color));
    box-shadow: var(--vaadin-overlay-shadow, 0 8px 24px -4px rgba(0, 0, 0, 0.3));
  }

  [part~='panel'][popover]:not(:popover-open) {
    display: none;
  }

  slot[name='panel']::slotted(vaadin-button) {
    align-self: start;
  }

  [part~='panel-header'] {
    display: flex;
    align-items: center;
    gap: var(--vaadin-gap-s);
    padding-inline-start: var(--vaadin-padding-s);
    font-weight: 600;
  }

  [part~='panel-label'] {
    flex: 1;
  }

  [part~='pin'] {
    display: flex;
    align-items: center;
    justify-content: center;
    flex: none;
    width: 2rem;
    height: 2rem;
    border-radius: var(--vaadin-radius-m);
    color: var(--vaadin-text-color-secondary);
  }

  [part~='pin']::before {
    content: '';
    width: var(--vaadin-icon-size, 1lh);
    height: var(--vaadin-icon-size, 1lh);
    background: currentColor;
    mask: var(--_icon-pin) 50% / var(--vaadin-icon-visual-size, 100%) no-repeat;
  }

  [part~='pin'][aria-pressed='true']::before {
    mask-image: var(--_icon-unpin);
  }

  @media (any-hover: hover) {
    [part~='pin']:hover {
      color: var(--vaadin-text-color);
    }
  }

  @media (forced-colors: active) {
    :host([current]) [part~='link'] {
      color: Highlight;
    }

    [part~='toggle']::before,
    [part~='pin']::before {
      background: CanvasText;
    }

    [part~='panel'][popover] {
      border: 1px solid CanvasText;
    }
  }
`;

export const navRailItemStyles = [screenReaderOnly, navRailItem];
