/**
 * @license
 * Copyright (c) 2026 - 2026 Vaadin Ltd.
 * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
 */
import '@vaadin/component-base/src/styles/style-props.js';
import { css } from 'lit';
import { addGlobalStyles } from '@vaadin/component-base/src/css-utils.js';

// Register in the document so the number interpolates across the shadow boundary.
addGlobalStyles(
  'vaadin-view-layout',
  css`
    @property --vaadin-view-footer-progress {
      syntax: '<number>';
      inherits: false;
      initial-value: 0;
    }

    @property --vaadin-view-title-progress {
      syntax: '<number>';
      inherits: true;
      initial-value: 1;
    }
  `,
);

// Keep the marker and the named timeline in the same tree scope.
export const viewTitleSlotStyles = css`
  @supports (animation-timeline: scroll(self block)) and (animation-range: 0% 48px) {
    vaadin-view-layout {
      --vaadin-view-title-progress: 1;
      --_header-reveal-timeline: --vaadin-view-scroll;
      --_header-reveal-range: 0% min(48px, 100%);
      scroll-timeline: --vaadin-view-scroll block;
      animation: vaadin-reveal-view-title auto linear both;
      animation-timeline: var(--_header-reveal-timeline);
      animation-range: var(--_header-reveal-range);
    }

    vaadin-view-layout:has(> .view-title-trigger:is(:not([slot]), [slot=''])) > [slot='title'] {
      opacity: var(--vaadin-view-title-progress);
    }

    @supports (timeline-scope: --vaadin-view-title) and (animation-range: exit 0% exit 100%) and
      (anchor-scope: --vaadin-view-header) and (top: anchor-size(--vaadin-view-header block)) {
      vaadin-view-layout:has(> .view-title-trigger:is(:not([slot]), [slot=''])) {
        timeline-scope: --vaadin-view-title;
        position: relative;
        anchor-scope: --vaadin-view-header, --vaadin-view-marker;
        --_header-reveal-timeline: --vaadin-view-title;
        --_header-reveal-range: exit 0% exit 100%;

        &::part(header) {
          anchor-name: --vaadin-view-header;
        }

        & > .view-title-trigger:is(:not([slot]), [slot='']) {
          anchor-name: --vaadin-view-marker;
        }

        /* Track a box one header height above the marker. Its exit coincides with
           the real marker passing behind the sticky header. */
        &::after {
          display: block;
          inset: auto;
          margin: 0;
          translate: none;
          content: '';
          position: absolute;
          inset-block-start: calc(anchor(--vaadin-view-marker top) - anchor-size(--vaadin-view-header block, 0px));
          block-size: anchor-size(--vaadin-view-marker block);
          inline-size: 0;
          pointer-events: none;
          view-timeline-name: --vaadin-view-title;
        }
      }
    }

    vaadin-view-layout
      > [theme~='header-reveal']:is([slot='header'], [slot='header-prefix'], [slot='header-suffix'], [slot='title']) {
      opacity: var(--vaadin-view-title-progress);
      animation: vaadin-reveal-header-controls auto linear both;
      animation-timeline: var(--_header-reveal-timeline);
      animation-range: var(--_header-reveal-range);
    }

    /* Visibility becomes visible between the endpoints, as soon as the fade begins. */
    @keyframes vaadin-reveal-header-controls {
      from {
        visibility: hidden;
      }

      to {
        visibility: visible;
      }
    }

    @keyframes vaadin-reveal-view-title {
      from {
        --vaadin-view-title-progress: 0;
      }

      to {
        --vaadin-view-title-progress: 1;
      }
    }
  }
`;

// Style the exposed Tabs parts in the same tree as the slotted strip.
export const viewTabsSlotStyles = css`
  vaadin-view-layout > vaadin-tabs[edge-to-edge]:not([orientation='vertical']):is(:not([slot]), [slot='']) {
    --_view-tabs-inset: max(var(--_view-gutter), (100% - var(--vaadin-view-layout-content-max-width, 100%)) / 2);
    padding-inline: 0;
    border-inline-width: 0;
    border-radius: 0;

    &::part(tabs) {
      /* Tabs measures item offsets relative to the scrolling viewport. */
      position: relative;
      min-inline-size: 0;
      padding-inline: 0;
      margin-inline: var(--_view-tabs-inset);
    }

    &::part(back-button) {
      inset-inline-start: var(--_view-tabs-inset);
    }

    &::part(forward-button) {
      inset-inline-end: var(--_view-tabs-inset);
    }
  }
`;

export const viewLayoutStyles = css`
  :host {
    --_view-gutter: var(--vaadin-view-layout-padding-inline, var(--vaadin-padding-l, 16px));
    --_view-block-padding: var(--vaadin-view-layout-padding-block, var(--vaadin-padding-m, 12px));
    display: flex;
    flex-direction: column;
    height: 100%;
    --_view-surface: color-mix(in srgb, var(--vaadin-background-color) 80%, transparent);
  }

  /* Draw the inherited scroller indicators at the inner edges of the sticky regions. */
  :host::before,
  :host::after {
    display: none;
  }

  [part='header'] {
    inset-block-start: 0;
    padding-inline: var(--_view-block-padding);
    background-color: transparent;
  }

  :host([overflow~='top']) [part='header'] {
    background-color: color-mix(
      in srgb,
      var(--vaadin-view-layout-header-background, var(--_view-surface)) calc(var(--vaadin-view-title-progress) * 100%),
      transparent
    );
  }

  [part='footer'] {
    inset-block-end: 0;
    padding-inline: var(--_view-gutter);
    background-color: color-mix(
      in srgb,
      var(--vaadin-view-layout-footer-background, var(--_view-surface)) calc(var(--vaadin-view-footer-progress) * 100%),
      transparent
    );
  }

  :host([overflow~='bottom']) [part='footer'] {
    --vaadin-view-footer-progress: 1;
  }

  @supports (animation-timeline: scroll(nearest block)) and (animation-range: calc(100% - 48px) 100%) {
    [part='footer'] {
      animation: fade-view-footer auto linear both;
      animation-timeline: scroll(nearest block);
      animation-range: max(0px, 100% - 48px) 100%;
    }

    @keyframes fade-view-footer {
      from {
        --vaadin-view-footer-progress: 1;
      }

      to {
        --vaadin-view-footer-progress: 0;
      }
    }
  }

  [part='header'],
  [part='footer'] {
    position: sticky;
    z-index: 1;
    flex: none;
    backdrop-filter: blur(12px);
    display: flex;
    padding-block: var(--_view-block-padding);
    align-items: center;
    gap: var(--vaadin-gap-s, 0.5rem);
  }

  :host([theme~='constrain-header']) [part='header'],
  :host([theme~='constrain-footer']) [part='footer'] {
    --_column-inset: calc((100% - var(--vaadin-view-layout-content-max-width, 100%)) / 2);
    padding-inline: max(var(--_view-gutter), var(--_column-inset));
  }

  :host(:not([has-header], [has-title], [has-header-prefix], [has-header-suffix])) [part='header'],
  :host(:not([has-footer])) [part='footer'] {
    display: none;
  }

  ::slotted([slot='title'][theme~='view-title']) {
    margin: 0 !important;
    font-size: var(--vaadin-view-layout-title-font-size, inherit) !important;
    font-weight: var(--vaadin-view-layout-title-font-weight, 600) !important;
    letter-spacing: inherit !important;
    line-height: var(--vaadin-view-layout-title-line-height, inherit) !important;
    color: var(--vaadin-view-layout-title-color, var(--vaadin-text-color)) !important;
    font-style: normal !important;
    text-transform: none !important;
  }

  :host([has-title]:not([has-header-prefix], [has-header], [theme~='constrain-header'])) slot[name='title'] {
    display: flex;
    flex: 1;
    min-width: 0;
    margin-inline-start: calc(var(--_view-gutter) - var(--_view-block-padding));
  }

  ::slotted([slot='title']),
  ::slotted([slot='header']) {
    flex: 1;
    min-width: 0;
  }

  [part='content'] {
    flex: 1 0 auto;
    isolation: isolate;
    display: grid;
    place-content: start center;
    container-type: inline-size;
    grid-template-columns: minmax(
      0,
      min(100% - 2 * var(--_view-gutter), var(--vaadin-view-layout-content-max-width, 100%))
    );
    row-gap: var(--vaadin-gap-m, 12px);
    padding-block: var(--_view-block-padding);
  }

  [part='header']::after,
  [part='footer']::before {
    content: '';
    position: absolute;
    inset-inline: 0;
    block-size: var(--_overflow-indicator-height);
    pointer-events: none;
    opacity: 0;
  }

  [part='header']::after {
    inset-block-start: 100%;
    background: linear-gradient(to bottom, var(--_overflow-indicator-color) 1px, transparent);
  }

  [part='footer']::before {
    inset-block-end: 100%;
    background: linear-gradient(to top, var(--_overflow-indicator-color) 1px, transparent);
  }

  :host(:is([has-title], [has-header], [has-header-prefix], [has-header-suffix])) {
    --vaadin-scroller-overflow-indicator-top-opacity: 1;
  }

  :host([has-footer]) {
    --vaadin-scroller-overflow-indicator-bottom-opacity: 1;
  }

  :host([overflow~='top']) [part='header']::after {
    opacity: var(--vaadin-scroller-overflow-indicator-top-opacity);
  }

  :host([overflow~='bottom']) [part='footer']::before {
    opacity: var(--vaadin-scroller-overflow-indicator-bottom-opacity);
  }

  [part='content'] ::slotted(:is(p, h1, h2, h3, h4, h5, h6)) {
    margin-block: 0;
  }

  [part='content'] ::slotted([edge-to-edge]) {
    box-sizing: border-box;
    inline-size: 100cqi;
    max-inline-size: none;
    margin-inline: calc(50% - 50cqi);
  }

  [part='content'] ::slotted(vaadin-grid[edge-to-edge]) {
    --_grid-edge-padding: var(--_view-gutter);
    padding-inline: 0;
    border-inline-width: 0;
    border-radius: 0;
  }

  :host([has-header]) ::slotted([slot='title']) {
    display: none;
  }
`;
