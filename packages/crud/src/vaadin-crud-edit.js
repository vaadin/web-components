/**
 * @license
 * Copyright (c) 2000 - 2026 Vaadin Ltd.
 *
 * This program is available under Vaadin Commercial License and Service Terms.
 *
 *
 * See https://vaadin.com/commercial-license-and-service-terms for the full
 * license.
 */
import { html } from 'lit';
import { Button } from '@vaadin/button/src/vaadin-button.js';
import { defineCustomElement } from '@vaadin/component-base/src/define.js';
import { getClosestCell } from '@vaadin/grid/src/vaadin-grid-helpers.js';
import { crudEditStyles } from './styles/vaadin-crud-edit-base-styles.js';

/**
 * `<vaadin-crud-edit>` is a helper element for `<vaadin-grid-column>` that provides
 * an easily themable button that fires an `edit` event with the row item as detail
 * when clicked.
 *
 * Typical usage is in a `<vaadin-grid-column>` of a custom `<vaadin-grid>` inside
 * a `<vaadin-crud>` to enable editing.
 *
 * @slot tooltip - A `<vaadin-tooltip>` element.
 *
 * @csspart icon - The edit icon.
 *
 * @customElement vaadin-crud-edit
 * @extends Button
 */
class CrudEdit extends Button {
  static get is() {
    return 'vaadin-crud-edit';
  }

  static get styles() {
    return [super.styles, crudEditStyles];
  }

  static get properties() {
    return {
      /**
       * The accessible name of the button.
       *
       * @attr {string} aria-label
       */
      ariaLabel: {
        type: String,
        value: 'Edit',
        reflectToAttribute: true,
        sync: true,
      },
    };
  }

  /** @protected */
  render() {
    return html`
      <div part="icon"></div>
      <slot name="tooltip"></slot>
    `;
  }

  /** @protected */
  ready() {
    super.ready();
    this.addEventListener('click', this.__onClick);
  }

  /** @private */
  __onClick() {
    const tr = getClosestCell(this)?.__parentRow;
    if (!tr) {
      return;
    }
    /** @internal to not document it in CEM */
    tr.dispatchEvent(
      new CustomEvent('edit', { detail: { item: tr._item, index: tr.index }, bubbles: true, composed: true }),
    );
  }
}

defineCustomElement(CrudEdit);

export { CrudEdit };
