import '../../vaadin-horizontal-layout.js';
import type { LitElement } from 'lit';
import type { ElementMixinClass } from '@vaadin/component-base/src/element-mixin.js';
import type { ThemableMixinClass } from '@vaadin/vaadin-themable-mixin/vaadin-themable-mixin.js';

const assertType = <TExpected>(value: TExpected) => value;

const layout = document.createElement('vaadin-horizontal-layout');
assertType<LitElement>(layout);

// Mixins
assertType<ElementMixinClass>(layout);
assertType<ThemableMixinClass>(layout);
