import '../../vaadin-date-time-picker.js';
import type { LitElement } from 'lit';
import type { DisabledMixinClass } from '@vaadin/a11y-base/src/disabled-mixin.js';
import type { FocusMixinClass } from '@vaadin/a11y-base/src/focus-mixin.js';
import type { ElementMixinClass } from '@vaadin/component-base/src/element-mixin.js';
import type { I18nMixinClass } from '@vaadin/component-base/src/i18n-mixin.js';
import type { DatePickerDateMetadataProvider } from '@vaadin/date-picker/src/vaadin-date-picker.js';
import type { FieldMixinClass } from '@vaadin/field-base/src/field-mixin.js';
import type { LabelMixinClass } from '@vaadin/field-base/src/label-mixin.js';
import type { ValidateMixinClass } from '@vaadin/field-base/src/validate-mixin.js';
import type { ThemableMixinClass } from '@vaadin/vaadin-themable-mixin/vaadin-themable-mixin.js';
import type { DateTimePickerI18n, DateTimePickerMixinClass } from '../../src/vaadin-date-time-picker-mixin.js';
import type {
  DateTimePicker,
  DateTimePickerChangeEvent,
  DateTimePickerInvalidChangedEvent,
  DateTimePickerValidatedEvent,
  DateTimePickerValueChangedEvent,
} from '../../vaadin-date-time-picker.js';

const assertType = <TExpected>(actual: TExpected) => actual;

const picker = document.createElement('vaadin-date-time-picker');
assertType<LitElement>(picker);

// Mixins
assertType<DateTimePickerMixinClass>(picker);
assertType<DisabledMixinClass>(picker);
assertType<ElementMixinClass>(picker);
assertType<FieldMixinClass>(picker);
assertType<FocusMixinClass>(picker);
assertType<I18nMixinClass<DateTimePickerI18n>>(picker);
assertType<LabelMixinClass>(picker);
assertType<ThemableMixinClass>(picker);
assertType<ValidateMixinClass>(picker);

picker.addEventListener('change', (event) => {
  assertType<DateTimePickerChangeEvent>(event);
  assertType<DateTimePicker>(event.target);
});

picker.addEventListener('invalid-changed', (event) => {
  assertType<DateTimePickerInvalidChangedEvent>(event);
  assertType<boolean>(event.detail.value);
});

picker.addEventListener('value-changed', (event) => {
  assertType<DateTimePickerValueChangedEvent>(event);
  assertType<string>(event.detail.value);
});

picker.addEventListener('validated', (event) => {
  assertType<DateTimePickerValidatedEvent>(event);
  assertType<boolean>(event.detail.valid);
});

assertType<boolean>(picker.required);
assertType<boolean>(picker.invalid);
assertType<boolean>(picker.disabled);
assertType<boolean>(picker.readonly);
assertType<string | null | undefined>(picker.errorMessage);
assertType<string>(picker.value);
assertType<string | null | undefined>(picker.name);
assertType<string | undefined>(picker.min);
assertType<string | undefined>(picker.max);
assertType<string | null | undefined>(picker.helperText);
assertType<string | null | undefined>(picker.label);
assertType<string | null | undefined>(picker.datePlaceholder);
assertType<string | null | undefined>(picker.timePlaceholder);
assertType<string | null | undefined>(picker.initialPosition);
assertType<string | null | undefined>(picker.defaultTime);
assertType<number | null | undefined>(picker.step);
assertType<boolean | null | undefined>(picker.showWeekNumbers);
assertType<boolean | null | undefined>(picker.autoOpenDisabled);
assertType<boolean | null | undefined>(picker.autofocus);
assertType<() => boolean>(picker.validate);
assertType<() => boolean>(picker.checkValidity);
assertType<DatePickerDateMetadataProvider | null | undefined>(picker.dateMetadataProvider);
assertType<() => void>(picker.clearCache);

// I18n
assertType<DateTimePickerI18n>({});
assertType<DateTimePickerI18n>({ dateLabel: 'Date', timeLabel: 'Time' });
assertType<DateTimePickerI18n>({ cancel: 'Cancel' });
assertType<DateTimePickerI18n>({ formatDate: (_date) => 'formatted date' });
