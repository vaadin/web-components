/**
 * @license
 * Copyright (c) 2026 - 2026 Vaadin Ltd.
 * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
 */
import '@vaadin/component-base/src/styles/style-props.js';
import { css } from 'lit';
import { registerCSSProperty } from '@vaadin/component-base/src/css-utils.js';

// Registered so that the values compute to absolute lengths where they are set,
// which lets content elements use them and lets style queries compare them.
['--vaadin-view-layout-content-inset', '--vaadin-view-layout-gutter', '--_vaadin-view-layout-outer-inset'].forEach(
  (name) => {
    registerCSSProperty({ name, syntax: '<length>', inherits: true, initialValue: '0px' });
  },
);

// Registered so that the scroll-driven animations interpolate the values.
['--vaadin-view-layout-header-progress', '--vaadin-view-layout-footer-progress'].forEach((name) => {
  registerCSSProperty({ name, syntax: '<number>', inherits: true, initialValue: '0' });
});

// Registered so that a style query can tell whether the entry animation is enabled.
registerCSSProperty({
  name: '--vaadin-view-layout-enter-duration',
  syntax: '<time>',
  inherits: true,
  initialValue: '0s',
});

export const viewLayoutStyles = css`
  :host {
    /* The View Layout properties fall back to the Scroller padding properties. */
    --vaadin-scroller-padding-block: var(--vaadin-padding-m);
    --vaadin-scroller-padding-inline: var(--vaadin-padding-l);
    --_gutter: var(--vaadin-view-layout-padding-inline, var(--vaadin-scroller-padding-inline));
    --_padding-block: var(--vaadin-view-layout-padding-block, var(--vaadin-scroller-padding-block));
    --_content-max-width: var(--vaadin-view-layout-content-max-width, calc(infinity * 1px));
    /* The distance from the layout edge to the content column, and the space outside
       the gutters. Percentages resolve against the full layout width wherever these are used. */
    --_inset: max(var(--_gutter), (100% - var(--_content-max-width)) / 2);
    --_outer-inset: max(0px, var(--_inset) - var(--_gutter));
    --_slot-gap: var(--vaadin-gap-s);
    --_focus-ring-width: var(--vaadin-focus-ring-width);
    --_focus-ring-color: var(--vaadin-focus-ring-color);
    --_background: var(--vaadin-view-layout-background, var(--vaadin-background-color));
    /* The header and the footer background when content scrolls under them. */
    --_bar-background: color-mix(
      in srgb,
      var(--vaadin-view-layout-background, var(--vaadin-background-color)) 80%,
      transparent
    );
    --_bar-border-color: var(--vaadin-border-color-secondary);
    --_bar-blur: 8px;

    display: grid;
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: auto 1fr auto;
    height: 100%;
    padding: 0;
    background: var(--_background);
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

  /* The progress properties go from 0 to 1 over the first 48px of scrolling (header), and
     from 1 to 0 over the last 48px (footer). Without scroll-driven animations, and with
     reduced motion, they switch instantly based on the overflow attribute. Animated values
     override the attribute-based values. */
  :host([overflow~='top']) {
    --vaadin-view-layout-header-progress: 1;
  }

  :host([overflow~='bottom']) {
    --vaadin-view-layout-footer-progress: 1;
  }

  @supports (animation-timeline: scroll()) {
    @media (prefers-reduced-motion: no-preference) {
      :host {
        animation:
          vaadin-view-layout-header-progress linear both,
          vaadin-view-layout-footer-progress linear both;
        animation-timeline: scroll(self block);
        animation-range:
          0px 48px,
          calc(100% - 48px) 100%;
      }
    }
  }

  @keyframes vaadin-view-layout-header-progress {
    from {
      --vaadin-view-layout-header-progress: 0;
    }

    to {
      --vaadin-view-layout-header-progress: 1;
    }
  }

  @keyframes vaadin-view-layout-footer-progress {
    from {
      --vaadin-view-layout-footer-progress: 1;
    }

    to {
      --vaadin-view-layout-footer-progress: 0;
    }
  }

  /* The header and the footer replace the Scroller overflow indicators. */
  :host::before,
  :host::after {
    display: none;
  }

  [part~='header'],
  [part~='footer'] {
    display: none;
    position: sticky;
    z-index: 1;
    align-items: center;
    min-inline-size: 0;
    padding-block: var(--_padding-block);
    background: color-mix(in srgb, var(--_bar-background) calc(var(--_progress) * 100%), transparent);
    -webkit-backdrop-filter: blur(calc(var(--_progress) * var(--_bar-blur)));
    backdrop-filter: blur(calc(var(--_progress) * var(--_bar-blur)));
  }

  [part~='header'] {
    --_progress: var(--vaadin-view-layout-header-progress);
    grid-row: 1;
    inset-block-start: 0;
    border-block-end: 1px solid color-mix(in srgb, var(--_bar-border-color) calc(var(--_progress) * 100%), transparent);
  }

  [part~='footer'] {
    --_progress: var(--vaadin-view-layout-footer-progress);
    grid-row: 3;
    inset-block-end: 0;
    border-block-start: 1px solid
      color-mix(in srgb, var(--_bar-border-color) calc(var(--_progress) * 100%), transparent);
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

  :host(:is([has-header-start], [has-header], [has-header-end])) [part~='header'],
  :host(:is([has-footer-start], [has-footer], [has-footer-end])) [part~='footer'] {
    display: flex;
  }

  .start {
    padding-inline-start: var(--_gutter);
  }

  .end {
    padding-inline-end: var(--_gutter);
  }

  /* Separate the start and end content from the middle slot. */
  :host([has-header-start]) slot[name='header-start'],
  :host([has-footer-start]) slot[name='footer-start'] {
    padding-inline-end: var(--_slot-gap);
  }

  :host([has-header-end]) slot[name='header-end'],
  :host([has-footer-end]) slot[name='footer-end'] {
    padding-inline-start: var(--_slot-gap);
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

  /* Header content with the reveal class fades in as content scrolls under the header.
     It's hidden at 0, so that it can't be focused or clicked. Without scroll-driven
     animations, it's always visible. */
  @supports (animation-timeline: scroll()) {
    [part~='header'] ::slotted(.view-layout-header-reveal) {
      opacity: var(--vaadin-view-layout-header-progress);
    }

    @container style(--vaadin-view-layout-header-progress: 0) {
      [part~='header'] ::slotted(.view-layout-header-reveal) {
        visibility: hidden;
      }
    }
  }

  [part~='content'] {
    display: grid;
    grid-row: 2;
    grid-template-columns:
      [full-start] var(--_outer-inset)
      [gutter-start] var(--_gutter)
      [content-start] minmax(0, 1fr)
      [content-end] var(--_gutter)
      [gutter-end] var(--_outer-inset)
      [full-end];
    align-content: start;
    row-gap: var(--vaadin-view-layout-gap, var(--vaadin-gap-m));
    padding-block: var(--_padding-block);
    /* Lets the content elements resolve the read-only properties against the layout width. */
    container-type: inline-size;
  }

  [part~='content'] > slot {
    --vaadin-view-layout-gutter: var(--_gutter);
    --vaadin-view-layout-content-inset: max(var(--_gutter), (100cqi - var(--_content-max-width)) / 2);
    --_vaadin-view-layout-outer-inset: max(0px, var(--vaadin-view-layout-content-inset) - var(--_gutter));
  }

  slot:not([name])::slotted(*) {
    grid-column: content;
  }

  /* Size containment keeps the content height of the fill element out of the
     content area height, so the element stretches to the height of the layout. */
  slot:not([name])::slotted([data-view-layout-fill]) {
    block-size: auto;
    contain: size;
  }

  slot:not([name])::slotted([data-view-layout-span='gutter']) {
    grid-column: gutter;
  }

  slot:not([name])::slotted([data-view-layout-span='full']) {
    grid-column: full;
  }

  /* A span that reaches the layout edges sits flush against them. The important
     declarations override the styles of the element and of its theme. */
  slot:not([name])::slotted([data-view-layout-span='full']) {
    border-inline-width: 0 !important;
    border-radius: 0 !important;
  }

  /* A spanning Grid uses the gutter as the outer padding of its first and last column. */
  slot:not([name])::slotted(:is(vaadin-grid, vaadin-grid-pro)[data-view-layout-span]) {
    --_vaadin-grid-edge-padding-inline: var(--vaadin-view-layout-gutter);
  }

  /* Spanning horizontal Tabs keep the tabs and the scroll buttons inside the content column. */
  slot:not([name])::slotted(vaadin-tabs[data-view-layout-span='full']:not([orientation='vertical'])) {
    --_vaadin-tabs-inset-inline: var(--vaadin-view-layout-content-inset);
  }

  slot:not([name])::slotted(vaadin-tabs[data-view-layout-span='gutter']:not([orientation='vertical'])) {
    --_vaadin-tabs-inset-inline: var(--vaadin-view-layout-gutter);
  }

  @container style(--_vaadin-view-layout-outer-inset: 0px) {
    slot:not([name])::slotted([data-view-layout-span='gutter']) {
      border-inline-width: 0 !important;
      border-radius: 0 !important;
    }
  }
`;
