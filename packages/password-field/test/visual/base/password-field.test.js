import { sendKeys } from '@vaadin/test-runner-commands';
import { fixtureSync } from '@vaadin/testing-helpers';
import { visualDiff } from '@web/test-runner-visual-regression';
import '../../../src/vaadin-password-field.js';

describe('password-field', () => {
  let div, element;

  beforeEach(() => {
    div = document.createElement('div');
    div.style.display = 'inline-block';
    div.style.padding = '10px';
    element = fixtureSync('<vaadin-password-field></vaadin-password-field>', div);
  });

  describe('states', () => {
    it('basic', async () => {
      await visualDiff(div, 'state-basic');
    });

    it('value', async () => {
      element.value = 'value';
      await visualDiff(div, 'state-value');
    });

    it('placeholder', async () => {
      element.placeholder = 'Placeholder';
      await visualDiff(div, 'state-placeholder');
    });

    it('disabled', async () => {
      element.disabled = true;
      await visualDiff(div, 'state-disabled');
    });

    it('disabled value', async () => {
      element.disabled = true;
      element.value = 'value';
      await visualDiff(div, 'state-disabled-value');
    });

    it('readonly', async () => {
      element.readonly = true;
      await visualDiff(div, 'state-readonly');
    });

    it('label aside', async () => {
      element.setAttribute('theme', 'label-aside');
      element.label = 'Label';
      await visualDiff(div, 'state-label-aside');
    });
  });

  describe('custom CSS properties', () => {
    it('height', async () => {
      element.value = 'value';
      element.style.setProperty('--vaadin-input-field-height', '56px');
      await visualDiff(div, 'css-props-height');
    });

    it('button size properties', async () => {
      element.value = 'value';
      element.style.setProperty('--vaadin-button-height', '56px');
      element.style.setProperty('--vaadin-button-margin', '10px');
      element.style.setProperty('--vaadin-button-font-size', '24px');
      element.style.setProperty('--vaadin-button-line-height', '40px');
      await visualDiff(div, 'css-props-button-size');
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

        it('reveal button hidden', async () => {
          element.value = 'value';
          element.revealButtonHidden = true;
          await visualDiff(div, `${dir}-reveal-button-hidden`);
        });

        it('reveal button focus', async () => {
          element.focus();
          await sendKeys({ press: 'Tab' });
          await visualDiff(div, `${dir}-reveal-button-focus`);
        });
      });
    });
  });
});
