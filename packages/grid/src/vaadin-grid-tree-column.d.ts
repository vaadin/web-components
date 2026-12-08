/**
 * @license
 * Copyright (c) 2016 - 2026 Vaadin Ltd.
 * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
 */
import type { GridDefaultItem } from './vaadin-grid.js';
import type { GridColumn, GridColumnEventMap, GridColumnMixin } from './vaadin-grid-column.js';
import type { GridTreeColumnMixinClass } from './vaadin-grid-tree-column-mixin.js';

export type GridTreeColumnEventMap = GridColumnEventMap;

/**
 * `<vaadin-grid-tree-column>` is a helper element for the `<vaadin-grid>`
 * that provides default renderer and functionality for toggling tree/hierarchical items.
 *
 * #### Example:
 * ```html
 * <vaadin-grid>
 *  <vaadin-grid-tree-column path="name.first"></vaadin-grid-tree-column>
 *
 *  <vaadin-grid-column>
 *    ...
 * ```
 *
 * @fires {CustomEvent} hidden-changed - Fired when the `hidden` property changes.
 */
declare class GridTreeColumn<TItem = GridDefaultItem> extends HTMLElement {
  hidden: boolean;
}

interface GridTreeColumn<TItem = GridDefaultItem>
  extends GridTreeColumnMixinClass<TItem>, GridColumnMixin<TItem, GridColumn<TItem>>, GridColumn<TItem> {
  addEventListener<K extends keyof GridTreeColumnEventMap>(
    type: K,
    listener: (this: GridTreeColumn<TItem>, ev: GridTreeColumnEventMap[K]) => void,
    options?: AddEventListenerOptions | boolean,
  ): void;

  removeEventListener<K extends keyof GridTreeColumnEventMap>(
    type: K,
    listener: (this: GridTreeColumn<TItem>, ev: GridTreeColumnEventMap[K]) => void,
    options?: EventListenerOptions | boolean,
  ): void;
}

declare global {
  interface HTMLElementTagNameMap {
    'vaadin-grid-tree-column': GridTreeColumn<GridDefaultItem>;
  }
}

export { GridTreeColumn };
