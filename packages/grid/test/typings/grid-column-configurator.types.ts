import type { ElementMixinClass } from '@vaadin/component-base/src/element-mixin.js';
import type { I18nMixinClass } from '@vaadin/component-base/src/i18n-mixin.js';
import type { ThemableMixinClass } from '@vaadin/vaadin-themable-mixin/vaadin-themable-mixin.js';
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
assertType<ThemableMixinClass>(configurator);

// Properties
assertType<string | undefined>(configurator.for);
assertType<HTMLElement | undefined>(configurator.target);
assertType<boolean>(configurator.titleVisible);
assertType<boolean>(configurator.searchFieldVisible);
assertType<boolean>(configurator.sortButtonVisible);
assertType<boolean>(configurator.allColumnsCheckboxVisible);
assertType<boolean>(configurator.columnOptionsVisible);
assertType<number>(configurator.resizeStep);
assertType<GridColumnConfiguratorListOrder>(configurator.listOrder);
assertType<number>(configurator.headingLevel);
assertType<GridColumnConfiguratorI18n | undefined>(configurator.i18n);

// I18n
assertType<GridColumnConfiguratorI18n>({});
assertType<GridColumnConfiguratorI18n>({ title: 'title', searchFieldLabel: 'searchFieldLabel' });
assertType<GridColumnConfiguratorI18n>({ columnOptions: '{column} options', moveTowardsStart: 'Move left' });

// Events
configurator.addEventListener('list-order-changed', (event) => {
  assertType<GridColumnConfiguratorListOrderChangedEvent>(event);
  assertType<GridColumnConfiguratorListOrder>(event.detail.value);
});
