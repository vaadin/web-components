import { expect } from '@vaadin/chai-plugins';
import { sendKeys } from '@vaadin/test-runner-commands';
import { fixtureSync, nextRender, nextUpdate } from '@vaadin/testing-helpers';
import sinon from 'sinon';
import './enable-feature-flag.js';
import '../vaadin-date-range-picker.js';
import type { DateRangePicker, DateRangePickerI18n } from '../vaadin-date-range-picker.js';

describe('value', () => {
  let picker: DateRangePicker;
  let startInput: HTMLInputElement;
  let endInput: HTMLInputElement;

  function expectInputs(start: string, end: string) {
    expect(startInput.value).to.equal(start);
    expect(endInput.value).to.equal(end);
  }

  async function type(input: HTMLInputElement, text: string) {
    input.focus();
    input.select();
    if (text) {
      await sendKeys({ type: text });
    } else {
      await sendKeys({ press: 'Backspace' });
    }
  }

  beforeEach(async () => {
    picker = fixtureSync('<vaadin-date-range-picker></vaadin-date-range-picker>');
    await nextRender();
    [startInput, endInput] = picker.querySelectorAll('input');
  });

  describe('property', () => {
    it('should be empty by default', () => {
      expect(picker.value).to.equal('');
      expectInputs('', '');
    });

    it('should show the dates of the value in the inputs', () => {
      picker.value = '2026-03-10/2026-03-15';
      expectInputs('3/10/2026', '3/15/2026');
    });

    it('should clear the inputs when the value is cleared', () => {
      picker.value = '2026-03-10/2026-03-15';
      picker.value = '';
      expectInputs('', '');
    });

    it('should show the dates of a value that is set before the element is attached', async () => {
      const detached = document.createElement('vaadin-date-range-picker');
      detached.value = '2026-03-10/2026-03-15';
      const attached = fixtureSync('<div></div>').appendChild(detached);
      await nextRender();
      const [start, end] = attached.querySelectorAll('input');
      expect(start.value).to.equal('3/10/2026');
      expect(end.value).to.equal('3/15/2026');
    });

    it('should show the dates of a value that is set with the attribute', async () => {
      picker = fixtureSync('<vaadin-date-range-picker value="2026-03-10/2026-03-15"></vaadin-date-range-picker>');
      await nextRender();
      [startInput, endInput] = picker.querySelectorAll('input');
      expectInputs('3/10/2026', '3/15/2026');
    });

    it('should not fire change when setting the value programmatically', () => {
      const spy = sinon.spy();
      picker.addEventListener('change', spy);
      picker.value = '2026-03-10/2026-03-15';
      expect(spy).to.be.not.called;
    });

    it('should not validate when setting the value programmatically', () => {
      const spy = sinon.spy();
      picker.addEventListener('validated', spy);
      picker.value = '2026-03-10/2026-03-15';
      expect(spy).to.be.not.called;
    });

    it('should validate when setting the value programmatically while invalid', () => {
      picker.required = true;
      picker.validate();
      expect(picker.invalid).to.be.true;
      const spy = sinon.spy();
      picker.addEventListener('validated', spy);
      picker.value = '2026-03-10/2026-03-15';
      expect(spy).to.be.calledOnce;
      expect(picker.invalid).to.be.false;
    });

    it('should not validate when the field has an initial value and invalid', async () => {
      const detached = document.createElement('vaadin-date-range-picker');
      const validateSpy = sinon.spy(detached, 'validate');
      detached.value = '2026-03-10/2026-03-15';
      detached.invalid = true;
      fixtureSync('<div></div>').appendChild(detached);
      await nextRender();
      expect(validateSpy).to.be.not.called;
    });

    ['2026-03-10/2026-03-15', ''].forEach((value) => {
      it(`should fire value-changed once when setting the value programmatically: "${value}"`, () => {
        picker.value = '2026-03-01/2026-03-02';
        const spy = sinon.spy();
        picker.addEventListener('value-changed', spy);
        picker.value = value;
        expect(spy).to.be.calledOnce;
        expect(spy.firstCall.args[0].detail.value).to.equal(value);
      });
    });

    [
      'foo',
      '2026-03-10',
      '2026-03-10/',
      '/2026-03-15',
      '2026-03-10/foo',
      '2026-02-30/2026-03-15',
      '2026-03-10/2026-03-15/2026-03-20',
    ].forEach((value) => {
      it(`should ignore a value that cannot be parsed and keep the previous one: "${value}"`, () => {
        picker.value = '2026-03-10/2026-03-15';
        picker.value = value;
        expect(picker.value).to.equal('2026-03-10/2026-03-15');
        expectInputs('3/10/2026', '3/15/2026');
      });
    });

    [20260310, new Date(2026, 2, 10)].forEach((value) => {
      it(`should ignore a value that is not a string and keep the previous one: ${typeof value}`, () => {
        picker.value = '2026-03-10/2026-03-15';
        picker.value = value as unknown as string;
        expect(picker.value).to.equal('2026-03-10/2026-03-15');
        expectInputs('3/10/2026', '3/15/2026');
      });
    });

    it('should normalize a value with dates that are not zero-padded', () => {
      picker.value = '2026-3-1/2026-3-15';
      expect(picker.value).to.equal('2026-03-01/2026-03-15');
      expectInputs('3/1/2026', '3/15/2026');
    });

    it('should replace typed text in both inputs when setting the value', async () => {
      picker.value = '2026-03-10/2026-03-15';
      await type(endInput, '3/20/2026');
      picker.value = '2026-03-11/2026-03-15';
      expectInputs('3/11/2026', '3/15/2026');
    });

    it('should keep typed text when setting the same value', async () => {
      picker.value = '2026-03-10/2026-03-15';
      await type(endInput, '3/20/2026');
      picker.value = '2026-03-10/2026-03-15';
      expectInputs('3/10/2026', '3/20/2026');
    });
  });

  describe('has-value attribute', () => {
    it('should toggle has-value attribute on value change', () => {
      expect(picker.hasAttribute('has-value')).to.be.false;
      picker.value = '2026-03-10/2026-03-15';
      expect(picker.hasAttribute('has-value')).to.be.true;
      picker.value = '';
      expect(picker.hasAttribute('has-value')).to.be.false;
    });

    it('should set has-value attribute when a typed range is committed', async () => {
      await type(startInput, '3/10/2026');
      await type(endInput, '3/15/2026');
      await sendKeys({ press: 'Enter' });
      expect(picker.hasAttribute('has-value')).to.be.true;
    });

    it('should not set has-value attribute when only one date is committed', async () => {
      await type(startInput, '3/10/2026');
      await sendKeys({ press: 'Enter' });
      expect(picker.hasAttribute('has-value')).to.be.false;
    });

    it('should remove has-value attribute when a committed date is removed', async () => {
      picker.value = '2026-03-10/2026-03-15';
      await type(endInput, '');
      await sendKeys({ press: 'Enter' });
      expect(picker.hasAttribute('has-value')).to.be.false;
    });

    it('should not set has-value attribute while typing', async () => {
      await type(startInput, '3/10/2026');
      expect(picker.hasAttribute('has-value')).to.be.false;
    });
  });

  describe('commit', () => {
    let changeSpy: sinon.SinonSpy;
    let after: HTMLInputElement;

    beforeEach(() => {
      changeSpy = sinon.spy();
      picker.addEventListener('change', changeSpy);
      after = fixtureSync('<input>');
    });

    it('should not change the value while typing', async () => {
      await type(startInput, '3/10/2026');
      await type(endInput, '3/15/2026');
      expect(picker.value).to.equal('');
      expect(changeSpy).to.be.not.called;
    });

    it('should commit the typed dates on Enter', async () => {
      await type(startInput, '3/10/2026');
      await type(endInput, '3/15/2026');
      await sendKeys({ press: 'Enter' });
      expect(picker.value).to.equal('2026-03-10/2026-03-15');
      expect(changeSpy).to.be.calledOnce;
    });

    it('should commit the typed dates when focus leaves the field', async () => {
      await type(startInput, '3/10/2026');
      await type(endInput, '3/15/2026');
      picker.close();
      await sendKeys({ press: 'Tab' });
      expect(document.activeElement).to.equal(after);
      expect(picker.value).to.equal('2026-03-10/2026-03-15');
      expect(changeSpy).to.be.calledOnce;
    });

    it('should not commit when focus moves from the start input to the end input', async () => {
      picker.value = '2026-03-10/2026-03-15';
      await type(startInput, '3/12/2026');
      await sendKeys({ press: 'Tab' });
      expect(document.activeElement).to.equal(endInput);
      expect(picker.value).to.equal('2026-03-10/2026-03-15');
      expect(changeSpy).to.be.not.called;
    });

    it('should not commit when focus moves from the end input to the start input', async () => {
      picker.value = '2026-03-10/2026-03-15';
      await type(endInput, '3/20/2026');
      await sendKeys({ press: 'Shift+Tab' });
      expect(document.activeElement).to.equal(startInput);
      expect(picker.value).to.equal('2026-03-10/2026-03-15');
      expect(changeSpy).to.be.not.called;
    });

    it('should fire value-changed once when committing', async () => {
      const spy = sinon.spy();
      picker.addEventListener('value-changed', spy);
      await type(startInput, '3/10/2026');
      await type(endInput, '3/15/2026');
      await sendKeys({ press: 'Enter' });
      expect(spy).to.be.calledOnce;
      expect(spy.firstCall.args[0].detail.value).to.equal('2026-03-10/2026-03-15');
    });

    it('should normalize the text of the committed dates', async () => {
      await type(startInput, '03/10/2026');
      await type(endInput, '03/15/2026');
      await sendKeys({ press: 'Enter' });
      expectInputs('3/10/2026', '3/15/2026');
    });

    it('should change only the date that was typed', async () => {
      picker.value = '2026-03-10/2026-03-15';
      await type(endInput, '3/20/2026');
      await sendKeys({ press: 'Enter' });
      expect(picker.value).to.equal('2026-03-10/2026-03-20');
      expect(changeSpy).to.be.calledOnce;
    });

    it('should not fire change when committing without changes', async () => {
      picker.value = '2026-03-10/2026-03-15';
      startInput.focus();
      await sendKeys({ press: 'Enter' });
      endInput.focus();
      await sendKeys({ press: 'Tab' });
      expect(changeSpy).to.be.not.called;
    });

    it('should not fire change again when committing the same dates twice', async () => {
      await type(startInput, '3/10/2026');
      await type(endInput, '3/15/2026');
      await sendKeys({ press: 'Enter' });
      await sendKeys({ press: 'Enter' });
      expect(changeSpy).to.be.calledOnce;
    });

    it('should keep a typed start without an end and leave the value empty', async () => {
      await type(startInput, '3/10/2026');
      await sendKeys({ press: 'Enter' });
      expectInputs('3/10/2026', '');
      expect(picker.value).to.equal('');
      expect(changeSpy).to.be.not.called;
    });

    it('should clear the value and fire change when a date is removed', async () => {
      picker.value = '2026-03-10/2026-03-15';
      await type(endInput, '');
      await sendKeys({ press: 'Enter' });
      expectInputs('3/10/2026', '');
      expect(picker.value).to.equal('');
      expect(changeSpy).to.be.calledOnce;
    });

    it('should keep text that cannot be parsed, clear the value and fire change', async () => {
      picker.value = '2026-03-10/2026-03-15';
      await type(startInput, 'foo');
      await sendKeys({ press: 'Enter' });
      expectInputs('foo', '3/15/2026');
      expect(picker.value).to.equal('');
      expect(changeSpy).to.be.calledOnce;
    });

    it('should not parse a date that does not exist', async () => {
      await type(startInput, '2/30/2026');
      await type(endInput, '3/15/2026');
      await sendKeys({ press: 'Enter' });
      expectInputs('2/30/2026', '3/15/2026');
      expect(picker.value).to.equal('');
    });

    it('should not commit typed text on Enter when read-only', async () => {
      await type(startInput, '3/10/2026');
      await type(endInput, '3/15/2026');
      picker.readonly = true;
      await nextUpdate(picker);
      await sendKeys({ press: 'Enter' });
      expect(picker.value).to.equal('');
      expect(changeSpy).to.be.not.called;
    });

    it('should fire change on Enter when a value-changed listener corrects the value', async () => {
      picker.value = '2026-03-15/2026-03-20';
      picker.addEventListener('value-changed', () => {
        const [start, end] = picker.value.split('/');
        if (end < start) {
          picker.value = `${end}/${start}`;
        }
      });
      await type(endInput, '3/10/2026');
      await sendKeys({ press: 'Enter' });
      expect(picker.value).to.equal('2026-03-10/2026-03-15');
      expect(changeSpy).to.be.calledOnce;
    });

    it('should fire change after the value has changed and the field is validated', async () => {
      picker.required = true;
      await nextUpdate(picker);
      const validatedSpy = sinon.spy();
      picker.addEventListener('validated', validatedSpy);
      let valueOnChange;
      picker.addEventListener('change', () => {
        valueOnChange = picker.value;
      });
      await type(startInput, '3/10/2026');
      await type(endInput, '3/15/2026');
      await sendKeys({ press: 'Enter' });
      expect(valueOnChange).to.equal('2026-03-10/2026-03-15');
      expect(validatedSpy).to.be.calledOnce;
      expect(validatedSpy).to.be.calledBefore(changeSpy);
    });
  });

  describe('validation on commit', () => {
    let validatedSpy: sinon.SinonSpy;

    beforeEach(async () => {
      picker.required = true;
      await nextUpdate(picker);
      validatedSpy = sinon.spy();
      picker.addEventListener('validated', validatedSpy);
      fixtureSync('<input>');
    });

    it('should not validate on Enter without changes', async () => {
      startInput.focus();
      await sendKeys({ press: 'Enter' });
      expect(validatedSpy).to.be.not.called;
      expect(picker.invalid).to.be.false;
    });

    it('should validate once on Enter after a change', async () => {
      await type(startInput, '3/10/2026');
      await type(endInput, '3/15/2026');
      await sendKeys({ press: 'Enter' });
      expect(validatedSpy).to.be.calledOnce;
      expect(picker.invalid).to.be.false;
    });

    it('should validate once when focus leaves the field', async () => {
      await type(endInput, '3/15/2026');
      picker.close();
      await sendKeys({ press: 'Tab' });
      expect(validatedSpy).to.be.calledOnce;
      expect(picker.invalid).to.be.true;
    });

    it('should validate once when focus leaves the field after a change', async () => {
      await type(startInput, '3/10/2026');
      await type(endInput, '3/15/2026');
      picker.close();
      await sendKeys({ press: 'Tab' });
      expect(validatedSpy).to.be.calledOnce;
      expect(picker.invalid).to.be.false;
    });

    it('should not validate when read-only and focus leaves the field', async () => {
      picker.readonly = true;
      await nextUpdate(picker);
      startInput.focus();
      startInput.blur();
      expect(validatedSpy).to.be.not.called;
    });

    it('should not validate when focus moves between the inputs', async () => {
      await type(startInput, '3/10/2026');
      await sendKeys({ press: 'Tab' });
      expect(document.activeElement).to.equal(endInput);
      expect(validatedSpy).to.be.not.called;
      expect(picker.invalid).to.be.false;
    });

    describe('document losing focus', () => {
      afterEach(() => {
        sinon.restore();
      });

      it('should not validate an unchanged value when the document loses focus', () => {
        startInput.focus();
        sinon.stub(document, 'hasFocus').returns(false);
        startInput.blur();
        expect(validatedSpy).to.be.not.called;
        expect(picker.invalid).to.be.false;
      });

      it('should validate a changed value when the document loses focus', async () => {
        const changeSpy = sinon.spy();
        picker.addEventListener('change', changeSpy);
        await type(startInput, '3/10/2026');
        await type(endInput, '3/15/2026');
        picker.close();
        sinon.stub(document, 'hasFocus').returns(false);
        endInput.blur();
        expect(picker.value).to.equal('2026-03-10/2026-03-15');
        expect(validatedSpy).to.be.calledOnce;
        expect(changeSpy).to.be.calledOnce;
      });
    });
  });

  describe('i18n', () => {
    const customI18n: DateRangePickerI18n = {
      formatDate: ({ day, month, year }) => `${day}.${month + 1}.${year}`,
      parseDate: (text) => {
        const [day, month, year] = text.split('.').map(Number);
        return { day, month: month - 1, year };
      },
    };

    it('should format the dates with custom i18n', async () => {
      picker.i18n = customI18n;
      await nextUpdate(picker);
      picker.value = '2026-03-10/2026-03-15';
      expectInputs('10.3.2026', '15.3.2026');
    });

    it('should format the dates again when i18n changes', async () => {
      picker.value = '2026-03-10/2026-03-15';
      picker.i18n = customI18n;
      await nextUpdate(picker);
      expectInputs('10.3.2026', '15.3.2026');
    });

    it('should parse typed text with custom i18n', async () => {
      picker.i18n = customI18n;
      await nextUpdate(picker);
      await type(startInput, '10.3.2026');
      await type(endInput, '15.3.2026');
      await sendKeys({ press: 'Enter' });
      expect(picker.value).to.equal('2026-03-10/2026-03-15');
    });

    it('should use referenceDate for typed years with two digits', async () => {
      picker.i18n = { referenceDate: '1970-10-30' };
      await nextUpdate(picker);
      await type(startInput, '3/10/40');
      await type(endInput, '3/15/80');
      await sendKeys({ press: 'Enter' });
      expect(picker.value).to.equal('1940-03-10/1980-03-15');
      expectInputs('3/10/1940', '3/15/1980');
    });
  });
});
