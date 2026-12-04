/**
 * @license
 * Copyright (c) 2026 - 2026 Vaadin Ltd.
 * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
 */
import '@vaadin/component-base/src/styles/style-props.js';
import { css, html, LitElement } from 'lit';
import { defineCustomElement } from '@vaadin/component-base/src/define.js';
import { ElementMixin } from '@vaadin/component-base/src/element-mixin.js';
import { PolylitMixin } from '@vaadin/component-base/src/polylit-mixin.js';

/**
 * Groups optional breadcrumbs above a title, description, and actions. Use a native heading in the
 * title slot to choose its semantic level. Add theme="view-title" to opt into title
 * typography, and theme="section" to the host for the smaller visual treatment.
 * @customElement vaadin-view-header
 */
class ViewHeader extends ElementMixin(PolylitMixin(LitElement)) {
  static get is() {
    return 'vaadin-view-header';
  }

  static get experimental() {
    return 'viewLayoutComponent';
  }

  static get styles() {
    return css`
      :host {
        --_title-size: 1.875rem;
        --_title-weight: 650;
        --_title-spacing: -0.025em;
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        grid-auto-columns: fit-content(50%);
        align-content: start;
        container-type: inline-size;
        container-name: view-header;
      }

      :host([hidden]),
      slot[hidden] {
        display: none;
      }

      ::slotted([slot='breadcrumbs']) {
        grid-column: 1 / span 2;
        grid-row: 1;
        min-inline-size: 0;
        margin-block-end: var(--vaadin-gap-s);
      }

      ::slotted([slot='title']),
      ::slotted([slot='description']) {
        grid-column: 1;
        min-inline-size: 0;
        overflow-wrap: anywhere;
      }

      ::slotted([slot='title']) {
        grid-row: 2;
      }

      :host([theme~='section']) {
        --_title-size: 1rem;
        --_title-weight: 600;
        --_title-spacing: normal;
      }

      ::slotted([slot='title'][theme~='view-title']) {
        margin: 0 !important;
        font-size: var(--vaadin-view-header-title-font-size, var(--_title-size)) !important;
        font-weight: var(--vaadin-view-header-title-font-weight, var(--_title-weight)) !important;
        line-height: var(--vaadin-view-header-title-line-height, 1.2) !important;
        letter-spacing: var(--vaadin-view-header-title-letter-spacing, var(--_title-spacing)) !important;
        color: var(--vaadin-view-header-title-color, var(--vaadin-text-color)) !important;
        font-style: var(--vaadin-view-header-title-font-style, normal) !important;
        text-transform: var(--vaadin-view-header-title-text-transform, none) !important;
      }

      ::slotted([slot='description']) {
        grid-row: 3;
        margin: 0.375rem 0 0 !important;
        font-size: var(--vaadin-view-header-description-font-size, 0.9375rem);
        line-height: var(--vaadin-view-header-description-line-height, 1.45);
        color: var(--vaadin-view-header-description-color, var(--vaadin-text-color-secondary));
      }

      slot[name='actions']:not([hidden]) {
        grid-column: 2;
        grid-row: 2 / span 2;
        margin-inline-start: var(--vaadin-gap-m);
        align-self: start;
        display: grid;
        grid-auto-flow: column;
        align-items: center;
        gap: var(--vaadin-gap-s);
      }

      @container view-header (max-width: 24rem) {
        slot[name='actions']:not([hidden]) {
          grid-column: 1;
          grid-row: 4;
          margin-inline-start: 0;
          margin-block-start: var(--vaadin-gap-m);
          grid-auto-flow: row;
          grid-template-columns: repeat(auto-fit, minmax(min(100%, 8rem), 1fr));
          justify-items: start;
        }
      }
    `;
  }

  /** @protected */
  render() {
    return html`
      <slot name="breadcrumbs"></slot>
      <slot name="title"></slot>
      <slot name="description"></slot>
      <slot name="actions" part="actions" hidden @slotchange="${this.__updateActions}"></slot>
    `;
  }

  /** @private */
  __updateActions(event) {
    const slot = event.target;
    slot.hidden = slot.assignedElements({ flatten: true }).length === 0;
  }
}

defineCustomElement(ViewHeader);

export { ViewHeader };
