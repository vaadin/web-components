import { expect } from '@vaadin/chai-plugins';
import { fixtureSync, nextFrame } from '@vaadin/testing-helpers';

window.Vaadin ||= {};
window.Vaadin.featureFlags ||= {};
window.Vaadin.featureFlags.viewLayoutComponent = true;
await import('../vaadin-view-layout.js');

describe('view-title theme variant', () => {
  it('applies the token to the generated title', async () => {
    const view = fixtureSync('<vaadin-view-layout header-title="Bookings"></vaadin-view-layout>');
    await nextFrame();
    const title = view.querySelector('[slot="title"]');
    expect(title.getAttribute('theme')).to.equal('view-title');
    expect(getComputedStyle(title).fontWeight).to.equal('600');
  });

  for (const tag of ['h6', 'span']) {
    it(`resets title styles only while a custom ${tag} opts in`, () => {
      const view = fixtureSync(`
        <vaadin-view-layout style="font-size: 18px; --vaadin-text-color: rgb(4, 5, 6)">
          <${tag} slot="title" theme="other" style="margin: 3px; font-size: 10px; font-weight: 400;
            letter-spacing: 2px; line-height: 28px; color: red; font-style: italic; text-transform: uppercase">
            Bookings
          </${tag}>
        </vaadin-view-layout>
      `);
      const title = view.querySelector('[slot="title"]');
      const properties = [
        'margin',
        'fontSize',
        'fontWeight',
        'letterSpacing',
        'lineHeight',
        'color',
        'fontStyle',
        'textTransform',
      ];
      const styles = () => properties.map((property) => getComputedStyle(title)[property]);
      const original = ['3px', '10px', '400', '2px', '28px', 'rgb(255, 0, 0)', 'italic', 'uppercase'];
      expect(styles()).to.deep.equal(original);
      title.setAttribute('theme', 'other view-title');
      expect(styles()).to.deep.equal(['0px', '18px', '600', 'normal', 'normal', 'rgb(4, 5, 6)', 'normal', 'none']);
      title.setAttribute('theme', 'other');
      expect(styles()).to.deep.equal(original);
    });
  }

  for (const [theme, href] of [
    ['aura', '/packages/aura/aura.css'],
    ['lumo', '/packages/vaadin-lumo-styles/lumo.css'],
  ]) {
    it(`sizes an opted-in heading with the ${theme} size L token`, async () => {
      const sheet = document.createElement('link');
      sheet.rel = 'stylesheet';
      sheet.href = href;
      const loaded = new Promise((resolve, reject) => {
        sheet.onload = resolve;
        sheet.onerror = reject;
      });
      document.head.append(sheet);
      try {
        await loaded;
        const view = fixtureSync(
          '<vaadin-view-layout><h6 slot="title" theme="view-title">Bookings</h6></vaadin-view-layout>',
        );
        const title = view.querySelector('h6');
        const reference = fixtureSync(`<span style="font-size: var(--${theme}-font-size-l)"></span>`);
        expect(getComputedStyle(title).fontSize).to.equal(getComputedStyle(reference).fontSize);
        expect(getComputedStyle(title).textTransform).to.equal('none');
      } finally {
        sheet.remove();
      }
    });
  }
});
