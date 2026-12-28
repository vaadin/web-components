/**
 * @license
 * Copyright (c) 2023 - 2026 Vaadin Ltd.
 * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
 */
import '@vaadin/component-base/src/styles/style-props.js';
import { css } from 'lit';

export const sideNavItemContentStyles = css`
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

  :host(:is([current], [has-current-child])) [part='content'] {
    --vaadin-side-nav-item-background: var(--vaadin-background-container);
    --vaadin-side-nav-item-text-color: var(--vaadin-text-color);
  }

  :host([disabled]) {
    --vaadin-clickable-cursor: var(--vaadin-disabled-cursor);
  }

  :host([disabled]) [part='content'] {
    --vaadin-side-nav-item-text-color: var(--vaadin-text-color-disabled);
  }

  :is([part='link'], [part='button']) {
    flex: auto;
    min-width: 0;
    display: flex;
    align-items: center;
    gap: inherit;
    text-decoration: none;
    color: inherit;
    outline: 0;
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

  [part='content']:has(:not([part='toggle-button']):focus-visible) {
    outline: var(--vaadin-focus-ring-width) solid var(--vaadin-focus-ring-color);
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

  :host([mode^='icon']) {
    --_icon-indent: 0;
    --_icon-indent-2: 0;
  }

  :host([mode='icon-only']) :is([part='link'], [part='button']) {
    flex: none;
    gap: 0;
  }

  :host([mode='icon-only']) [part='label'] {
    flex: none;
    max-width: 0;
    margin-inline: 0;
    white-space: nowrap;
  }

  :host([mode='icon-on-top']) [part='content'] {
    box-sizing: border-box;
    width: 4.5rem;
    padding: var(--vaadin-side-nav-item-padding, var(--vaadin-padding-xs) 0.125rem);
  }

  /* Placeholder icon for items that don't have a prefix */
  :host([mode^='icon']:not([has-prefix])) :is([part='link'], [part='button'])::before {
    content: '';
    display: block;
    width: var(--vaadin-icon-size, 1lh);
    height: var(--vaadin-icon-size, 1lh);
    border: 2px solid var(--vaadin-border-color);
    box-sizing: border-box;
    border-radius: var(--vaadin-radius-m);
  }

  :host([mode='icon-on-top']) :is([part='link'], [part='button']) {
    flex-direction: column;
    gap: var(--vaadin-side-nav-item-gap, 0.125rem);
  }

  :host([mode='icon-on-top']) [part='label'] {
    width: 100%;
    margin-inline: 0;
    font-size: 0.8em;
    line-height: var(--vaadin-side-nav-item-line-height, 1.3);
    text-align: center;
    white-space: normal;
  }

  :host([mode^='icon']) slot[name='suffix'] {
    display: block;
    max-width: 0;
    max-height: 0;
    overflow: hidden;
  }

  :host([mode^='icon']) :is([part='link'], [part='button']) {
    position: relative;
  }

  :host([mode^='icon']) ::slotted(vaadin-badge[slot='suffix']) {
    position: absolute;
    inset-block-start: -0.125rem;
    inset-inline-end: -0.125rem;
  }

  :host([mode^='icon']) ::slotted(vaadin-badge[slot='suffix'][theme~='number-only']) {
    inset-block-start: -0.375rem;
    inset-inline-end: -0.5rem;
    scale: 0.75;
    transform-origin: top right;
  }

  :host([mode^='icon'][dir='rtl']) ::slotted(vaadin-badge[slot='suffix'][theme~='number-only']) {
    transform-origin: top left;
  }

  :host([mode^='icon']) ::slotted(vaadin-badge[slot='suffix'][theme~='number-only']:not([theme~='filled'])) {
    background-color: var(--vaadin-background-color);
    background-image: linear-gradient(var(--vaadin-badge-background, transparent) 0 0);
  }

  :host([mode^='icon']) ::slotted(vaadin-badge[slot='suffix']:not([theme~='number-only'])) {
    width: round(0.5em, 0.125rem);
    min-width: 0;
    height: round(0.5em, 0.125rem);
    padding: round(0.5em, 0.125rem) 0 0;
    align-items: start;
    overflow: hidden;
    border-radius: 50%;
    --vaadin-badge-background: currentColor;
    --vaadin-badge-border-width: 0px;
  }

  :host([mode='icon-on-top']) ::slotted(vaadin-badge[slot='suffix']) {
    inset-inline: calc(50% + 0.25rem) auto;
  }

  :host([mode='icon-on-top']) ::slotted(vaadin-badge[slot='suffix'][theme~='number-only']) {
    inset-inline: auto calc(50% - 1.125rem);
  }

  @media (forced-colors: active) {
    [part='content'] {
      border: 1px solid Canvas !important;
    }

    :host(:is([current], [has-current-child])) [part='content'] {
      color: Highlight !important;
      border-color: Highlight !important;
    }

    :host([disabled]) [part='content'] {
      --vaadin-side-nav-item-text-color: GrayText !important;
    }
  }
`;
