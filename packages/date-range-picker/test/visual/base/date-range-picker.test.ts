import { resetMouse, sendKeys, sendMouseToElement } from '@vaadin/test-runner-commands';
import { fixtureSync, mousedown, nextRender } from '@vaadin/testing-helpers';
import { visualDiff } from '@web/test-runner-visual-regression';
import '../../enable-feature-flag.js';
import '../not-animated-styles.css';
import '../../../src/vaadin-date-range-picker.js';
import type { DateRangePicker } from '../../../src/vaadin-date-range-picker.js';
import { getOverlayContent, getOverlayPart, open, setInputValue, untilOverlayRendered } from '../../helpers.js';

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
          it('default', async () => {
            element.value = '2000-01-01/2000-01-01';
            await open(element);
            fitOverlay();
            await visualDiff(div, `${dir}-dropdown`);
          });

          it('week numbers', async () => {
            element.showWeekNumbers = true;
            element.i18n = { firstDayOfWeek: 1 };
            element.value = '2000-01-01/2000-01-01';
            await open(element);
            fitOverlay();
            await visualDiff(div, `${dir}-week-numbers`);
          });

          it('fullscreen', async () => {
            element.value = '2000-01-01/2000-01-01';
            (element as any).__fullscreen = true;
            await open(element);
            await visualDiff(getOverlayContent(element)!, `${dir}-fullscreen`);
          });
        });
      });
    });
  });

  describe('range', () => {
    let startInput: HTMLInputElement;
    let endInput: HTMLInputElement;

    beforeEach(async () => {
      await nextRender();
      [startInput, endInput] = element.querySelectorAll('input');
    });

    afterEach(() => {
      document.documentElement.removeAttribute('dir');
    });

    it('basic', async () => {
      element.value = '2000-01-05/2000-01-20';
      await open(element);
      fitOverlay();
      await visualDiff(div, 'range-basic');
    });

    it('RTL', async () => {
      document.documentElement.setAttribute('dir', 'rtl');
      element.value = '2000-01-05/2000-01-20';
      await open(element);
      fitOverlay();
      await visualDiff(div, 'range-rtl');
    });

    it('active end', async () => {
      element.value = '2000-01-05/2000-01-20';
      endInput.focus();
      await open(element);
      fitOverlay();
      await visualDiff(div, 'range-active-end');
    });

    it('single day', async () => {
      element.value = '2000-01-05/2000-01-05';
      await open(element);
      fitOverlay();
      await visualDiff(div, 'range-single-day');
    });

    it('start only', async () => {
      startInput.focus();
      setInputValue(startInput, '1/5/2000');
      await open(element);
      fitOverlay();
      await visualDiff(div, 'range-start-only');
    });

    it('end only', async () => {
      endInput.focus();
      setInputValue(endInput, '1/20/2000');
      await open(element);
      fitOverlay();
      await visualDiff(div, 'range-end-only');
    });

    it('keyboard focused active end', async () => {
      element.value = '2000-01-05/2000-01-20';
      endInput.focus();
      await open(element);
      fitOverlay();
      await sendKeys({ press: 'ArrowDown' });
      await untilOverlayRendered(element);
      await visualDiff(div, 'range-focused-active-end');
    });

    it('keyboard focused inactive end', async () => {
      element.value = '2000-01-05/2000-01-06';
      startInput.focus();
      await open(element);
      fitOverlay();
      await sendKeys({ press: 'ArrowDown' });
      await sendKeys({ press: 'ArrowRight' });
      await untilOverlayRendered(element);
      await visualDiff(div, 'range-focused-inactive-end');
    });

    it('keyboard focused date in range', async () => {
      element.value = '2000-01-05/2000-01-20';
      startInput.focus();
      await open(element);
      fitOverlay();
      await sendKeys({ press: 'ArrowDown' });
      await sendKeys({ press: 'ArrowDown' });
      await untilOverlayRendered(element);
      await visualDiff(div, 'range-focused-date-in-range');
    });
  });
});
