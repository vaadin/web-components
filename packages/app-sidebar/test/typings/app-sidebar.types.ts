import '../../vaadin-app-sidebar.js';
import '../../vaadin-app-sidebar-rail-toggle.js';
import type { ElementMixinClass } from '@vaadin/component-base/src/element-mixin.js';
import type { I18nMixinClass } from '@vaadin/component-base/src/i18n-mixin.js';
import type { SideNavMode } from '@vaadin/side-nav/src/vaadin-side-nav.js';
import type { AppSidebar } from '../../vaadin-app-sidebar.js';
import type { AppSidebarRailToggle, AppSidebarRailToggleI18n } from '../../vaadin-app-sidebar-rail-toggle.js';

const assertType = <TExpected>(actual: TExpected) => actual;

const sidebar = document.createElement('vaadin-app-sidebar');

assertType<AppSidebar>(sidebar);
assertType<ElementMixinClass>(sidebar);
assertType<string | null | undefined>(sidebar.headerTitle);
assertType<boolean>(sidebar.rail);
assertType<SideNavMode>(sidebar.railMode);

const toggle = document.createElement('vaadin-app-sidebar-rail-toggle');

assertType<AppSidebarRailToggle>(toggle);
assertType<ElementMixinClass>(toggle);
assertType<I18nMixinClass<AppSidebarRailToggleI18n>>(toggle);
assertType<AppSidebarRailToggleI18n | undefined>(toggle.i18n);
assertType<boolean>(toggle.rail);
assertType<SideNavMode>(toggle.railMode);
