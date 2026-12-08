/**
 * @license
 * Copyright (c) 2026 - 2026 Vaadin Ltd.
 * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
 */
import { ElementMixin } from '@vaadin/component-base/src/element-mixin.js';
import { ThemableMixin } from '@vaadin/vaadin-themable-mixin/vaadin-themable-mixin.js';
import {
  type GridColumnConfiguratorListOrder,
  GridColumnConfiguratorMixin,
} from './vaadin-grid-column-configurator-mixin.js';

export {
  GridColumnConfiguratorListOrder,
  GridColumnConfiguratorI18n,
} from './vaadin-grid-column-configurator-mixin.js';

/**
 * Fired when the `listOrder` property changes.
 */
export type GridColumnConfiguratorListOrderChangedEvent = CustomEvent<{ value: GridColumnConfiguratorListOrder }>;

export interface GridColumnConfiguratorCustomEventMap {
  'list-order-changed': GridColumnConfiguratorListOrderChangedEvent;
}

export type GridColumnConfiguratorEventMap = HTMLElementEventMap & GridColumnConfiguratorCustomEventMap;

/**
 * `<vaadin-grid-column-configurator>` is a Web Component for showing and
 * hiding the columns of a `<vaadin-grid>`. It renders a checkbox for each
 * column, nested for column groups, and updates when the columns change.
 *
 * ```html
 * <vaadin-grid id="grid">
 *   <vaadin-grid-column path="firstName"></vaadin-grid-column>
 *   <vaadin-grid-column path="lastName"></vaadin-grid-column>
 * </vaadin-grid>
 * <vaadin-grid-column-configurator for="grid"></vaadin-grid-column-configurator>
 * ```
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
 */
declare class GridColumnConfigurator extends GridColumnConfiguratorMixin(ElementMixin(ThemableMixin(HTMLElement))) {
  addEventListener<K extends keyof GridColumnConfiguratorEventMap>(
    type: K,
    listener: (this: GridColumnConfigurator, ev: GridColumnConfiguratorEventMap[K]) => void,
    options?: AddEventListenerOptions | boolean,
  ): void;

  removeEventListener<K extends keyof GridColumnConfiguratorEventMap>(
    type: K,
    listener: (this: GridColumnConfigurator, ev: GridColumnConfiguratorEventMap[K]) => void,
    options?: EventListenerOptions | boolean,
  ): void;
}

declare global {
  interface HTMLElementTagNameMap {
    'vaadin-grid-column-configurator': GridColumnConfigurator;
  }
}

export { GridColumnConfigurator };
