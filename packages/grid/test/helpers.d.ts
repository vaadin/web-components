import type { Grid } from '../vaadin-grid.js';

export function flushGrid(grid: Grid): void;

export function getHeaderCellContent(grid: Grid, row: number, col: number): HTMLElement;

export function dragAndDropOver(source: HTMLElement, target: HTMLElement): void;

export function getRows(container: HTMLElement): HTMLTableRowElement[];

export function getRowCells(row: HTMLTableRowElement): HTMLTableCellElement[];
