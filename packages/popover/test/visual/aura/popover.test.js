import { fixtureSync, nextRender, nextUpdate } from '@vaadin/testing-helpers';
import { visualDiff } from '@web/test-runner-visual-regression';
import '@vaadin/aura/aura.css';
import '../../../vaadin-popover.js';

describe('popover', () => {
  let div, target, element;

  beforeEach(async () => {
    element = fixtureSync(`
      <vaadin-popover>
        <div>This is the popover content</div>
        <div>It contains multiple lines</div>
      </vaadin-popover>
    `);
    div = fixtureSync(`
      <div style="display: flex; width: 600px; height: 600px; justify-content: center; align-items: center">
        <div style="width: 100px; height: 100px; outline: 1px solid red;"></div>
      </div>
    `);
    target = div.firstElementChild;
    element.target = target;
    await nextRender();
  });

  it('bottom-start', async () => {
    element.position = 'bottom-start';
    await nextUpdate(element);
    target.click();
    await nextRender();
    await visualDiff(div, 'bottom-start');
  });

  // Aura applies its shadow to the arrow, which is rotated differently on each side.
  // `top-start` covers the Aura arrow inset, which centered arrows do not use.
  ['top-start', 'top', 'bottom', 'start', 'end'].forEach((position) => {
    it(`${position} arrow`, async () => {
      element.setAttribute('theme', 'arrow');
      element.position = position;
      await nextUpdate(element);
      target.click();
      await nextRender();
      await visualDiff(div, `${position}-arrow`);
    });
  });
});
