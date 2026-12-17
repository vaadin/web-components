import { resetMouse, sendKeys, sendMouseToElement } from '@vaadin/test-runner-commands';
import { fixtureSync, mousedown, nextRender } from '@vaadin/testing-helpers';
import { visualDiff } from '@web/test-runner-visual-regression';
import '../../enable-feature-flag.js';
import '../not-animated-styles.css';
import '../../../src/vaadin-date-range-picker.js';
import type { DateRangePicker } from '../../../src/vaadin-date-range-picker.js';
import { getOverlayContent, getOverlayPart, open } from '../../helpers.js';

describe('date-range-picker', () => {
  let div: HTMLDivElement;
  let element: DateRangePicker;

  beforeEach(() => {
    div = document.createElement('div');
    div.style.display = 'inline-block';
    div.style.padding = '10px';
    element = fixtureSync('<vaadin-date-range-picker></vaadin-date-range-picker>', div);
  });

  function fitOverlay() {
    const overlay = getOverlayPart(element);
    div.style.height = `${element.offsetHeight + overlay.offsetHeight}px`;
    div.style.width = `${Math.max(element.offsetWidth, overlay.offsetWidth)}px`;
  }

  afterEach(() => {
    // After tests which use sendKeys() the focus-utils.js -> isKeyboardActive is set to true.
    // Click once here on body to reset it so other tests are not affected by it.
    // An unwanted focus-ring would be shown in other tests otherwise.
    mousedown(document.body);
  });

  describe('states', () => {
    it('basic', async () => {
      await visualDiff(div, 'state-basic');
    });

    it('disabled', async () => {
      element.disabled = true;
      await visualDiff(div, 'state-disabled');
    });

    it('disabled value', async () => {
      element.disabled = true;
      element.value = '2026-01-15/2026-01-20';
      await visualDiff(div, 'state-disabled-value');
    });

    it('readonly', async () => {
      element.readonly = true;
      await visualDiff(div, 'state-readonly');
    });

    it('readonly value', async () => {
      element.readonly = true;
      element.value = '2026-01-15/2026-01-20';
      await visualDiff(div, 'state-readonly-value');
    });

    it('label aside', async () => {
      element.setAttribute('theme', 'label-aside');
      element.label = 'Trip dates';
      await visualDiff(div, 'state-label-aside');
    });

    describe('focus', () => {
      afterEach(async () => {
        await resetMouse();
      });

      it('keyboard focus', async () => {
        await sendKeys({ press: 'Tab' });
        await visualDiff(div, 'state-focus-keyboard');
      });

      it('pointer focus', async () => {
        await sendMouseToElement({ type: 'click', element });
        // The click opens the overlay
        element.close();
        await visualDiff(div, 'state-focus-pointer');
      });
    });
  });

  describe('features', () => {
    ['ltr', 'rtl'].forEach((dir) => {
      describe(dir, () => {
        before(() => {
          document.documentElement.setAttribute('dir', dir);
        });

        after(() => {
          document.documentElement.removeAttribute('dir');
        });

        it('placeholder', async () => {
          element.startPlaceholder = 'Start date';
          element.endPlaceholder = 'End date';
          await visualDiff(div, `${dir}-placeholder`);
        });

        it('value', async () => {
          element.value = '2026-01-15/2026-01-20';
          await visualDiff(div, `${dir}-value`);
        });

        it('prefix', async () => {
          const span = document.createElement('span');
          span.setAttribute('slot', 'prefix');
          span.textContent = '$';
          element.appendChild(span);
          element.value = '2026-01-15/2026-01-20';
          await visualDiff(div, `${dir}-prefix`);
        });

        describe('dropdown', () => {
          async function openOverlay() {
            await open(element);
            getOverlayContent(element)!.scrollToDate(new Date(2000, 0, 1));
            await nextRender();
          }

          it('default', async () => {
            await openOverlay();
            fitOverlay();
            await visualDiff(div, `${dir}-dropdown`);
          });

          it('week numbers', async () => {
            element.showWeekNumbers = true;
            element.i18n = { firstDayOfWeek: 1 };
            await openOverlay();
            fitOverlay();
            await visualDiff(div, `${dir}-week-numbers`);
          });

          it('fullscreen', async () => {
            (element as any).__fullscreen = true;
            await openOverlay();
            await visualDiff(getOverlayContent(element)!, `${dir}-fullscreen`);
          });
        });
      });
    });
  });
});
