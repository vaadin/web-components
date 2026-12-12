import '../../vaadin-grid-column-configurator.js';
import type { ElementMixinClass } from '@vaadin/component-base/src/element-mixin.js';
import type { I18nMixinClass } from '@vaadin/component-base/src/i18n-mixin.js';
import type { GridColumnConfiguratorMixinClass } from '../../src/vaadin-grid-column-configurator-mixin.js';
import type {
  GridColumnConfigurator,
  GridColumnConfiguratorI18n,
  GridColumnConfiguratorListOrder,
  GridColumnConfiguratorListOrderChangedEvent,
} from '../../vaadin-grid-column-configurator.js';

const assertType = <TExpected>(actual: TExpected) => actual;

const configurator = document.createElement('vaadin-grid-column-configurator');

// Mixins
assertType<GridColumnConfigurator>(configurator);
assertType<GridColumnConfiguratorMixinClass>(configurator);
assertType<I18nMixinClass<GridColumnConfiguratorI18n>>(configurator);
assertType<ElementMixinClass>(configurator);

// Properties
assertType<string | undefined>(configurator.for);
assertType<HTMLElement | undefined>(configurator.target);
assertType<boolean>(configurator.titleHidden);
assertType<boolean>(configurator.allColumnsCheckboxHidden);
assertType<boolean>(configurator.searchFieldVisible);
assertType<boolean>(configurator.sortButtonVisible);
assertType<GridColumnConfiguratorListOrder>(configurator.listOrder);
assertType<number>(configurator.headingLevel);
assertType<GridColumnConfiguratorI18n | undefined>(configurator.i18n);

// Methods
assertType<(options?: FocusOptions) => void>(configurator.focus);

// List order
assertType<GridColumnConfiguratorListOrder>('actual');
assertType<GridColumnConfiguratorListOrder>('alphabetic');

// I18n
assertType<GridColumnConfiguratorI18n>({});
assertType<GridColumnConfiguratorI18n>({
  title: 'Columns',
  searchFieldLabel: 'Search columns',
  sortAlphabetically: 'Sort alphabetically',
  allColumns: 'All columns',
  matchingColumns: 'All matching columns',
  searchResultNone: 'No matching columns',
  searchResultOne: '1 matching column',
  searchResultMany: '{count} matching columns',
});

// Events
configurator.addEventListener('list-order-changed', (event) => {
  assertType<GridColumnConfiguratorListOrderChangedEvent>(event);
  assertType<GridColumnConfiguratorListOrder>(event.detail.value);
});
