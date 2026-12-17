import '../../vaadin-date-range-picker.js';
import type { LitElement } from 'lit';
import type { DisabledMixinClass } from '@vaadin/a11y-base/src/disabled-mixin.js';
import type { FocusMixinClass } from '@vaadin/a11y-base/src/focus-mixin.js';
import type { KeyboardMixinClass } from '@vaadin/a11y-base/src/keyboard-mixin.js';
import type { ElementMixinClass } from '@vaadin/component-base/src/element-mixin.js';
import type { I18nMixinClass } from '@vaadin/component-base/src/i18n-mixin.js';
import type { DatePickerDate } from '@vaadin/date-picker/src/vaadin-date-picker.js';
import type { FieldMixinClass } from '@vaadin/field-base/src/field-mixin.js';
import type { LabelMixinClass } from '@vaadin/field-base/src/label-mixin.js';
import type { ValidateMixinClass } from '@vaadin/field-base/src/validate-mixin.js';
import type {
  DateRangePicker,
  DateRangePickerChangeEvent,
  DateRangePickerI18n,
  DateRangePickerInvalidChangedEvent,
  DateRangePickerOpenedChangedEvent,
  DateRangePickerValidatedEvent,
  DateRangePickerValueChangedEvent,
} from '../../vaadin-date-range-picker.js';

const assertType = <TExpected>(actual: TExpected) => actual;

const picker = document.createElement('vaadin-date-range-picker');
assertType<LitElement>(picker);

assertType<DateRangePicker>(picker);

// Events
picker.addEventListener('change', (event) => {
  assertType<DateRangePickerChangeEvent>(event);
  assertType<DateRangePicker>(event.target);
});

picker.addEventListener('value-changed', (event) => {
  assertType<DateRangePickerValueChangedEvent>(event);
  assertType<string>(event.detail.value);
});

picker.addEventListener('invalid-changed', (event) => {
  assertType<DateRangePickerInvalidChangedEvent>(event);
  assertType<boolean>(event.detail.value);
});

picker.addEventListener('opened-changed', (event) => {
  assertType<DateRangePickerOpenedChangedEvent>(event);
  assertType<boolean>(event.detail.value);
});

picker.addEventListener('validated', (event) => {
  assertType<DateRangePickerValidatedEvent>(event);
  assertType<boolean>(event.detail.valid);
});

// Properties
assertType<string>(picker.value);
assertType<DateRangePickerI18n | undefined>(picker.i18n);
assertType<string | null | undefined>(picker.label);
assertType<string | null | undefined>(picker.helperText);
assertType<string | null | undefined>(picker.errorMessage);
assertType<boolean>(picker.disabled);
assertType<boolean>(picker.readonly);
assertType<boolean>(picker.opened);
assertType<boolean>(picker.autofocus);
assertType<string | null | undefined>(picker.startPlaceholder);
assertType<string | null | undefined>(picker.endPlaceholder);

// I18n
assertType<DateRangePickerI18n>({});
assertType<DateRangePickerI18n>({
  monthNames: ['January'],
  weekdays: ['Sunday'],
  weekdaysShort: ['Sun'],
  firstDayOfWeek: 1,
  today: 'Today',
  cancel: 'Cancel',
  dialogAccessibleName: 'Calendar',
  startAccessibleName: 'Start date',
  endAccessibleName: 'End date',
  formatTitle: (monthName: string, fullYear: number) => `${monthName} ${fullYear}`,
  referenceDate: '2026-01-01',
  formatDate: (date: DatePickerDate) => `${date.month + 1}/${date.day}/${date.year}`,
  parseDate: (text: string) => {
    const [month, day, year] = text.split('/').map(Number);
    return { day, month: month - 1, year };
  },
});

// Methods
assertType<() => void>(picker.open);
assertType<() => void>(picker.close);

// Mixins
assertType<DisabledMixinClass>(picker);
assertType<ElementMixinClass>(picker);
assertType<FieldMixinClass>(picker);
assertType<FocusMixinClass>(picker);
assertType<I18nMixinClass<DateRangePickerI18n>>(picker);
assertType<KeyboardMixinClass>(picker);
assertType<LabelMixinClass>(picker);
assertType<ValidateMixinClass>(picker);
