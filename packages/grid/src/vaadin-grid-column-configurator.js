/**
 * @license
 * Copyright (c) 2026 - 2026 Vaadin Ltd.
 * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
 */
import '@vaadin/button/src/vaadin-button.js';
import '@vaadin/checkbox/src/vaadin-checkbox.js';
import '@vaadin/context-menu/src/vaadin-context-menu.js';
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
 * With `columnOptionsVisible` set, each column also gets a menu for moving,
 * resizing and freezing it, as far as the grid allows the user to do so.
 *
 * ```html
 * <vaadin-grid id="grid">
 *   <vaadin-grid-column path="firstName"></vaadin-grid-column>
 *   <vaadin-grid-column path="lastName"></vaadin-grid-column>
 * </vaadin-grid>
 * <vaadin-grid-column-configurator for="grid"></vaadin-grid-column-configurator>
 * ```
 *
 * Content with `slot="footer"` is shown below the list of columns.
 *
 * ### Styling
 *
 * The following shadow DOM parts are available for styling:
 *
 * Part name | Description
 * ----------|-------------
 * `header`  | The header with the title, the search field and the sort button
 * `title`   | The wrapper of the title heading
 * `list`    | The scrollable `<ol>` element wrapping the column items
 *
 * The following state attributes are available for styling:
 *
 * Attribute         | Description
 * ------------------|-------------
 * `search-expanded` | Set when the search field is focused or has a value, or when the title is not shown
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
 * @fires {CustomEvent} list-order-changed - Fired when the `listOrder` property changes.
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
      <div part="header" ?hidden="${!(this.titleVisible || this.searchFieldVisible || this.sortButtonVisible)}">
        <div part="title" ?hidden="${!this.titleVisible}"><slot name="title"></slot></div>
        <slot name="search-field"></slot>
        <slot name="sort-button"></slot>
      </div>
      <slot name="toggle-all"></slot>
      <ol part="list" role="list" aria-label="${this.__effectiveI18n.title}">
        <slot></slot>
      </ol>
      <slot name="column-options"></slot>
      <slot name="footer"></slot>
    `;
  }
}

defineCustomElement(GridColumnConfigurator);

export { GridColumnConfigurator };
