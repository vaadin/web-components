/**
 * @license
 * Copyright (c) 2023 - 2026 Vaadin Ltd.
 * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
 */
import '@vaadin/component-base/src/styles/style-props.js';
import { css } from 'lit';
import { screenReaderOnly } from '@vaadin/a11y-base/src/styles/sr-only-styles.js';
import { sharedChildrenStyles, sharedStyles } from './vaadin-side-nav-shared-base-styles.js';

const sideNav = css`
  :host {
    white-space: nowrap;
    touch-action: manipulation;
  }

  [part='label'] {
    align-self: start;
    display: flex;
    align-items: center;
    justify-content: start;
    gap: var(--vaadin-side-nav-item-gap, var(--vaadin-gap-s));
    padding: var(
      --vaadin-side-nav-item-padding,
      var(--vaadin-padding-block-container) var(--vaadin-padding-inline-container)
    );
    font-size: var(--vaadin-side-nav-label-font-size, max(11px, 0.875em));
    font-weight: var(--vaadin-side-nav-label-font-weight, 500);
    color: var(--vaadin-side-nav-label-color, var(--vaadin-text-color-secondary));
    line-height: var(--vaadin-side-nav-label-line-height, inherit);
    border-radius: var(--vaadin-side-nav-item-border-radius, var(--vaadin-radius-m));
    touch-action: manipulation;
    min-width: 0;
    max-width: 100%;
  }

  [part='label']:focus-visible {
    outline: var(--vaadin-focus-ring-width) solid var(--vaadin-focus-ring-color);
  }

  ::slotted([slot='label']) {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    margin: 0;
  }

  slot.sr-only {
    display: block;
  }

  :host([mode^='icon']) [part='label'] {
    align-self: stretch;
    justify-content: center;
  }

  :host([mode^='icon']:not([collapsible])) [part='label'] {
    padding-block: var(--vaadin-padding-s);
  }

  :host([mode^='icon']:not([collapsible])) [part='label'] slot {
    display: none;
  }

  :host([mode^='icon']:not([collapsible])) [part='label']::before {
    content: '';
    flex: 1;
    border-top: 1px solid var(--vaadin-border-color-secondary);
  }
`;

export const sideNavStyles = [sharedStyles, sharedChildrenStyles, screenReaderOnly, sideNav];

export const sideNavSlotStyles = css`
  :where(vaadin-side-nav:has(> [has-prefix]), vaadin-side-nav-item:has(> [slot='children'][has-prefix]))::part(
    children
  ) {
    --_icon-indent: calc(var(--_icon-indent-2, 0) + 1);
  }

  :where(vaadin-side-nav-item[has-prefix])::part(content) {
    --_icon-indent: calc(var(--_icon-indent-2) - 1);
  }

  :where(vaadin-side-nav-item[has-prefix]:has(> [slot='children'][has-prefix]))::part(children) {
    --_level: var(--_level-2, 0);
  }

  vaadin-side-nav:not(:has([slot='label']))::part(label) {
    display: none;
  }
`;
