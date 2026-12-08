/**
 * @license
 * Copyright (c) 2026 - 2026 Vaadin Ltd.
 * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
 */
import type { Constructor } from '@open-wc/dedupe-mixin';
import type { I18nMixinClass } from '@vaadin/component-base/src/i18n-mixin.js';
import type { SlotStylesMixinClass } from '@vaadin/component-base/src/slot-styles-mixin.js';

export type GridColumnConfiguratorColumnOrder = 'actual' | 'alphabetic';

export interface GridColumnConfiguratorI18n {
  title?: string;
  searchFieldLabel?: string;
  sortAlphabetically?: string;
  allColumns?: string;
  filteredColumns?: string;
  filterResultNone?: string;
  filterResultOne?: string;
  filterResultMany?: string;
}

export declare function GridColumnConfiguratorMixin<T extends Constructor<HTMLElement>>(
  base: T,
): Constructor<GridColumnConfiguratorMixinClass> &
  Constructor<I18nMixinClass<GridColumnConfiguratorI18n>> &
  Constructor<SlotStylesMixinClass> &
  T;

export declare class GridColumnConfiguratorMixinClass {
  /**
   * The id of the grid to be used as `target` value.
   * The grid should be in the DOM by the time when
   * the attribute is set, otherwise a warning is shown.
   */
  for: string | undefined;

  /**
   * Reference to the grid whose columns to configure.
   *
   * Defaults to a grid referenced with `for` attribute, in
   * which case it must be located in the same shadow scope.
   */
  target: HTMLElement | undefined;

  /**
   * When true, a field to search the list of columns is shown.
   * @attr {boolean} search-field-visible
   */
  searchFieldVisible: boolean;

  /**
   * When true, a button to sort the list of columns alphabetically is shown.
   * @attr {boolean} sort-button-visible
   */
  sortButtonVisible: boolean;

  /**
   * The order of the column list: `actual` lists columns in the order
   * of the grid, `alphabetic` sorts them by name. The order of the
   * columns in the grid does not change.
   * @attr {actual|alphabetic} column-order
   */
  columnOrder: GridColumnConfiguratorColumnOrder;

  /**
   * The `aria-level` of the title heading.
   * @attr {number} heading-level
   */
  headingLevel: number;

  /**
   * The object used to localize this component. To change the default
   * localization, set this to an object that provides all properties, or
   * just the individual properties you want to change.
   *
   * The object has the following JSON structure and default values:
   * ```js
   * {
   *   title: 'Columns',
   *   searchFieldLabel: 'Search columns',
   *   sortAlphabetically: 'Sort alphabetically',
   *   allColumns: 'All columns',
   *   filteredColumns: 'All filtered columns',
   *   filterResultNone: 'No matching columns',
   *   filterResultOne: '1 matching column',
   *   filterResultMany: '{count} matching columns'
   * }
   * ```
   */
  i18n: GridColumnConfiguratorI18n | undefined;
}
