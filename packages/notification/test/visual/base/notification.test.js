import { fixtureSync, nextRender } from '@vaadin/testing-helpers';
import { visualDiff } from '@web/test-runner-visual-regression';
import '@vaadin/button/src/vaadin-button.js';
import '../../../src/vaadin-notification.js';
import { closeNotification } from '../helpers.js';

describe('notification', () => {
  let element;

  beforeEach(() => {
    element = fixtureSync('<vaadin-notification duration="0"></vaadin-notification>');
    element.renderer = (root) => {
      root.textContent = element.position;
    };
  });

  afterEach(async () => {
    await closeNotification(element);
  });

  ['ltr', 'rtl'].forEach((dir) => {
    describe(dir, () => {
      before(() => {
        document.documentElement.setAttribute('dir', dir);
      });

      after(() => {
        document.documentElement.removeAttribute('dir');
      });

      [
        'top-stretch',
        'top-start',
        'top-center',
        'top-end',
        'middle',
        'bottom-start',
        'bottom-center',
        'bottom-end',
        'bottom-stretch',
      ].forEach((position) => {
        it(position, async () => {
          element.position = position;
          element.opened = true;
          await nextRender();
          await visualDiff(document.body, `${dir}-${position}`);
        });
      });
    });
  });
});
