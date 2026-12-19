/**
 * @license
 * Copyright (c) 2026 - 2026 Vaadin Ltd.
 * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
 */
import '@vaadin/component-base/src/styles/style-props.js';
import { css } from 'lit';

export const headerLayoutStyles = css`
  :host {
    --_gap: var(--vaadin-header-layout-gap, var(--vaadin-gap-m));
    /* The themes set the title font sizes of the size variants. */
    --_title-font-size-xsmall: 1.125rem;
    --_title-font-size-small: 1.25rem;
    --_title-font-size-medium: 1.5rem;
    --_title-font-size-large: 1.75rem;
    --_title-font-size: var(--_title-font-size-medium);
    /* Set by the slot styles when the prefix has only hidden drawer toggles. */
    --_vaadin-header-layout-prefix-display: flex;

    display: block;
    /* Fill the row also inside a flex layout, such as the View Layout header. */
    flex-grow: 1;
    min-inline-size: 0;
  }

  :host([hidden]) {
    display: none !important;
  }

  slot[name='overline'] {
    display: block;
    min-inline-size: 0;
  }

  /* The text wraps also where the layout inherits nowrap, such as in the View Layout
     header. Otherwise the title and the subtitle would run under the suffix. */
  slot[name='overline'],
  .row {
    white-space: normal;
  }

  :host([has-overline]) slot[name='overline'] {
    padding-block-end: var(--vaadin-gap-s);
  }

  /*
   * The suffix moves below the title and the subtitle when the row doesn't have room
   * for the prefix, the minimum width of the title and the suffix.
   */
  .row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--vaadin-gap-m) var(--_gap);
    position: sticky;
    top: calc(1em + var(--_vaadin-view-layout-header-block-size, 0px));
  }

  slot[name='prefix'],
  slot[name='suffix'] {
    display: flex;
    align-items: center;
    gap: var(--vaadin-gap-s);
  }

  slot[name='prefix'] {
    display: var(--_vaadin-header-layout-prefix-display);
    flex: none;
  }

  slot[name='suffix'] {
    flex-wrap: wrap;
    min-inline-size: 0;
  }

  /* An empty subtitle would add the gap below the title, and the prefix and the suffix
     would no longer be centered with the title. */
  :host(:not([has-prefix])) slot[name='prefix'],
  :host(:not([has-subtitle])) slot[name='subtitle'],
  :host(:not([has-suffix])) slot[name='suffix'] {
    display: none;
  }

  .text {
    flex: 1 1 var(--vaadin-header-layout-title-min-width, 12rem);
    min-inline-size: 0;
    display: flex;
    flex-direction: column;
    gap: var(--vaadin-gap-xs) var(--vaadin-gap-s);
  }

  /* The title and the subtitle are rows, so that they can have other elements next to the
     text, such as a badge after the title or an avatar before the subtitle. */
  slot[name='title'],
  slot[name='subtitle'] {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: inherit;
  }

  /* Headings and paragraphs lose the margins of the browser and the theme. Other elements
     keep theirs, such as the negative margin of an avatar that offsets its focus ring. */
  ::slotted(:is(h1, h2, h3, h4, h5, h6, p):is([slot='title'], [slot='subtitle'])) {
    margin: 0 !important;
  }

  /* The title styles apply to headings, so that the other elements keep their own styles.
     The important declarations override the styles of the heading element and of the theme. */
  ::slotted(:is(h1, h2, h3, h4, h5, h6)[slot='title']) {
    color: var(--vaadin-header-layout-title-color, var(--vaadin-text-color)) !important;
    font-size: var(--vaadin-header-layout-title-font-size, var(--_title-font-size)) !important;
    font-weight: var(--vaadin-header-layout-title-font-weight, var(--_title-font-weight, 600)) !important;
    line-height: var(--vaadin-header-layout-title-line-height, 1.125) !important;
  }

  /* The size variants are set on the title, so that they don't affect the other slots. */
  /* The heavier weight keeps the title apart from the body text. */
  ::slotted([slot='title'][theme~='xsmall']) {
    --_title-font-size: var(--_title-font-size-xsmall);
  }

  ::slotted([slot='title'][theme~='small']) {
    --_title-font-size: var(--_title-font-size-small);
  }

  ::slotted([slot='title'][theme~='large']) {
    --_title-font-size: var(--_title-font-size-large);
    --_title-font-weight: 650;
  }

  /* The subtitle text styles are inherited, so that elements such as badges and avatars
     keep their own styles. */
  slot[name='subtitle'] {
    color: var(--vaadin-header-layout-subtitle-color, var(--vaadin-text-color-secondary));
    font-size: var(--vaadin-header-layout-subtitle-font-size, inherit);
    font-weight: var(--vaadin-header-layout-subtitle-font-weight, 450);
    line-height: var(--vaadin-header-layout-subtitle-line-height, inherit);
  }
`;
