/**
 * @license
 * Copyright (c) 2023 - 2026 Vaadin Ltd.
 * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
 */
import '@vaadin/component-base/src/styles/style-props.js';
import { css } from 'lit';
import { screenReaderOnly } from '@vaadin/a11y-base/src/styles/sr-only-styles.js';
import { sharedStyles } from './vaadin-side-nav-shared-base-styles.js';

const sideNavItem = css`
  [part='content'] {
    display: flex;
    align-items: center;
    min-width: 0;
    max-width: 100%;
    padding: var(
      --vaadin-side-nav-item-padding,
      var(--vaadin-padding-block-container) var(--vaadin-padding-inline-container)
    );
    --_gap: var(--vaadin-side-nav-item-gap, var(--vaadin-gap-s));
    gap: var(--_gap);
    font-size: var(--vaadin-side-nav-item-font-size, 1em);
    font-weight: var(--vaadin-side-nav-item-font-weight, 500);
    line-height: var(--vaadin-side-nav-item-line-height, inherit);
    color: var(--vaadin-side-nav-item-text-color, var(--vaadin-text-color-secondary));
    background: var(--vaadin-side-nav-item-background, transparent);
    background-origin: border-box;
    border: var(--vaadin-side-nav-item-border-width, 0) solid var(--vaadin-side-nav-item-border-color, transparent);
    border-radius: var(--vaadin-side-nav-item-border-radius, var(--vaadin-radius-m));
    cursor: var(--vaadin-clickable-cursor);
    touch-action: manipulation;
    contain: layout;
  }

  :host([current]) [part='content'] {
    --vaadin-side-nav-item-background: var(--vaadin-background-container);
    --vaadin-side-nav-item-text-color: var(--vaadin-text-color);
  }

  :host([disabled]) {
    --vaadin-clickable-cursor: var(--vaadin-disabled-cursor);
  }

  :host([disabled]) [part='content'] {
    --vaadin-side-nav-item-text-color: var(--vaadin-text-color-disabled);
  }

  :host(:not([has-children], [has-panel])) {
    gap: 0;
  }

  [part='link'] {
    flex: auto;
    min-width: 0;
    display: flex;
    align-items: center;
    gap: inherit;
    text-decoration: none;
    color: inherit;
    outline: 0;
  }

  :host(:not([has-children], [has-panel])) [part='toggle-button'] {
    display: none !important;
  }

  slot:not([name]) {
    display: block;
    flex: auto;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    /* Don't clip ascenders or descenders */
    padding-block: 0.25em;
    margin-block: -0.25em;
  }

  slot:is([name='prefix'], [name='suffix'])::slotted(*) {
    flex: none;
  }

  [part='content']:not(:has([href])):has([part='toggle-button']:focus-visible),
  [part='content']:has(:not([part='toggle-button']):focus-visible),
  [part='content']:has([href]) [part='toggle-button']:focus-visible {
    outline: var(--vaadin-focus-ring-width) solid var(--vaadin-focus-ring-color);
  }

  [part='content']:not(:has([href])) [part='toggle-button']:focus-visible {
    outline: 0;
  }

  /* Hierarchy indentation */
  [part='content']::before {
    content: '';
    width: calc(
      var(--vaadin-side-nav-child-indent, 1em) * var(--_level, 0) + var(--_icon-indent, 0) *
        (var(--vaadin-icon-size, 1lh) + var(--_gap))
    );
    flex: none;
    margin-inline-start: calc(var(--_gap) * -1);
  }

  [part='children'] {
    --_level: calc(var(--_level-2, 0) + 1);
  }

  [part='children'] ::slotted(*) {
    --_level-2: var(--_level);
  }

  /* Compact mode: show only the prefix */
  :host([compact][has-prefix]) [part='link'] {
    position: relative;
    flex: none;
    gap: 0;
  }

  /* Keep the label in the accessibility tree */
  :host([compact][has-prefix]) slot:not([name]) {
    display: flex;
    flex: none;
    max-width: 0;
    margin-inline: 0;
    overflow: hidden;
    white-space: nowrap;
    opacity: 0;
  }

  /* The suffix, for example an unread badge, shows as a dot on the prefix */
  :host([compact][has-prefix]) slot[name='suffix'] {
    display: block;
    position: absolute;
    inset-block-start: -0.125rem;
    inset-inline-end: -0.125rem;
  }

  /* The top padding clips the text, which stays in the accessibility tree */
  :host([compact][has-prefix]) slot[name='suffix']::slotted(*) {
    display: block;
    box-sizing: border-box;
    width: 0.5rem;
    min-width: 0;
    height: 0.5rem;
    margin: 0;
    padding: 0.5rem 0 0;
    overflow: hidden;
    border: 0;
    border-radius: 50%;
    background: currentColor;
    --vaadin-badge-background: currentColor;
  }

  /* Icon on top: the label shows under the prefix */
  :host([compact][icon-on-top][has-prefix]) [part='content'] {
    box-sizing: border-box;
    width: 4.5rem;
    padding: var(--vaadin-padding-xs) 0.125rem;
  }

  :host([compact][icon-on-top][has-prefix]) [part='link'] {
    flex: auto;
    flex-direction: column;
    gap: 0.125rem;
  }

  :host([compact][icon-on-top][has-prefix]) slot:not([name]) {
    display: block;
    width: 100%;
    max-width: 100%;
    font-size: 0.8em;
    line-height: 1.3;
    text-align: center;
    text-overflow: ellipsis;
    opacity: 1;
  }

  /* The suffix dot sits next to the top corner of the centered prefix */
  :host([compact][icon-on-top][has-prefix]) slot[name='suffix'] {
    inset-inline: calc(50% + 0.25rem) auto;
  }

  /* The docked item is a link, its child items are in the docked panel */
  [part='toggle-button'][hidden] {
    display: none !important;
  }

  /* The toggle button covers the whole item, with a small triangle in the corner */
  :host([compact]) [part='toggle-button'] {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: end;
    justify-content: end;
    width: auto;
    height: auto;
    margin: 0;
    padding: 0;
    color: inherit;
    rotate: none !important;
  }

  /* Filled triangle pointing toward the popover */
  :host([compact]) [part='toggle-button']::before {
    width: 0.3125em;
    height: 0.5em;
    margin: 0.25em 0.0625em;
    mask: none;
    clip-path: polygon(0 0, 100% 50%, 0 100%);
    rotate: none;
  }

  /* Popover header, styled like a child item */
  :is([part='popover-link'], [part='popover-label']) {
    display: block;
    margin-bottom: var(--vaadin-side-nav-items-gap, var(--vaadin-gap-s));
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

  [part='popover-link'] {
    text-decoration: none;
    cursor: var(--vaadin-clickable-cursor);
    outline: 0;
  }

  [part='popover-link']:focus-visible {
    outline: var(--vaadin-focus-ring-width) solid var(--vaadin-focus-ring-color);
  }

  [part='popover-link'][aria-current='page'] {
    --vaadin-side-nav-item-background: var(--vaadin-background-container);
    --vaadin-side-nav-item-text-color: var(--vaadin-text-color);
  }

  @media (any-hover: hover) {
    [part='popover-link']:not([aria-current='page']):hover {
      --vaadin-side-nav-item-text-color: var(--vaadin-text-color);
    }
  }

  /* Child items in the popover and panel content start a new hierarchy */
  :host([compact]) [part='children'],
  slot[name='panel'] {
    --_level: 0;
    --_icon-indent: 0;
    --_icon-indent-2: 0;
  }

  /* Rail mode */
  :host {
    --_icon-pin: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/></svg>');
    --_icon-unpin: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m11 17-5-5 5-5"/><path d="m18 17-5-5 5-5"/></svg>');
  }

  /* Full height overlay next to the side nav, positioned by the side nav (LTR only) */
  vaadin-popover[rail]::part(overlay) {
    position: fixed;
    inset: var(--_vaadin-side-nav-overlay-top, 0) auto auto var(--_vaadin-side-nav-overlay-start, 0);
    box-sizing: border-box;
    width: var(--vaadin-side-nav-panel-width, 16rem);
    height: var(--_vaadin-side-nav-overlay-height, 100vh);
    margin: 0;
  }

  /* Rail item whose overlay is open */
  :host([overlay-open]) [part='content'] {
    box-shadow: inset 0 0 0 1px var(--vaadin-border-color);
    --vaadin-side-nav-item-text-color: var(--vaadin-text-color);
  }

  /* The overlay slides in from the rail, and fades in over the docked panel */
  vaadin-popover[rail] {
    --vaadin-overlay-animation-duration: var(--vaadin-side-nav-overlay-animation-duration, 150ms);
    --vaadin-overlay-translate-closed: -0.5rem 0px;
  }

  vaadin-popover[rail][over-dock] {
    --vaadin-overlay-translate-closed: 0px;
  }

  vaadin-popover[rail][swap] {
    --vaadin-overlay-animation-duration: 0s;
  }

  /* Over the docked panel: looks like the docked panel, so hover swaps its content */
  vaadin-popover[rail][over-dock]::part(overlay) {
    border: 0;
    border-inline-start: 1px solid var(--vaadin-border-color-secondary);
    border-radius: 0;
    box-shadow: none;
    background: linear-gradient(var(--vaadin-side-nav-panel-background, var(--vaadin-background-container)) 0 0)
      var(--vaadin-background-color);
  }

  vaadin-popover[rail]::part(content) {
    display: flex;
    flex-direction: column;
    gap: var(--vaadin-side-nav-items-gap, var(--vaadin-gap-s));
    height: 100%;
    padding: var(--vaadin-padding-s);
    white-space: normal;
  }

  /* Docked panel: the side nav is the containing block */
  [part~='panel'] {
    position: absolute;
    inset-block: 0;
    inset-inline-end: 0;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    gap: var(--vaadin-side-nav-items-gap, var(--vaadin-gap-s));
    width: var(--vaadin-side-nav-panel-width, 16rem);
    padding: var(--vaadin-padding-s);
    overflow: auto;
    overscroll-behavior: contain;
    border-inline-start: 1px solid var(--vaadin-border-color-secondary);
    background: var(--vaadin-side-nav-panel-background, var(--vaadin-background-container));
    white-space: normal;
  }

  [part='panel-content'] {
    padding-inline-start: calc(var(--vaadin-side-nav-child-indent, 1em) + var(--vaadin-padding-inline-container));
  }

  slot[name='panel']::slotted(vaadin-button) {
    align-self: start;
  }

  [part='popover-header'] {
    display: flex;
    align-items: center;
    gap: var(--vaadin-gap-xs);
  }

  [part='popover-header'] > :is([part='popover-link'], [part='popover-label']) {
    flex: auto;
    min-width: 0;
    margin-bottom: 0;
  }

  [part~='pin'] {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 2rem;
    height: 2rem;
    border-radius: var(--vaadin-radius-m);
    color: var(--vaadin-text-color-secondary);
    outline: 0;
  }

  [part~='pin']:focus-visible {
    outline: var(--vaadin-focus-ring-width) solid var(--vaadin-focus-ring-color);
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
    [part~='pin']::before {
      background: CanvasText;
    }
  }

  @media (forced-colors: active) {
    [part='content'] {
      border: 1px solid Canvas !important;
    }

    :host([current]) [part='content'] {
      color: Highlight !important;
      border-color: Highlight !important;
    }

    :host([disabled]) [part='content'] {
      --vaadin-side-nav-item-text-color: GrayText !important;
    }

    :host([disabled]) [part='toggle-button']::before {
      background: GrayText !important;
    }
  }
`;

export const sideNavItemStyles = [sharedStyles, screenReaderOnly, sideNavItem];
