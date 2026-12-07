/**
 * @license
 * Copyright (c) 2026 - 2026 Vaadin Ltd.
 * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
 */
import '@vaadin/button/src/vaadin-button.js';
import '@vaadin/checkbox/src/vaadin-checkbox.js';
import '@vaadin/icon/src/vaadin-icon.js';
import '@vaadin/text-field/src/vaadin-text-field.js';
import '@vaadin/tooltip/src/vaadin-tooltip.js';
import { html, LitElement } from 'lit';
import { defineCustomElement } from '@vaadin/component-base/src/define.js';
import { ElementMixin } from '@vaadin/component-base/src/element-mixin.js';
import { PolylitMixin } from '@vaadin/component-base/src/polylit-mixin.js';
import { LumoInjectionMixin } from '@vaadin/vaadin-themable-mixin/lumo-injection-mixin.js';
import { ThemableMixin } from '@vaadin/vaadin-themable-mixin/vaadin-themable-mixin.js';
import { gridColumnConfiguratorStyles } from './styles/vaadin-grid-column-configurator-base-styles.js';
import { GridColumnConfiguratorMixin } from './vaadin-grid-column-configurator-mixin.js';

/**
 * `<vaadin-grid-column-configurator>` is a Web Component for showing and
 * hiding the columns of a `<vaadin-grid>`. It renders a checkbox for each
 * column, nested for column groups, and updates when the columns change.
 *
 * ```html
 * <vaadin-grid-column-configurator></vaadin-grid-column-configurator>
 * ```
 *
 * ```js
 * configurator.grid = document.querySelector('vaadin-grid');
 * ```
 *
 * ### Styling
 *
 * The following shadow DOM parts are available for styling:
 *
 * Part name | Description
 * ----------|-------------
 * `header`  | The header with the title, the filter field and the column order toggle
 * `title`   | The title heading
 * `list`    | The scrollable `<ol>` element wrapping the column items
 *
 * The following state attributes are available for styling:
 *
 * Attribute         | Description
 * ------------------|-------------
 * `filter-expanded` | Set when the filter field is focused or has a value
 * `overflow`        | Set to `top`, `bottom`, both, or none, depending on the list scroll position
 *
 * The following custom CSS properties are available for styling:
 *
 * Custom CSS property                                |
 * :--------------------------------------------------|
 * `--vaadin-grid-column-configurator-divider-color` |
 * `--vaadin-grid-column-configurator-gap`           |
 *
 * See [Styling Components](https://vaadin.com/docs/latest/styling/styling-components) documentation.
 *
 * @fires {CustomEvent} column-order-changed - Fired when the `columnOrder` property changes.
 *
 * @customElement vaadin-grid-column-configurator
 * @extends HTMLElement
 * @mixes GridColumnConfiguratorMixin
 * @mixes ElementMixin
 * @mixes ThemableMixin
 */
class GridColumnConfigurator extends GridColumnConfiguratorMixin(
  ElementMixin(ThemableMixin(PolylitMixin(LumoInjectionMixin(LitElement)))),
) {
  static get is() {
    return 'vaadin-grid-column-configurator';
  }

  static get styles() {
    return gridColumnConfiguratorStyles;
  }

  /** @protected */
  render() {
    return html`
      <div part="header">
        <div part="title" id="title" role="heading" aria-level="${this.headingLevel}">
          ${this.__effectiveI18n.title}
        </div>
        <slot name="filter-field"></slot>
        <slot name="column-order-toggle"></slot>
      </div>
      <slot name="toggle-all"></slot>
      <ol part="list" role="list" aria-labelledby="title">
        <slot></slot>
      </ol>
    `;
  }
}

defineCustomElement(GridColumnConfigurator);

export { GridColumnConfigurator };
