import { sendKeys } from '@vaadin/test-runner-commands';
import { fixtureSync } from '@vaadin/testing-helpers';
import { visualDiff } from '@web/test-runner-visual-regression';
import '../not-animated-styles.css';
import '../../../src/vaadin-switch.js';
import type { Switch } from '../../../src/vaadin-switch.js';

describe('switch', () => {
  let div: HTMLDivElement;
  let element: Switch;

  beforeEach(() => {
    div = document.createElement('div');
    div.style.display = 'inline-block';
    div.style.padding = '10px';
    element = fixtureSync('<vaadin-switch label="Toggle"></vaadin-switch>', div);
  });

  describe('states', () => {
    it('basic', async () => {
      await visualDiff(div, 'state-basic');
    });

    it('checked', async () => {
      element.checked = true;
      await visualDiff(div, 'state-checked');
    });

    it('required', async () => {
      element.required = true;
      await visualDiff(div, 'state-required');
    });

    it('empty', async () => {
      element.label = null;
      await visualDiff(div, 'state-empty');
    });

    describe('disabled', () => {
      beforeEach(() => {
        element.disabled = true;
      });

      it('basic', async () => {
        await visualDiff(div, 'state-disabled');
      });

      it('checked', async () => {
        element.checked = true;
        await visualDiff(div, 'state-disabled-checked');
      });

      it('required', async () => {
        element.required = true;
        await visualDiff(div, 'state-disabled-required');
      });
    });

    describe('readonly', () => {
      beforeEach(() => {
        element.readonly = true;
      });

      it('basic', async () => {
        await visualDiff(div, 'state-readonly');
      });

      it('checked', async () => {
        element.checked = true;
        await visualDiff(div, 'state-readonly-checked');
      });
    });

    describe('focus', () => {
      it('keyboard focus', async () => {
        await sendKeys({ press: 'Tab' });
        await visualDiff(div, 'state-focus');
      });

      it('checked focus', async () => {
        element.checked = true;
        await sendKeys({ press: 'Tab' });
        await visualDiff(div, 'state-focus-checked');
      });

      it('readonly focus', async () => {
        element.readonly = true;
        await sendKeys({ press: 'Tab' });
        await visualDiff(div, 'state-focus-readonly');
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

        it('error message', async () => {
          element.errorMessage = 'This field is required';
          element.required = true;
          element.validate();
          await visualDiff(div, `${dir}-error-message`);
        });

        it('helper text', async () => {
          element.helperText = 'Helper text';
          await visualDiff(div, `${dir}-helper-text`);
        });

        it('helper text and error message without label', async () => {
          element.label = '';
          element.helperText = 'Helper text';
          element.errorMessage = 'Error message';
          element.invalid = true;
          await visualDiff(div, `${dir}-no-label-helper-text-error-message`);
        });

        if (dir === 'rtl') {
          it('checked', async () => {
            element.checked = true;
            await visualDiff(div, `${dir}-checked`);
          });
        }

        it('reverse', async () => {
          element.setAttribute('theme', 'reverse');
          await visualDiff(div, `${dir}-theme-reverse`);
        });

        it('reverse width', async () => {
          element.setAttribute('theme', 'reverse');
          element.style.width = '10em';
          await visualDiff(div, `${dir}-theme-reverse-width`);
        });
      });
    });
  });

  describe('icon', () => {
    beforeEach(() => {
      element.setAttribute('theme', 'icon');
    });

    it('default', async () => {
      await visualDiff(div, 'theme-icon-default');
    });

    it('checked', async () => {
      element.checked = true;
      await visualDiff(div, 'theme-icon-checked');
    });
  });

  describe('form layout labels aside', () => {
    beforeEach(() => {
      element.setAttribute('data-form-layout-has-labels-aside', '');
      element.style.setProperty('--vaadin-form-layout-label-width', '8em');
      element.style.setProperty('--vaadin-form-layout-label-spacing', '1em');
    });

    it('default', async () => {
      await visualDiff(div, 'form-layout-labels-aside');
    });
  });
});
