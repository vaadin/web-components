import { expect } from '@vaadin/chai-plugins';
import { fixtureSync, nextFrame, nextRender } from '@vaadin/testing-helpers';
import './enable-feature-flag.js';
import '../vaadin-header-layout.js';

describe('vaadin-header-layout', () => {
  let layout;

  describe('custom element definition', () => {
    beforeEach(async () => {
      layout = fixtureSync('<vaadin-header-layout></vaadin-header-layout>');
      await nextRender();
    });

    it('should be defined in custom element registry', () => {
      expect(customElements.get('vaadin-header-layout')).to.be.ok;
    });

    it('should have a valid static "is" getter', () => {
      expect(customElements.get('vaadin-header-layout').is).to.equal('vaadin-header-layout');
    });
  });

  describe('slots', () => {
    beforeEach(async () => {
      layout = fixtureSync(`
        <vaadin-header-layout>
          <div slot="overline">Overline</div>
          <div slot="prefix">Prefix</div>
          <h1 slot="title">Title</h1>
          <div id="content">Content</div>
          <div slot="subtitle">Subtitle</div>
          <div slot="suffix">Suffix</div>
        </vaadin-header-layout>
      `);
      await nextRender();
    });

    ['overline', 'prefix', 'title', 'subtitle', 'suffix'].forEach((name) => {
      it(`should render ${name} slot content`, () => {
        const child = layout.querySelector(`[slot="${name}"]`);
        expect(child.assignedSlot.name).to.equal(name);
      });
    });

    it('should render default slot content', () => {
      const child = layout.querySelector('#content');
      expect(child.assignedSlot.name).to.equal('');
    });
  });

  describe('state attributes', () => {
    beforeEach(async () => {
      layout = fixtureSync('<vaadin-header-layout><h1 slot="title">Title</h1></vaadin-header-layout>');
      await nextRender();
    });

    ['overline', 'prefix', 'suffix'].forEach((name) => {
      it(`should toggle has-${name} attribute on ${name} slot content`, async () => {
        const child = document.createElement('div');
        child.slot = name;
        layout.appendChild(child);
        await nextFrame();
        expect(layout.hasAttribute(`has-${name}`)).to.be.true;

        child.remove();
        await nextFrame();
        expect(layout.hasAttribute(`has-${name}`)).to.be.false;
      });
    });

    it('should toggle has-content attribute on default slot content', async () => {
      const child = document.createElement('div');
      layout.appendChild(child);
      await nextFrame();
      expect(layout.hasAttribute('has-content')).to.be.true;

      child.remove();
      await nextFrame();
      expect(layout.hasAttribute('has-content')).to.be.false;
    });

    it('should not set has-content attribute for whitespace text', async () => {
      layout.appendChild(document.createTextNode('\n  '));
      await nextFrame();
      expect(layout.hasAttribute('has-content')).to.be.false;
    });

    it('should set has-content attribute for non-whitespace text', async () => {
      layout.appendChild(document.createTextNode('Text'));
      await nextFrame();
      expect(layout.hasAttribute('has-content')).to.be.true;
    });

    it('should set has-* attributes for initial slot content', async () => {
      layout = fixtureSync(`
        <vaadin-header-layout>
          <div slot="suffix">Suffix</div>
        </vaadin-header-layout>
      `);
      await nextRender();
      expect(layout.hasAttribute('has-suffix')).to.be.true;
      expect(layout.hasAttribute('has-prefix')).to.be.false;
    });
  });
});
