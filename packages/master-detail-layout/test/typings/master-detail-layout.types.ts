import '../../vaadin-master-detail-layout.js';
import type { LitElement } from 'lit';
import type { ElementMixinClass } from '@vaadin/component-base/src/element-mixin.js';
import type { ThemableMixinClass } from '@vaadin/vaadin-themable-mixin/vaadin-themable-mixin.js';

const assertType = <TExpected>(value: TExpected) => value;

const layout = document.createElement('vaadin-master-detail-layout');
assertType<LitElement>(layout);

// Mixins
assertType<ElementMixinClass>(layout);
assertType<ThemableMixinClass>(layout);

// Properties
assertType<string | null | undefined>(layout.detailSize);
assertType<string | null | undefined>(layout.masterSize);
assertType<string | null | undefined>(layout.overlaySize);
assertType<'layout' | 'page'>(layout.overlayContainment);
assertType<boolean>(layout.expandMaster);
assertType<boolean>(layout.expandDetail);
assertType<'horizontal' | 'vertical'>(layout.orientation);
assertType<boolean>(layout.noAnimation);
assertType<boolean>(layout.forceOverlay);

// Events
layout.addEventListener('backdrop-click', (event) => {
  assertType<Event>(event);
});

layout.addEventListener('detail-escape-press', (event) => {
  assertType<Event>(event);
});
