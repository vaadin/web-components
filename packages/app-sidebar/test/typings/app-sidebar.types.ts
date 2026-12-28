import '../../vaadin-app-sidebar.js';
import type { ElementMixinClass } from '@vaadin/component-base/src/element-mixin.js';
import type { AppSidebar } from '../../vaadin-app-sidebar.js';

const assertType = <TExpected>(actual: TExpected) => actual;

const sidebar = document.createElement('vaadin-app-sidebar');

assertType<AppSidebar>(sidebar);
assertType<ElementMixinClass>(sidebar);
assertType<string | null | undefined>(sidebar.headerTitle);
