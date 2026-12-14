import '../../vaadin-header-layout.js';
import type { ElementMixinClass } from '@vaadin/component-base/src/element-mixin.js';
import type { ThemableMixinClass } from '@vaadin/vaadin-themable-mixin/vaadin-themable-mixin.js';
import type { HeaderLayout } from '../../vaadin-header-layout.js';

const assertType = <TExpected>(actual: TExpected) => actual;

const layout = document.createElement('vaadin-header-layout');

assertType<HeaderLayout>(layout);
assertType<ElementMixinClass>(layout);
assertType<ThemableMixinClass>(layout);
