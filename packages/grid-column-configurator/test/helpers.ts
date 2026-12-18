import { nextFrame } from '@vaadin/testing-helpers';
import type { Checkbox } from '@vaadin/checkbox/vaadin-checkbox.js';
import { flushGrid } from '@vaadin/grid/test/helpers.js';
import type { Grid } from '@vaadin/grid/vaadin-grid.js';
import type { GridColumnConfigurator } from '../vaadin-grid-column-configurator.js';

/** Returns the checkboxes of the listed columns, in list order. */
export function getCheckboxes(configurator: GridColumnConfigurator): Checkbox[] {
  return [...configurator.querySelectorAll<Checkbox>(':scope > li vaadin-checkbox')];
}

/** Returns the names of the listed columns, in list order. */
export function getLabels(configurator: GridColumnConfigurator): string[] {
  return getCheckboxes(configurator).map((checkbox) => checkbox.label!);
}

/** Returns the names of the listed columns, with the names of nested columns in nested arrays. */
export function getLabelTree(list: Element): Array<string | unknown[]> {
  return [...list.querySelectorAll(':scope > li')].flatMap((li) => {
    const label = li.querySelector<Checkbox>(':scope > vaadin-checkbox')!.label!;
    const childList = li.querySelector(':scope > ol');
    return childList ? [label, getLabelTree(childList)] : [label];
  });
}

export function getCheckbox(configurator: GridColumnConfigurator, label: string): Checkbox {
  return getCheckboxes(configurator).find((checkbox) => checkbox.label === label)!;
}

export function getAllColumnsCheckbox(configurator: GridColumnConfigurator): Checkbox {
  return configurator.querySelector<Checkbox>(':scope > [slot="toggle-all"]')!;
}

/** Toggles the checkbox like a click of the user does. */
export function toggle(checkbox: Checkbox): void {
  checkbox.querySelector('input')!.click();
}

/** Waits for the grid and the configurator to apply pending changes. */
export async function update(grid: Grid): Promise<void> {
  flushGrid(grid);
  await nextFrame();
}
