/**
 * @license
 * Copyright (c) 2026 - 2026 Vaadin Ltd.
 * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
 */

/**
 * Returns the context menu items for the options that the grid allows the
 * user to use for the column (or column group): moving, resizing and
 * freezing it. Each item has an `action` function that applies the option.
 *
 * @param {!HTMLElement} grid
 * @param {HTMLElement | undefined} column
 * @param {!Object} i18n the texts of the options
 * @param {number} resizeStep the number of pixels to grow and shrink a column by
 * @return {!Array<!Object>}
 */
export function getColumnOptions(grid, column, i18n, resizeStep) {
  if (!column || !grid?._columnTree) {
    return [];
  }

  // A group around a single column moves and freezes with the column
  let movable = column;
  while (movable.parentElement !== grid && grid._getChildColumns(movable.parentElement).length === 1) {
    movable = movable.parentElement;
  }

  const groups = [];
  if (grid.columnReorderingAllowed) {
    groups.push([
      {
        text: i18n.moveTowardsStart,
        keepOpen: true,
        disabled: !grid._canMoveColumn(movable, -1),
        action: () => grid._moveColumn(movable, -1),
      },
      {
        text: i18n.moveTowardsEnd,
        keepOpen: true,
        disabled: !grid._canMoveColumn(movable, 1),
        action: () => grid._moveColumn(movable, 1),
      },
    ]);
  }
  if (column.resizable && grid._columnTree.at(-1).includes(column)) {
    const disabled = !grid._canResizeColumn(column);
    groups.push([
      {
        text: i18n.grow,
        keepOpen: true,
        disabled,
        action: () => grid._resizeColumnBy(column, resizeStep),
      },
      {
        text: i18n.shrink,
        keepOpen: true,
        disabled,
        action: () => grid._resizeColumnBy(column, -resizeStep),
      },
      {
        text: i18n.autoWidth,
        keepOpen: true,
        disabled: disabled || grid._isColumnAutoSized(column),
        action: () => grid._autoSizeColumn(column),
      },
    ]);
  }
  if (grid._canFreezeColumn(movable)) {
    groups.push(
      [
        !movable.frozen && { text: i18n.freezeToStart, action: () => grid._freezeColumn(movable, 'start') },
        !movable.frozenToEnd && { text: i18n.freezeToEnd, action: () => grid._freezeColumn(movable, 'end') },
        (movable.frozen || movable.frozenToEnd) && {
          text: i18n.unfreeze,
          action: () => grid._freezeColumn(movable, null),
        },
      ].filter(Boolean),
    );
  }
  return groups.flatMap((group, index) => (index > 0 ? [{ component: 'hr' }, ...group] : group));
}

/**
 * Replaces the options of an open menu with the given ones in place, so that
 * a menu that stays open keeps the focused item.
 *
 * @param {!HTMLElement} menu
 * @param {!Array<!Object>} options
 */
export function updateColumnOptions(menu, options) {
  if (options.length === menu.items.length) {
    options.forEach((option, index) => Object.assign(menu.items[index], option));
  }
}
