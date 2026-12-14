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

  :host([current]) :is([part='content'], [part='popover-label']) {
    --vaadin-side-nav-item-background: var(--vaadin-background-container);
    --vaadin-side-nav-item-text-color: var(--vaadin-text-color);
  }

  :host([disabled]) {
    --vaadin-clickable-cursor: var(--vaadin-disabled-cursor);
  }

  :host([disabled]) [part='content'] {
    --vaadin-side-nav-item-text-color: var(--vaadin-text-color-disabled);
  }

  :host(:not([has-children])) {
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

  :host(:not([has-children])) [part='toggle-button'] {
    display: none !important;
  }

  [part='label'] {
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
  [part='content']:has([href]) [part='toggle-button']:focus-visible,
  [part='popover-label']:focus-visible {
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

  :host([mode='icon-only'][has-prefix]) [part='link'] {
    flex: none;
    gap: 0;
  }

  :host([mode='icon-only'][has-prefix]) [part='label'] {
    flex: none;
    max-width: 0;
    margin-inline: 0;
    white-space: nowrap;
  }

  :host([mode='icon-on-top'][has-prefix]) [part='content'] {
    box-sizing: border-box;
    width: 4.5rem;
    padding: var(--vaadin-side-nav-item-padding, var(--vaadin-padding-xs) 0.125rem);
  }

  :host([mode='icon-on-top'][has-prefix]) [part='link'] {
    flex-direction: column;
    gap: var(--vaadin-side-nav-item-gap, 0.125rem);
  }

  :host([mode='icon-on-top'][has-prefix]) [part='label'] {
    width: 100%;
    margin-inline: 0;
    font-size: 0.8em;
    line-height: var(--vaadin-side-nav-item-line-height, 1.3);
    text-align: center;
  }

  :host([mode^='icon'][has-prefix]) slot[name='suffix'] {
    display: block;
    max-width: 0;
    max-height: 0;
    overflow: hidden;
  }

  /* Toggle covers the whole item, chevron in the corner */
  :host([mode^='icon'][has-prefix]) [part='toggle-button'] {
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

  :host([mode^='icon'][has-prefix]) [part='toggle-button']::before {
    width: calc(var(--vaadin-icon-size, 1lh) / 2);
    height: calc(var(--vaadin-icon-size, 1lh) / 2);
    mask-size: 100%;
  }

  [part='popover-label'] {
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
    font-weight: 600;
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
    outline: 0;
  }

  /* Child items in the popover start a new hierarchy */
  :host([mode^='icon'][has-prefix]) [part='children'] {
    --_level: 0;
    --_icon-indent: 0;
    --_icon-indent-2: 0;
  }

  :host([mode^='icon'][has-prefix]) [part='link'] {
    position: relative;
  }

  :host([mode^='icon'][has-prefix]) slot[name='suffix']::slotted(vaadin-badge) {
    position: absolute;
    inset-block-start: -0.125rem;
    inset-inline-end: -0.125rem;
  }

  :host([mode^='icon'][has-prefix]) slot[name='suffix']::slotted(vaadin-badge[theme~='number-only']) {
    inset-block-start: -0.375rem;
    scale: 0.75;
    transform-origin: top right;
  }

  :host([mode='icon-only'][has-prefix]) slot[name='suffix']::slotted(vaadin-badge[theme~='number-only']) {
    inset-inline-end: -0.625rem;
  }

  /* Scale towards the inline side the badge is anchored to */
  :host([mode='icon-only'][has-prefix][dir='rtl']) slot[name='suffix']::slotted(vaadin-badge[theme~='number-only']),
  :host([mode='icon-on-top'][has-prefix]:not([dir='rtl']))
    slot[name='suffix']::slotted(vaadin-badge[theme~='number-only']) {
    transform-origin: top left;
  }

  :host([mode^='icon'][has-prefix]) slot[name='suffix']::slotted(vaadin-badge:not([theme~='number-only'])) {
    width: round(0.5em, 0.125rem);
    min-width: 0;
    height: round(0.5em, 0.125rem);
    padding: round(0.5em, 0.125rem) 0 0;
    overflow: hidden;
    border-radius: 50%;
    --vaadin-badge-background: currentColor;
    --vaadin-badge-border-width: 0px;
  }

  :host([mode='icon-on-top'][has-prefix]) slot[name='suffix']::slotted(vaadin-badge) {
    inset-inline: calc(50% + 0.25rem) auto;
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
