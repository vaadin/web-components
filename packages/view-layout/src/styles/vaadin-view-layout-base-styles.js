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
[
  '--vaadin-view-layout-content-inset',
  '--vaadin-view-layout-gutter',
  '--_vaadin-view-layout-outer-inset',
  '--_vaadin-view-layout-bar-inset',
  '--_vaadin-view-layout-two-column',
].forEach((name) => {
  registerCSSProperty({ name, syntax: '<length>', inherits: true, initialValue: '0px' });
});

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
    --vaadin-scroller-padding-block: var(--vaadin-padding-xl);
    --vaadin-scroller-padding-inline: clamp(var(--vaadin-padding-m), 3cqw, var(--vaadin-padding-xl));
    --_gutter: var(--vaadin-view-layout-padding-inline, var(--vaadin-scroller-padding-inline));
    --_padding-block: var(--vaadin-view-layout-padding-block, var(--vaadin-scroller-padding-block));
    --_bar-padding-block: var(--vaadin-view-layout-bar-padding-block, var(--vaadin-padding-m));
    --_content-max-width: var(--vaadin-view-layout-content-max-width, calc(infinity * 1px));
    /* The space outside the gutters. The percentage resolves against the full layout
       width where this is used. */
    --_outer-inset: max(0px, (100% - var(--_content-max-width)) / 2 - var(--_gutter));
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
    /* The text styles of the view-layout-title class. */
    --_view-title-color: var(--vaadin-text-color);
    --_view-title-font-size: 1.25rem;
    --_view-title-font-weight: 600;
    --_view-title-line-height: 1.25;
    /* The two-column variant. */
    --_start-column-width: var(--vaadin-view-layout-start-column-width, 16rem);
    --_column-gap: var(--vaadin-view-layout-column-gap, calc(var(--vaadin-gap-xl) * 2));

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
    min-inline-size: 0;
    padding-block: var(--_bar-padding-block);
    background: color-mix(in srgb, var(--_bar-background) calc(var(--_progress) * 100%), transparent);
    -webkit-backdrop-filter: blur(calc(var(--_progress) * var(--_bar-blur)));
    backdrop-filter: blur(calc(var(--_progress) * var(--_bar-blur)));
    /* Lets the bar elements resolve the read-only properties against the layout width. */
    container-type: inline-size;
  }

  [part~='header'] {
    --_progress: var(--vaadin-view-layout-header-progress);
    --_row-gap: var(--_vaadin-view-layout-header-row-gap, var(--_bar-padding-block));
    grid-row: 1;
    inset-block-start: 0;
    border-block-end: 1px solid color-mix(in srgb, var(--_bar-border-color) calc(var(--_progress) * 100%), transparent);
  }

  [part~='footer'] {
    --_progress: var(--vaadin-view-layout-footer-progress);
    --_row-gap: var(--_vaadin-view-layout-footer-row-gap, var(--_bar-padding-block));
    grid-row: 3;
    inset-block-end: 0;
    border-block-start: 1px solid
      color-mix(in srgb, var(--_bar-border-color) calc(var(--_progress) * 100%), transparent);
  }

  :host(:is([has-header], [has-header-end])) [part~='header'],
  :host(:is([has-footer], [has-footer-end])) [part~='footer'] {
    display: block;
  }

  /* The bar elements and the end slot share a row. Spanning elements wrap to rows of
     their own, above or below the shared row. The bar is inset by the gutter, or with
     the aligned-bars variant, by the distance to the content column. */
  .bar {
    --_vaadin-view-layout-bar-inset: var(--vaadin-view-layout-gutter);
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--_row-gap) var(--_slot-gap);
    padding-inline: var(--_vaadin-view-layout-bar-inset);
  }

  :host([theme~='aligned-bars']) .bar {
    --_vaadin-view-layout-bar-inset: var(--vaadin-view-layout-content-inset);
  }

  /* With the static-bars variant, the header and the footer scroll with the content.
     Content never scrolls under them, so the progress properties stay at 0. */
  :host([theme~='static-bars']) {
    --vaadin-view-layout-header-progress: 0;
    --vaadin-view-layout-footer-progress: 0;
    animation: none;
    scroll-padding-block: var(--_padding-block);
  }

  :host([theme~='static-bars']) :is([part~='header'], [part~='footer']) {
    position: static;
  }

  .main {
    display: contents;
  }

  /* The items of the shared row grow from zero, so they never wrap, and share the row
     equally. They don't grow wider than their content. */
  .main::slotted(:not([data-view-layout-span])),
  .end {
    flex: 1 1 0;
    max-inline-size: max-content;
    min-inline-size: 0;
  }

  .end {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: var(--_slot-gap);
    margin-inline-start: auto;
  }

  :host(:not([has-header-end])) slot[name='header-end'],
  :host(:not([has-footer-end])) slot[name='footer-end'] {
    display: none;
  }

  /* A Header Layout fills the space, so that its suffix is at the end. */
  .main::slotted(vaadin-header-layout:not([data-view-layout-span])) {
    max-inline-size: none;
  }

  /* A spanning bar element takes a row of its own. The layout places it above or below
     the shared row, based on its position among the other elements. The margins extend
     it from the bar inset to the span inset. Without a maximum width, the negative margins
     can't make it narrow enough to share a row with other elements. */
  .main::slotted([data-view-layout-span]) {
    --_margin: calc(var(--_span-inset) - var(--_vaadin-view-layout-bar-inset));
    flex: 1 1 calc(100% - 2 * var(--_margin));
    max-inline-size: none;
    margin-inline: var(--_margin);
  }

  .main::slotted([data-view-layout-span='']) {
    --_span-inset: 0px;
  }

  .main::slotted([data-view-layout-span='gutter']) {
    --_span-inset: calc(var(--vaadin-view-layout-content-inset) - var(--_vaadin-view-layout-gutter-extend));
  }

  .main::slotted([data-view-layout-span='content']) {
    --_span-inset: var(--vaadin-view-layout-content-inset);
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

  /* Each gutter is split in two at the edge of a gutter span. The span stays in the content
     column while the space outside the gutters is at least a gutter wide, and extends
     gradually into the gutters as that space runs out, until it reaches the layout edges. */
  [part~='content'] {
    --_gutter-span-inset: min(var(--_gutter), var(--_outer-inset));
    --_gutter-span-extend: max(0px, var(--_gutter) - var(--_outer-inset));
    display: grid;
    grid-row: 2;
    grid-template-columns:
      [full-start] var(--_outer-inset)
      [gutter-start] var(--_gutter-span-inset)
      [gutter-span-start] var(--_gutter-span-extend)
      [content-start] minmax(0, 1fr)
      [content-end] var(--_gutter-span-extend)
      [gutter-span-end] var(--_gutter-span-inset)
      [gutter-end] var(--_outer-inset)
      [full-end];
    align-content: start;
    row-gap: var(--vaadin-view-layout-gap, var(--vaadin-gap-l));
    padding-block: var(--_padding-block);
    /* Lets the content elements resolve the read-only properties against the layout width. */
    container-type: inline-size;
  }

  [part~='content'] > slot,
  .bar {
    --vaadin-view-layout-gutter: var(--_gutter);
    --vaadin-view-layout-content-inset: max(var(--_gutter), (100cqi - var(--_content-max-width)) / 2);
    --_vaadin-view-layout-outer-inset: max(0px, var(--vaadin-view-layout-content-inset) - var(--_gutter));
    /* How far a gutter span extends from the content column into the gutters, for the
       header and footer spans and for Tabs. */
    --_vaadin-view-layout-gutter-extend: max(0px, var(--_gutter) - var(--_vaadin-view-layout-outer-inset));
  }

  slot:not([name])::slotted(*) {
    grid-column: content;
  }

  /* The two-column variant splits the content column into a start column for the section
     headers and an end column for the other content. */
  :host([theme~='two-column']) [part~='content'] {
    grid-template-columns:
      [full-start] var(--_outer-inset)
      [gutter-start] var(--_gutter-span-inset)
      [gutter-span-start] var(--_gutter-span-extend)
      [content-start start-start] minmax(0, var(--_start-column-width))
      [start-end] var(--_column-gap)
      [end-start] minmax(0, 1fr)
      [end-end content-end] var(--_gutter-span-extend)
      [gutter-span-end] var(--_gutter-span-inset)
      [gutter-end] var(--_outer-inset)
      [full-end];
  }

  /* 1px when the end column is at least as wide as the start column, and 0px otherwise,
     when the variant falls back to a single column. */
  :host([theme~='two-column']) [part~='content'] > slot {
    --_vaadin-view-layout-two-column: clamp(
      0px,
      (
          100cqi - 2 * var(--vaadin-view-layout-content-inset) - 2 * var(--_start-column-width) - var(--_column-gap) +
            1px
        ) *
        1000,
      1px
    );
  }

  /* Elements go to the end column, except Header Layouts, which go to the start column,
     and dividers. Grid auto-placement puts a section header and the element after it on the
     same row, and the next elements below that element. */
  @container style(--_vaadin-view-layout-two-column: 1px) {
    slot:not([name])::slotted(:not([data-view-layout-span])) {
      grid-column: end;
    }

    slot:not([name])::slotted(vaadin-header-layout:not([data-view-layout-span])) {
      grid-column: start;
    }

    slot:not([name])::slotted(hr:not([data-view-layout-span])) {
      grid-column: content;
    }
  }

  /* Size containment keeps the content height of the fill element out of the
     content area height, so the element stretches to the height of the layout. */
  slot:not([name])::slotted([data-view-layout-fill]) {
    block-size: auto;
    contain: size;
  }

  slot:not([name])::slotted([data-view-layout-span='gutter']) {
    grid-column: gutter-span;
  }

  slot:not([name])::slotted([data-view-layout-span='']) {
    grid-column: full;
  }

  /* A span that reaches the layout edges sits flush against them. The important
     declarations override the styles of the element and of its theme. */
  :is(slot:not([name]), .main)::slotted([data-view-layout-span='']) {
    border-inline-width: 0 !important;
    border-radius: 0 !important;
  }

  /* A spanning Grid uses the gutter as the outer padding of its first and last column. When
     it reaches the layout edges, the cell content aligns with the content column. */
  :is(slot:not([name]), .main)::slotted(
    :is(vaadin-grid, vaadin-grid-pro):is([data-view-layout-span=''], [data-view-layout-span='gutter'])
  ) {
    --_vaadin-grid-edge-padding-inline: var(--vaadin-view-layout-gutter);
  }

  /* Horizontal Tabs in the content column keep the width of their tabs, instead of
     stretching to the column width. They scroll when the column is too narrow. Their
     padding and border extend into the gutter, so the first tab aligns with the column. */
  slot:not([name])::slotted(
      vaadin-tabs:is(:not([data-view-layout-span]), [data-view-layout-span='content']):not([orientation='vertical'])
    ) {
    --_overhang: calc(var(--vaadin-tabs-padding, 0px) + var(--vaadin-tabs-border-width, 0px));
    justify-self: start;
    min-inline-size: 0;
    max-inline-size: calc(100% + var(--_overhang) * 2);
    margin-inline: calc(var(--_overhang) * -1);
  }

  /* Spanning horizontal Tabs align the first tab with the content column. */
  :is(slot:not([name]), .main)::slotted(vaadin-tabs[data-view-layout-span='']:not([orientation='vertical'])) {
    --_vaadin-tabs-inset-inline: var(--vaadin-view-layout-content-inset);
  }

  /* A gutter span extends the Tabs like other gutter spans, but at least by their padding and
     border, so that the first tab aligns with the content column, and at most to the layout
     edges. */
  :is(slot:not([name]), .main)::slotted(vaadin-tabs[data-view-layout-span='gutter']:not([orientation='vertical'])) {
    --_overhang: min(
      var(--vaadin-view-layout-content-inset),
      max(
        var(--_vaadin-view-layout-gutter-extend),
        var(--vaadin-tabs-padding, 0px) + var(--vaadin-tabs-border-width, 0px)
      )
    );
    --_vaadin-tabs-inset-inline: var(--_overhang);
  }

  slot:not([name])::slotted(vaadin-tabs[data-view-layout-span='gutter']:not([orientation='vertical'])) {
    margin-inline: calc((var(--_overhang) - var(--_vaadin-view-layout-gutter-extend)) * -1);
    /* Overrides the max-width of the Tabs, which would keep them in the content column. */
    max-inline-size: none;
  }

  .main::slotted(vaadin-tabs[data-view-layout-span='gutter']:not([orientation='vertical'])) {
    --_span-inset: calc(var(--vaadin-view-layout-content-inset) - var(--_overhang));
  }

  /* A gutter span reaches the layout edges when there's no space outside the gutters. */
  @container style(--_vaadin-view-layout-outer-inset: 0px) {
    :is(slot:not([name]), .main)::slotted([data-view-layout-span='gutter']) {
      border-inline-width: 0 !important;
      border-radius: 0 !important;
    }
  }
`;
