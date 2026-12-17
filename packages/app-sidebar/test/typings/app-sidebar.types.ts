import '../../vaadin-app-sidebar.js';
import type { LitElement } from 'lit';
import type { ElementMixinClass } from '@vaadin/component-base/src/element-mixin.js';
import type { AppSidebar } from '../../vaadin-app-sidebar.js';

const assertType = <TExpected>(actual: TExpected) => actual;

const sidebar = document.createElement('vaadin-app-sidebar');
assertType<LitElement>(sidebar);

assertType<AppSidebar>(sidebar);
assertType<ElementMixinClass>(sidebar);
