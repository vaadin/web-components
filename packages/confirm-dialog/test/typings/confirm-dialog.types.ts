import '../../vaadin-confirm-dialog.js';
import type { LitElement } from 'lit';
import type { ElementMixinClass } from '@vaadin/component-base/src/element-mixin.js';
import type { ThemePropertyMixinClass } from '@vaadin/vaadin-themable-mixin/vaadin-theme-property-mixin.js';
import type { ConfirmDialogClosedEvent, ConfirmDialogOpenedChangedEvent } from '../../vaadin-confirm-dialog.js';

const assertType = <TExpected>(actual: TExpected) => actual;

const dialog = document.createElement('vaadin-confirm-dialog');
assertType<LitElement>(dialog);

// Mixins
assertType<ElementMixinClass>(dialog);
assertType<ThemePropertyMixinClass>(dialog);

// Properties
assertType<boolean>(dialog.opened);
assertType<boolean>(dialog.noCloseOnEsc);
assertType<boolean>(dialog.cancelButtonVisible);
assertType<boolean>(dialog.rejectButtonVisible);
assertType<string>(dialog.header);
assertType<number | null | undefined>(dialog.headingLevel);
assertType<string | null | undefined>(dialog.message);
assertType<string>(dialog.confirmText);
assertType<string>(dialog.confirmTheme);
assertType<string>(dialog.cancelText);
assertType<string>(dialog.cancelTheme);
assertType<string>(dialog.rejectText);
assertType<string>(dialog.rejectTheme);
assertType<string | null>(dialog.height);
assertType<string | null>(dialog.width);

// Events
dialog.addEventListener('opened-changed', (event) => {
  assertType<ConfirmDialogOpenedChangedEvent>(event);
  assertType<boolean>(event.detail.value);
});

dialog.addEventListener('confirm', (event) => {
  assertType<Event>(event);
});

dialog.addEventListener('cancel', (event) => {
  assertType<Event>(event);
});

dialog.addEventListener('reject', (event) => {
  assertType<Event>(event);
});

dialog.addEventListener('closed', (event) => {
  assertType<ConfirmDialogClosedEvent>(event);
});
