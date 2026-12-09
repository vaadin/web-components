import { expect } from '@vaadin/chai-plugins';
import { fixtureSync, nextRender, nextUpdate } from '@vaadin/testing-helpers';
import '../enable-feature-flag.js';
import '../../src/vaadin-date-range-picker.js';
import { resetUniqueId } from '@vaadin/component-base/src/unique-id-utils.js';
import type { DateRangePicker } from '../../src/vaadin-date-range-picker.js';

describe('vaadin-date-range-picker', () => {
  let picker: DateRangePicker;

  beforeEach(async () => {
    resetUniqueId();
    picker = fixtureSync('<vaadin-date-range-picker></vaadin-date-range-picker>');
    await nextRender();
  });

  describe('host', () => {
    it('default', async () => {
      await expect(picker).dom.to.equalSnapshot();
    });

    it('label', async () => {
      picker.label = 'Trip dates';
      await nextUpdate(picker);
      await expect(picker).dom.to.equalSnapshot();
    });

    it('helper', async () => {
      picker.helperText = 'Pick both dates';
      await nextUpdate(picker);
      await expect(picker).dom.to.equalSnapshot();
    });

    it('error', async () => {
      picker.errorMessage = 'Pick both dates';
      picker.invalid = true;
      await nextUpdate(picker);
      await expect(picker).dom.to.equalSnapshot();
    });

    it('disabled', async () => {
      picker.disabled = true;
      await nextUpdate(picker);
      await expect(picker).dom.to.equalSnapshot();
    });

    it('readonly', async () => {
      picker.readonly = true;
      await nextUpdate(picker);
      await expect(picker).dom.to.equalSnapshot();
    });

    it('placeholders', async () => {
      picker.startPlaceholder = 'Start date';
      picker.endPlaceholder = 'End date';
      await nextUpdate(picker);
      await expect(picker).dom.to.equalSnapshot();
    });
  });

  describe('shadow', () => {
    it('default', async () => {
      await expect(picker).shadowDom.to.equalSnapshot();
    });

    it('disabled', async () => {
      picker.disabled = true;
      await nextUpdate(picker);
      await expect(picker).shadowDom.to.equalSnapshot();
    });

    it('readonly', async () => {
      picker.readonly = true;
      await nextUpdate(picker);
      await expect(picker).shadowDom.to.equalSnapshot();
    });

    it('invalid', async () => {
      picker.invalid = true;
      await nextUpdate(picker);
      await expect(picker).shadowDom.to.equalSnapshot();
    });
  });
});
