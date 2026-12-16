import { fixtureSync, nextFrame, nextRender } from '@vaadin/testing-helpers';
import { visualDiff } from '@web/test-runner-visual-regression';
import '../../enable-feature-flag.js';
import '../../../src/vaadin-app-sidebar.js';

describe('app-sidebar', () => {
  let div, element, content;

  function addItems(count) {
    for (let i = 1; i <= count; i++) {
      const item = document.createElement('div');
      item.textContent = `Item ${i}`;
      item.style.padding = '8px';
      element.appendChild(item);
    }
  }

  beforeEach(async () => {
    div = document.createElement('div');
    div.style.padding = '10px';
    div.style.width = '240px';
    div.style.height = '400px';

    element = fixtureSync(
      `
      <vaadin-app-sidebar>
        <div slot="header">Header</div>
        <div slot="footer">Footer</div>
      </vaadin-app-sidebar>
      `,
      div,
    );
    content = element.shadowRoot.querySelector('[part~="content"]');
    await nextRender();
  });

  it('basic', async () => {
    addItems(3);
    await visualDiff(div, 'basic');
  });

  it('no header and footer', async () => {
    addItems(3);
    element.querySelector('[slot="header"]').remove();
    element.querySelector('[slot="footer"]').remove();
    await nextFrame();
    await visualDiff(div, 'no-header-footer');
  });

  describe('overflow', () => {
    beforeEach(async () => {
      addItems(20);
      await nextFrame();
      await nextFrame();
    });

    it('bottom', async () => {
      await visualDiff(div, 'overflow-bottom');
    });

    it('top and bottom', async () => {
      content.scrollTop = 100;
      await nextFrame();
      await visualDiff(div, 'overflow-top-bottom');
    });

    it('top', async () => {
      content.scrollTop = content.scrollHeight;
      await nextFrame();
      await visualDiff(div, 'overflow-top');
    });

    it('custom divider', async () => {
      element.style.setProperty('--vaadin-app-sidebar-divider-width', '3px');
      element.style.setProperty('--vaadin-app-sidebar-divider-color', 'red');
      await visualDiff(div, 'overflow-custom-divider');
    });
  });

  it('custom padding', async () => {
    addItems(3);
    element.style.setProperty('--vaadin-app-sidebar-header-padding', '24px');
    element.style.setProperty('--vaadin-app-sidebar-content-padding', '24px');
    element.style.setProperty('--vaadin-app-sidebar-footer-padding', '24px');
    await visualDiff(div, 'custom-padding');
  });
});
