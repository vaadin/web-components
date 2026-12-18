/**
 * @license
 * Copyright (c) 2026 - 2026 Vaadin Ltd.
 * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
 */
import type { Constructor } from '@open-wc/dedupe-mixin';
import type { KeyboardDirectionMixinClass } from '@vaadin/a11y-base/src/keyboard-direction-mixin.js';
import type { I18nMixinClass } from '@vaadin/component-base/src/i18n-mixin.js';
import type { SlotStylesMixinClass } from '@vaadin/component-base/src/slot-styles-mixin.js';

export type GridColumnConfiguratorListOrder = 'actual' | 'alphabetic';

export interface GridColumnConfiguratorI18n {
  title?: string;
  searchFieldLabel?: string;
  sortAlphabetically?: string;
  allColumns?: string;
  matchingColumns?: string;
  searchResult?: {
    none?: string;
    one?: string;
    many?: string;
  };
}

export declare function GridColumnConfiguratorMixin<T extends Constructor<HTMLElement>>(
  base: T,
): Constructor<GridColumnConfiguratorMixinClass> &
  Constructor<I18nMixinClass<GridColumnConfiguratorI18n>> &
  Constructor<KeyboardDirectionMixinClass> &
  Constructor<SlotStylesMixinClass> &
  T;

export declare class GridColumnConfiguratorMixinClass {
  /**
   * The id of the grid to be used as `target` value.
   * When the grid is not in the DOM by the time the
   * attribute is set, a warning is shown, and the grid
   * is used once it is added. When the grid is removed
   * from the DOM, `target` is cleared.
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
   * When true, the title is not shown. The text of the title is set
   * with the `title` property of `i18n`.
   * @attr {boolean} title-hidden
   */
  titleHidden: boolean;

  /**
   * When true, the checkbox that shows or hides all columns at once
   * is not shown. While the list is searched, the checkbox applies
   * to the matching columns only.
   * @attr {boolean} all-columns-checkbox-hidden
   */
  allColumnsCheckboxHidden: boolean;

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
   * of the grid, `alphabetic` sorts them by name, within their group.
   * The order of the columns in the grid does not change.
   * @attr {actual|alphabetic} list-order
   */
  listOrder: GridColumnConfiguratorListOrder;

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
   *   matchingColumns: 'All matching columns',
   *   searchResult: {
   *     none: 'No matching columns',
   *     one: '1 matching column',
   *     many: '{count} matching columns'
   *   }
   * }
   * ```
   *
   * The `searchResult` strings are announced to screen readers after
   * the user searches the list.
   * `{count}` is replaced with the number of matching columns.
   */
  i18n: GridColumnConfiguratorI18n | undefined;

  /**
   * Moves focus to the checkbox of the first listed column that the user
   * can show and hide.
   */
  focus(options?: FocusOptions): void;
}
