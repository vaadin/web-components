export const NonGenericInterface = {
  EVENT_MAP: 0,
} as const;

export type NonGenericInterface = (typeof NonGenericInterface)[keyof typeof NonGenericInterface];

export type GenericElementInfo = Readonly<{
  numberOfGenerics: number;
  nonGenericInterfaces?: readonly NonGenericInterface[];
  typeConstraints?: string[];
}>;

export const genericElements = new Map<string, GenericElementInfo>([
  ['ComboBox', { numberOfGenerics: 1 }],
  ['Crud', { numberOfGenerics: 1 }],
  ['Dashboard', { numberOfGenerics: 1, typeConstraints: ['DashboardItem'] }],
  ['Grid', { numberOfGenerics: 1 }],
  ['GridColumn', { numberOfGenerics: 1, nonGenericInterfaces: [NonGenericInterface.EVENT_MAP] }],
  ['GridFilterColumn', { numberOfGenerics: 1, nonGenericInterfaces: [NonGenericInterface.EVENT_MAP] }],
  ['GridPro', { numberOfGenerics: 1 }],
  ['GridProEditColumn', { numberOfGenerics: 1 }],
  ['GridSelectionColumn', { numberOfGenerics: 1, nonGenericInterfaces: [NonGenericInterface.EVENT_MAP] }],
  ['GridSortColumn', { numberOfGenerics: 1, nonGenericInterfaces: [NonGenericInterface.EVENT_MAP] }],
  ['GridTreeColumn', { numberOfGenerics: 1, nonGenericInterfaces: [NonGenericInterface.EVENT_MAP] }],
  ['MultiSelectComboBox', { numberOfGenerics: 1 }],
  ['VirtualList', { numberOfGenerics: 1, nonGenericInterfaces: [NonGenericInterface.EVENT_MAP] }],
]);

export type EventSettings = Readonly<{
  remove?: readonly string[];
  makeUnknown?: readonly string[];
}>;

export const eventSettings = new Map<string, EventSettings>([
  ['ComboBox', { remove: ['vaadin-combo-box-dropdown-closed', 'vaadin-combo-box-dropdown-opened'] }],
  ['Grid', { makeUnknown: ['size-changed', 'data-provider-changed'] }],
  ['GridFilter', { remove: ['filter-changed'] }],
  ['GridPro', { makeUnknown: ['size-changed', 'data-provider-changed'] }],
]);

// Components that support the `theme` attribute (theme variants or propagation)
// but do not use `ThemableMixin` / expose `ThemePropertyMixinClass` in their type.
// These are generated with `createThemedComponent` so the `theme` prop is available.
export const themedElements = new Set<string>(['Switch', 'Breadcrumbs', 'BreadcrumbsItem', 'DateRangePicker']);

// Infrastructure packages whose elements are internal parts of other components.
// They get no React wrapper, like they get no web-types.
export const internalPackages = new Set<string>([
  '@vaadin/field-highlighter',
  '@vaadin/input-container',
  '@vaadin/overlay',
]);

export const elementToClassNamingConventionViolations = new Map<string, string>([['vaadin-tabsheet', 'TabSheet']]);
