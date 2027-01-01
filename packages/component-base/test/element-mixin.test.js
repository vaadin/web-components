import { expect } from '@vaadin/chai-plugins';
import { aTimeout } from '@vaadin/testing-helpers';
import sinon from 'sinon';
import { LitElement } from 'lit';
import { flush } from '../src/debounce.js';
import { ElementMixin } from '../src/element-mixin.js';

describe('ElementMixin', () => {
  const defineCE = (tagName) => {
    customElements.define(
      tagName,
      class extends ElementMixin(LitElement) {
        static get is() {
          return tagName;
        }
      },
    );

    flush();

    return customElements.get(tagName);
  };

  describe('globals', () => {
    it('should define window.Vaadin', () => {
      expect(window.Vaadin).to.exist;
    });

    it('should check for development mode', () => {
      expect(window.Vaadin.developmentMode).to.exist;
    });

    it('should collect usage statistics', () => {
      expect(window.Vaadin.developmentModeCallback).to.be.instanceOf(Object);
      expect(window.Vaadin.developmentModeCallback['vaadin-usage-statistics']).to.be.instanceOf(Function);
    });
  });

  describe('registrations', () => {
    let ElementFoo;

    before(() => {
      ElementFoo = defineCE('element-foo');
      flush();
    });

    it('should store the class entry in registrations once instance created', () => {
      expect(window.Vaadin.registrations.length).to.equal(0);
      document.createElement(ElementFoo.is);
      flush();
      expect(window.Vaadin.registrations).to.be.instanceOf(Array);
      expect(window.Vaadin.registrations[0].is).to.equal('element-foo');
    });
  });

  describe('dev mode callback', () => {
    let callback;

    before(() => {
      callback = window.Vaadin.developmentModeCallback;
      window.Vaadin.developmentModeCallback = undefined;
    });

    after(() => {
      window.Vaadin.developmentModeCallback = callback;
    });

    it('should be possible to exclude development mode detector', async () => {
      const ElementBar = defineCE('element-bar');
      document.createElement(ElementBar.is);
      flush();
      // The debouncer rethrows errors in a timeout
      await aTimeout(0);
    });
  });

  describe('stats checker', () => {
    let ElementBaz, ElementBaz2, spy;

    before(() => {
      spy = sinon.spy(window.Vaadin.usageStatsChecker, 'maybeGatherAndSend');
    });

    it('should collect usage statistics once per class', () => {
      ElementBaz = defineCE('element-baz');

      const elem1 = document.createElement(ElementBaz.is);
      document.body.appendChild(elem1);
      flush();
      expect(spy.calledOnce).to.be.true;

      const elem2 = document.createElement(ElementBaz.is);
      document.body.appendChild(elem2);
      flush();
      expect(spy.calledOnce).to.be.true;

      ElementBaz2 = defineCE('element-baz2');

      const elem3 = document.createElement(ElementBaz2.is);
      document.body.appendChild(elem3);
      flush();
      expect(spy.calledTwice).to.be.true;
    });
  });

  describe('doctype', () => {
    before(() => {
      sinon.stub(document, 'doctype').get(() => null);
      sinon.stub(console, 'warn');
    });

    it('should warn about missing doctype', () => {
      class ElementQux extends ElementMixin(LitElement) {
        static get is() {
          return 'element-qux';
        }
      }
      customElements.define(ElementQux.is, ElementQux);
      document.createElement('element-qux');
      expect(console.warn.calledOnce).to.be.true;
    });
  });
});
