import { expect } from '@vaadin/chai-plugins';
import { aTimeout, fixtureSync, nextRender, nextUpdate } from '@vaadin/testing-helpers';
import '../enable-feature-flag.js';
import '../../src/vaadin-date-range-picker.js';
import { resetUniqueId } from '@vaadin/component-base/src/unique-id-utils.js';
import type { DateRangePicker } from '../../src/vaadin-date-range-picker.js';
import { getOverlay, open } from '../helpers.js';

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
      await aTimeout(0);
      await expect(picker).dom.to.equalSnapshot();
    });

    it('required', async () => {
      picker.required = true;
      await nextUpdate(picker);
      await expect(picker).dom.to.equalSnapshot();
    });

    it('accessibleDescriptionRef', async () => {
      picker.accessibleDescriptionRef = 'accessible-description-ref-0';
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

    describe('opened', () => {
      const SNAPSHOT_CONFIG = {
        // Some inline CSS styles related to the overlay's position
        // may slightly change depending on the environment, so ignore them.
        ignoreAttributes: ['style'],
      };

      beforeEach(async () => {
        await open(picker);
      });

      it('default', async () => {
        await expect(picker).dom.to.equalSnapshot(SNAPSHOT_CONFIG);
      });

      it('overlay', async () => {
        await expect(getOverlay(picker)).dom.to.equalSnapshot(SNAPSHOT_CONFIG);
      });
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
