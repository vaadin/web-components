/**
 * @license
 * Copyright (c) 2026 - 2026 Vaadin Ltd.
 * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
 */
import '@vaadin/component-base/src/styles/style-props.js';
import { css } from 'lit';

export const viewLayoutStyles = css`
  :host {
    /* The View Layout properties fall back to the Scroller padding properties. */
    --vaadin-scroller-padding-block: var(--vaadin-padding-m);
    --vaadin-scroller-padding-inline: var(--vaadin-padding-l);
    --_gutter: var(--vaadin-view-layout-padding-inline, var(--vaadin-scroller-padding-inline));
    --_padding-block: var(--vaadin-view-layout-padding-block, var(--vaadin-scroller-padding-block));
    --_content-max-width: var(--vaadin-view-layout-content-max-width, 100%);
    /* The distance from the layout edge to the content column. Percentages resolve
       against the full layout width wherever this is used. */
    --_inset: max(var(--_gutter), (100% - var(--_content-max-width)) / 2);
    --_slot-gap: var(--vaadin-gap-s);
    --_focus-ring-width: var(--vaadin-focus-ring-width);
    --_focus-ring-color: var(--vaadin-focus-ring-color);

    /* Slot content flags, reset so that they don't inherit into nested layouts. */
    --_header-display: none;
    --_footer-display: none;
    --_header-start-gap: 0px;
    --_header-end-gap: 0px;
    --_footer-start-gap: 0px;
    --_footer-end-gap: 0px;

    display: grid;
    grid-template-columns:
      [full-start] var(--_inset)
      [content-start] minmax(0, 1fr)
      [content-end] var(--_inset)
      [full-end];
    grid-template-rows: auto 1fr auto;
    height: 100%;
    padding: 0;
    /* Keep focused and scrolled-to elements clear of the sticky header and footer. */
    scroll-padding-block: calc(var(--_vaadin-view-layout-header-block-size, 0px) + var(--_padding-block))
      calc(var(--_vaadin-view-layout-footer-block-size, 0px) + var(--_padding-block));
  }

  :host([focus-ring]) {
    outline: var(--_focus-ring-width) solid var(--_focus-ring-color);
    outline-offset: calc(var(--_focus-ring-width) * -1);
  }

  /* The sticky header and footer cover the focus ring, so they draw their part of it. */
  :host([focus-ring]) [part~='header'] {
    box-shadow:
      inset var(--_focus-ring-width) 0 0 0 var(--_focus-ring-color),
      inset calc(var(--_focus-ring-width) * -1) 0 0 0 var(--_focus-ring-color),
      inset 0 var(--_focus-ring-width) 0 0 var(--_focus-ring-color);
  }

  :host([focus-ring]) [part~='footer'] {
    box-shadow:
      inset var(--_focus-ring-width) 0 0 0 var(--_focus-ring-color),
      inset calc(var(--_focus-ring-width) * -1) 0 0 0 var(--_focus-ring-color),
      inset 0 calc(var(--_focus-ring-width) * -1) 0 0 var(--_focus-ring-color);
  }

  /* The header and the footer replace the Scroller overflow indicators. */
  :host::before,
  :host::after {
    display: none;
  }

  /* Firefox and Safari support :has() inside :host(), but Safari does not support a leading
     child combinator in it. Requiring the parent to be a View Layout excludes elements in nested
     components such as Card, but not the slotted elements of a nested View Layout.
     Chrome does not support :has() inside :host(), but matches the host as the scope root.
     Each rule stays separate so that an unsupported selector drops only its own rule. */
  :host(:has([slot^='header']:is(vaadin-view-layout > *))) {
    --_header-display: flex;
  }

  :host(:has([slot^='footer']:is(vaadin-view-layout > *))) {
    --_footer-display: flex;
  }

  :host(:has([slot='header-start']:is(vaadin-view-layout > *))) {
    --_header-start-gap: var(--_slot-gap);
  }

  :host(:has([slot='header-end']:is(vaadin-view-layout > *))) {
    --_header-end-gap: var(--_slot-gap);
  }

  :host(:has([slot='footer-start']:is(vaadin-view-layout > *))) {
    --_footer-start-gap: var(--_slot-gap);
  }

  :host(:has([slot='footer-end']:is(vaadin-view-layout > *))) {
    --_footer-end-gap: var(--_slot-gap);
  }

  @scope {
    :scope:has(> [slot^='header']) {
      --_header-display: flex;
    }

    :scope:has(> [slot^='footer']) {
      --_footer-display: flex;
    }

    :scope:has(> [slot='header-start']) {
      --_header-start-gap: var(--_slot-gap);
    }

    :scope:has(> [slot='header-end']) {
      --_header-end-gap: var(--_slot-gap);
    }

    :scope:has(> [slot='footer-start']) {
      --_footer-start-gap: var(--_slot-gap);
    }

    :scope:has(> [slot='footer-end']) {
      --_footer-end-gap: var(--_slot-gap);
    }
  }

  [part~='header'],
  [part~='footer'] {
    position: sticky;
    z-index: 1;
    grid-column: full;
    align-items: center;
    min-inline-size: 0;
    padding-block: var(--_padding-block);
    background: var(--vaadin-background-color);
  }

  [part~='header'] {
    display: var(--_header-display);
    grid-row: 1;
    inset-block-start: 0;
  }

  [part~='footer'] {
    display: var(--_footer-display);
    grid-row: 3;
    inset-block-end: 0;
  }

  [part~='header'] > slot,
  [part~='footer'] > slot {
    display: flex;
    align-items: center;
    gap: var(--_slot-gap);
    box-sizing: border-box;
  }

  /* All slots share the row equally, but the start and end slots never grow wider
     than their content. The middle slot takes the rest of the space. The start and
     end slots reserve at least the space beside the content column, which keeps the
     middle slot aligned with the content until the start or end content pushes it aside. */
  .start,
  .end,
  .middle {
    flex: 1 1 0;
    min-inline-size: 0;
  }

  .start,
  .end {
    max-inline-size: max-content;
    min-inline-size: var(--_inset);
  }

  .end {
    justify-content: flex-end;
  }

  slot[name='header-start'] {
    padding-inline: var(--_gutter) var(--_header-start-gap);
  }

  slot[name='header-end'] {
    padding-inline: var(--_header-end-gap) var(--_gutter);
  }

  slot[name='footer-start'] {
    padding-inline: var(--_gutter) var(--_footer-start-gap);
  }

  slot[name='footer-end'] {
    padding-inline: var(--_footer-end-gap) var(--_gutter);
  }

  /* The header and footer content stays on one line and truncates when it runs out of space. */
  [part~='header'] ::slotted(*),
  [part~='footer'] ::slotted(*) {
    flex-shrink: 1;
    min-inline-size: 0;
    white-space: nowrap;
    text-overflow: ellipsis;
    overflow: clip;
    /* Leave room for the focus rings of nested elements. */
    overflow-clip-margin: calc(var(--vaadin-focus-ring-width, 2px) + 2px);
  }

  [part~='content'] {
    display: grid;
    grid-row: 2;
    grid-column: full;
    grid-template-columns: subgrid;
    align-content: start;
    row-gap: var(--vaadin-view-layout-gap, var(--vaadin-gap-m));
    padding-block: var(--_padding-block);
  }

  slot:not([name])::slotted(*) {
    grid-column: content;
  }
`;
