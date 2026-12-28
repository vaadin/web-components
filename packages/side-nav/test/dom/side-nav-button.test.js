import { expect } from '@vaadin/chai-plugins';
import { fixtureSync, nextRender } from '@vaadin/testing-helpers';
import '../../src/vaadin-side-nav-button.js';

describe('vaadin-side-nav-button', () => {
  let button;

  beforeEach(async () => {
    button = fixtureSync(`
      <vaadin-side-nav-button>
        <span slot="prefix">P</span>
        Button
        <span slot="suffix">2</span>
      </vaadin-side-nav-button>
    `);
    await nextRender();
  });

  describe('host', () => {
    it('default', async () => {
      await expect(button).dom.to.equalSnapshot();
    });

    it('disabled', async () => {
      button.disabled = true;
      await nextRender();
      await expect(button).dom.to.equalSnapshot();
    });
  });

  describe('shadow', () => {
    it('default', async () => {
      await expect(button).shadowDom.to.equalSnapshot();
    });

    it('disabled', async () => {
      button.disabled = true;
      await nextRender();
      await expect(button).shadowDom.to.equalSnapshot();
    });
  });
});
