import '../../vaadin-app-sidebar.js';
import type { ElementMixinClass } from '@vaadin/component-base/src/element-mixin.js';
import type { SideNavMode } from '@vaadin/side-nav/src/vaadin-side-nav.js';
import type { AppSidebar, AppSidebarRailChangedEvent } from '../../vaadin-app-sidebar.js';

const assertType = <TExpected>(actual: TExpected) => actual;

const sidebar = document.createElement('vaadin-app-sidebar');

assertType<AppSidebar>(sidebar);
assertType<ElementMixinClass>(sidebar);
assertType<string | null | undefined>(sidebar.headerTitle);
assertType<boolean>(sidebar.rail);
assertType<SideNavMode>(sidebar.railMode);

sidebar.addEventListener('rail-changed', (event) => {
  assertType<AppSidebarRailChangedEvent>(event);
  assertType<boolean>(event.detail.value);
});
