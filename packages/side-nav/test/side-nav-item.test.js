import { expect } from '@vaadin/chai-plugins';
import { fire, fixtureSync, nextRender, nextUpdate, tabKeyDown } from '@vaadin/testing-helpers';
import sinon from 'sinon';
import '../src/vaadin-side-nav-item.js';
import { Tooltip } from '@vaadin/tooltip/src/vaadin-tooltip.js';
import { location } from '../src/location.js';

describe('side-nav-item', () => {
  let item, documentBaseURI;

  beforeEach(() => {
    documentBaseURI = sinon.stub(document, 'baseURI').value('http://localhost/');
  });

  afterEach(() => {
    documentBaseURI.restore();
  });

  describe('custom element definition', () => {
    let tagName;

    beforeEach(() => {
      item = fixtureSync('<vaadin-side-nav-item>Label</vaadin-side-nav-item>');
      tagName = item.tagName.toLowerCase();
    });

    it('should be defined in custom element registry', () => {
      expect(customElements.get(tagName)).to.be.ok;
    });

    it('should have a valid static "is" getter', () => {
      expect(customElements.get(tagName).is).to.equal(tagName);
    });
  });

  describe('has-children', () => {
    beforeEach(async () => {
      item = fixtureSync('<vaadin-side-nav-item></vaadin-side-nav-item>');
      await nextRender();
    });

    it('should not have has-children attribute by default', () => {
      expect(item.hasAttribute('has-children')).to.be.false;
    });

    it('should set has-children attribute when adding child item', async () => {
      const child = document.createElement('vaadin-side-nav-item');
      child.setAttribute('slot', 'children');

      item.appendChild(child);
      await nextRender();

      expect(item.hasAttribute('has-children')).to.be.true;
    });

    it('should remove has-children attribute when removing child item', async () => {
      const child = document.createElement('vaadin-side-nav-item');
      child.setAttribute('slot', 'children');

      item.appendChild(child);
      await nextRender();

      item.removeChild(child);
      await nextRender();

      expect(item.hasAttribute('has-children')).to.be.false;
    });
  });

  describe('has-prefix', () => {
    beforeEach(async () => {
      item = fixtureSync('<vaadin-side-nav-item>Label</vaadin-side-nav-item>');
      await nextRender();
    });

    it('should set has-prefix attribute when adding prefix content', async () => {
      const icon = document.createElement('vaadin-icon');
      icon.setAttribute('slot', 'prefix');
      item.appendChild(icon);
      await nextRender();
      expect(item.hasAttribute('has-prefix')).to.be.true;
    });

    it('should remove has-prefix attribute when removing prefix content', async () => {
      const icon = document.createElement('vaadin-icon');
      icon.setAttribute('slot', 'prefix');
      item.appendChild(icon);
      await nextRender();

      item.removeChild(icon);
      await nextRender();
      expect(item.hasAttribute('has-prefix')).to.be.false;
    });
  });

  describe('has-suffix', () => {
    beforeEach(async () => {
      item = fixtureSync('<vaadin-side-nav-item>Label</vaadin-side-nav-item>');
      await nextRender();
    });

    it('should set has-suffix attribute when adding suffix content', async () => {
      const span = document.createElement('span');
      span.setAttribute('slot', 'suffix');
      item.appendChild(span);
      await nextRender();
      expect(item.hasAttribute('has-suffix')).to.be.true;
    });

    it('should remove has-suffix attribute when removing suffix content', async () => {
      const span = document.createElement('span');
      span.setAttribute('slot', 'suffix');
      item.appendChild(span);
      await nextRender();

      item.removeChild(span);
      await nextRender();
      expect(item.hasAttribute('has-suffix')).to.be.false;
    });
  });

  describe('current', () => {
    describe('no path set initially', () => {
      beforeEach(async () => {
        item = fixtureSync(`<vaadin-side-nav-item></vaadin-side-nav-item>`);
        await nextRender();
      });

      it('should not be current', () => {
        expect(item.current).to.be.false;
      });

      it('should not be current even if an alias matches', async () => {
        item.pathAliases = ['/'];
        await item.updateComplete;
        expect(item.current).to.be.false;
      });

      it('should be current when matching path is set', async () => {
        item.path = '/';
        await item.updateComplete;
        expect(item.current).to.be.true;
      });

      it('should be current when an empty matching path is set', async () => {
        item.path = '';
        await item.updateComplete;
        expect(item.current).to.be.true;
      });

      it('should not be current when not matching path is set', async () => {
        item.path = '/path';
        await item.updateComplete;
        expect(item.current).to.be.false;
      });
    });

    describe('matching path is set initially', () => {
      beforeEach(async () => {
        item = fixtureSync(`<vaadin-side-nav-item path=""></vaadin-side-nav-item>`);
        await nextRender();
      });

      it('should be current', () => {
        expect(item.current).to.be.true;
      });

      it('should disallow changing current property to false', async () => {
        item.current = false;
        await item.updateComplete;
        expect(item.current).to.be.true;
      });

      it('should be current even when no aliases match', async () => {
        item.pathAliases = ['/alias'];
        await item.updateComplete;
        expect(item.current).to.be.true;
      });
    });

    describe('not matching path is set initially', () => {
      beforeEach(async () => {
        item = fixtureSync(`<vaadin-side-nav-item path="/path"></vaadin-side-nav-item>`);
        await nextRender();
      });

      it('should not be current', () => {
        expect(item.current).to.be.false;
      });

      it('should disallow changing current property to true', async () => {
        item.current = true;
        await item.updateComplete;
        expect(item.current).to.be.false;
      });

      it('should be current when an alias matches', async () => {
        item.pathAliases = ['/', '/alias'];
        await item.updateComplete;
        expect(item.current).to.be.true;

        item.pathAliases = ['/alias', '/'];
        await item.updateComplete;
        expect(item.current).to.be.true;
      });

      it('should be current when an empty alias matches', async () => {
        item.pathAliases = [''];
        await item.updateComplete;
        expect(item.current).to.be.true;
      });
    });
  });

  describe('expanded', () => {
    let toggle;

    describe('not current item with children', () => {
      beforeEach(async () => {
        item = fixtureSync(`
          <vaadin-side-nav-item path="/another-path">
            <vaadin-side-nav-item slot="children">Child 1</vaadin-side-nav-item>
            <vaadin-side-nav-item slot="children">Child 2</vaadin-side-nav-item>
          </vaadin-side-nav-item>
        `);
        await nextRender();
        toggle = item.shadowRoot.querySelector('button');
      });

      it('should set expanded property to false by default', () => {
        expect(item.expanded).to.be.false;
      });

      it('should expand item on first toggle button click', () => {
        toggle.click();
        expect(item.expanded).to.be.true;
      });

      it('should collapse item on subsequent toggle button click', () => {
        toggle.click();
        toggle.click();
        expect(item.expanded).to.be.false;
      });

      it('should dispatch expanded-changed event when expanded changes', async () => {
        const spy = sinon.spy();
        item.addEventListener('expanded-changed', spy);
        toggle.click();
        await item.updateComplete;
        expect(spy.calledOnce).to.be.true;
      });
    });

    it('should not dispatch expanded-changed when item without children becomes current', async () => {
      const leaf = fixtureSync(`<vaadin-side-nav-item path="/no-match"></vaadin-side-nav-item>`);
      await nextRender();
      const spy = sinon.spy();
      leaf.addEventListener('expanded-changed', spy);
      leaf.path = '';
      await nextRender();
      expect(leaf.current).to.be.true;
      expect(leaf.expanded).to.be.false;
      expect(spy.called).to.be.false;
    });

    it('should not dispatch expanded-changed on nested item without children when becoming current', async () => {
      const parent = fixtureSync(`
        <vaadin-side-nav-item>
          <vaadin-side-nav-item slot="children" path="/no-match"></vaadin-side-nav-item>
        </vaadin-side-nav-item>
      `);
      const leaf = parent.querySelector('vaadin-side-nav-item');
      const leafSpy = sinon.spy();
      const parentSpy = sinon.spy();
      leaf.addEventListener('expanded-changed', leafSpy);
      parent.addEventListener('expanded-changed', parentSpy);
      leaf.path = '';
      await nextRender();
      expect(leaf.current).to.be.true;
      expect(leaf.expanded).to.be.false;
      expect(leafSpy.called).to.be.false;
      expect(parent.expanded).to.be.true;
      expect(parentSpy.calledOnce).to.be.true;
    });

    describe('current item with children', () => {
      beforeEach(async () => {
        item = fixtureSync(`
          <vaadin-side-nav-item path="">
            <vaadin-side-nav-item slot="children">Child 1</vaadin-side-nav-item>
            <vaadin-side-nav-item slot="children">Child 2</vaadin-side-nav-item>
          </vaadin-side-nav-item>
        `);
        await nextRender();
        toggle = item.shadowRoot.querySelector('button');
      });

      it('should set expanded property to true by default', () => {
        expect(item.expanded).to.be.true;
      });

      it('should collapse item on first toggle button click', () => {
        toggle.click();
        expect(item.expanded).to.be.false;
      });

      it('should expand item on subsequent toggle button click', () => {
        toggle.click();
        toggle.click();
        expect(item.expanded).to.be.true;
      });
    });

    describe('content part', () => {
      let content;

      beforeEach(async () => {
        item = fixtureSync(`
          <vaadin-side-nav-item>
            <vaadin-side-nav-item slot="children">Child 1</vaadin-side-nav-item>
            <vaadin-side-nav-item slot="children">Child 2</vaadin-side-nav-item>
          </vaadin-side-nav-item>
        `);
        await nextRender();
        content = item.shadowRoot.querySelector('[part="content"]');
      });

      it('should toggle expanded state on content click when item has children', async () => {
        expect(item.expanded).to.be.false;

        content.click();
        await item.updateComplete;
        expect(item.expanded).to.be.true;

        content.click();
        await item.updateComplete;
        expect(item.expanded).to.be.false;
      });

      it('should not change expanded state on content click when item has valid path', async () => {
        item.path = '/foo';
        // prevent navigating away from the test page
        item.$.link.addEventListener('click', (e) => e.preventDefault());
        await item.updateComplete;
        content.click();
        expect(item.expanded).to.be.false;
      });

      it('should not change expanded state on content click when item has no children', async () => {
        [...item.children].forEach((child) => child.remove());
        await nextRender();
        const spy = sinon.spy(toggle, 'click');
        content.click();
        expect(spy.called).to.be.false;
      });
    });
  });

  describe('matchNested', () => {
    let currentPath = '/';
    let pathnameStub;

    beforeEach(() => {
      pathnameStub = sinon.stub(location, 'pathname').get(() => currentPath);
    });

    afterEach(() => {
      pathnameStub.restore();
    });

    it('should be false by default', () => {
      item = fixtureSync('<vaadin-side-nav-item></vaadin-side-nav-item>');
      expect(item.matchNested).to.be.false;
    });

    it('should match exact path when matchNested is false', () => {
      currentPath = '/users';
      item = fixtureSync('<vaadin-side-nav-item path="/users"></vaadin-side-nav-item>');
      expect(item.current).to.be.true;

      currentPath = '/users/john';
      item = fixtureSync('<vaadin-side-nav-item path="/users"></vaadin-side-nav-item>');
      expect(item.current).to.be.false;
    });

    it('should match nested paths when matchNested is true', () => {
      currentPath = '/users';
      item = fixtureSync('<vaadin-side-nav-item path="/users" match-nested></vaadin-side-nav-item>');
      expect(item.current).to.be.true;

      currentPath = '/users/john';
      item = fixtureSync('<vaadin-side-nav-item path="/users" match-nested></vaadin-side-nav-item>');
      expect(item.current).to.be.true;
    });

    it('should update when toggling matchNested', async () => {
      currentPath = '/users/john';
      item = fixtureSync('<vaadin-side-nav-item path="/users"></vaadin-side-nav-item>');
      await item.updateComplete;
      expect(item.current).to.be.false;

      item.matchNested = true;
      await item.updateComplete;
      expect(item.current).to.be.true;
    });
  });

  describe('navigation', () => {
    let anchor, toggle;

    beforeEach(async () => {
      item = fixtureSync('<vaadin-side-nav-item></vaadin-side-nav-item>');
      await nextRender();
      anchor = item.shadowRoot.querySelector('a');
      toggle = item.shadowRoot.querySelector('button');
    });

    it('should not set anchor href attribute when no path is set', () => {
      expect(anchor.getAttribute('href')).to.be.not.ok;
    });

    it('should set empty href to the anchor when path is empty string', async () => {
      item.path = '';
      await nextRender();
      expect(anchor.getAttribute('href')).to.be.empty;
    });

    it('should set correct anchor attribute when non-empty path is set', async () => {
      item.path = '/path';
      await nextRender();
      expect(anchor.getAttribute('href')).to.be.ok;
    });

    it('should click the anchor on content click when non-empty path is set', async () => {
      item.path = '/foo';
      await nextRender();
      // prevent navigating away from the test page
      const spy = sinon.stub().callsFake((e) => e.preventDefault());
      anchor.addEventListener('click', spy);
      item.shadowRoot.querySelector('[part="content"]').click();
      expect(spy).to.be.calledOnce;
    });

    it('should click the anchor on content click when path is empty string', async () => {
      item.path = '';
      await nextRender();
      // prevent navigating away from the test page
      const spy = sinon.stub().callsFake((e) => e.preventDefault());
      anchor.addEventListener('click', spy);
      item.shadowRoot.querySelector('[part="content"]').click();
      expect(spy).to.be.calledOnce;
    });

    it('should not click the anchor on content click when no path is set', () => {
      const spy = sinon.spy();
      anchor.addEventListener('click', spy);
      item.shadowRoot.querySelector('[part="content"]').click();
      expect(spy).to.be.not.called;
    });

    it('should not trigger navigation when toggle button is clicked', () => {
      const spy = sinon.spy();
      anchor.addEventListener('click', spy);
      toggle.click();
      expect(spy.called).to.be.false;
    });

    describe('target property', () => {
      it('should set target attribute to the anchor when target is set', async () => {
        item.target = '_blank';
        await nextRender();
        expect(anchor.getAttribute('target')).to.be.equal('_blank');
      });

      it('should remove target attribute from the anchor when target is removed', async () => {
        item.target = '_blank';
        await nextRender();
        item.target = null;
        await nextRender();
        expect(anchor.hasAttribute('target')).to.be.not.ok;
      });
    });

    describe('router ignore property', () => {
      it('should not set router-ignore attribute by default', () => {
        expect(anchor.hasAttribute('router-ignore')).to.be.false;
      });

      it('should set router-ignore attribute to the anchor when router-ignore is enabled', async () => {
        item.routerIgnore = true;
        await nextRender();
        expect(anchor.hasAttribute('router-ignore')).to.be.true;
      });

      it('should remove router-ignore attribute from the anchor when router-ignore is disabled', async () => {
        item.routerIgnore = true;
        await nextRender();
        item.routerIgnore = false;
        await nextRender();
        expect(anchor.hasAttribute('router-ignore')).to.be.false;
      });
    });
  });

  ['icon-only', 'icon-on-top'].forEach((mode) => {
    describe(`${mode} mode`, () => {
      let popover, toggle, child, label;

      beforeEach(async () => {
        item = fixtureSync(`
          <vaadin-side-nav-item mode="${mode}">
            Parent
            <span slot="prefix"></span>
            <vaadin-side-nav-item slot="children">Child 1</vaadin-side-nav-item>
            <vaadin-side-nav-item slot="children">Child 2</vaadin-side-nav-item>
          </vaadin-side-nav-item>
        `);
        await nextRender();
        popover = item.shadowRoot.querySelector('vaadin-popover');
        toggle = item.shadowRoot.querySelector('button');
        child = item.querySelector('vaadin-side-nav-item');
        label = item.shadowRoot.querySelector('[part="popover-label"]');
      });

      it('should open popover on toggle button click', async () => {
        toggle.click();
        await nextRender();
        expect(popover.opened).to.be.true;
        expect(item.expanded).to.be.false;
      });

      it('should open popover on toggle button click when item has path', async () => {
        item.path = '/parent';
        await nextRender();
        toggle.click();
        await nextRender();
        expect(popover.opened).to.be.true;
      });

      it('should not set href on the link when item has path', async () => {
        item.path = '/parent';
        await nextRender();
        expect(item.$.link.hasAttribute('href')).to.be.false;
      });

      it('should not open popover on toggle button click when disabled', async () => {
        item.disabled = true;
        await nextRender();
        toggle.click();
        await nextRender();
        expect(popover.opened).to.be.false;
      });

      it('should close popover when focus moves outside the item', async () => {
        const outside = document.createElement('button');
        item.after(outside);
        toggle.focus();
        toggle.click();
        await nextRender();
        outside.focus();
        await nextUpdate(item);
        expect(popover.opened).to.be.false;
      });

      it('should not close popover when focus moves to a child item', async () => {
        toggle.focus();
        toggle.click();
        await nextRender();
        child.path = '/child';
        await nextRender();
        child.$.link.focus();
        expect(popover.opened).to.be.true;
      });

      it('should close popover on child item link click', async () => {
        toggle.click();
        await nextRender();
        child.path = '/child';
        await nextRender();
        // prevent navigating away from the test page
        child.$.link.addEventListener('click', (e) => e.preventDefault());
        child.$.link.click();
        await nextUpdate(item);
        expect(popover.opened).to.be.false;
      });

      it('should not close popover on child item without path click', async () => {
        toggle.click();
        await nextRender();
        child.$.link.click();
        expect(popover.opened).to.be.true;
      });

      it('should render label above child items in popover when item has no path', () => {
        expect(label.textContent.trim()).to.equal('Parent');
        expect(label.hasAttribute('href')).to.be.false;
      });

      it('should render link to path above child items in popover when item has path', async () => {
        item.path = '/parent';
        await nextRender();
        expect(label.getAttribute('href')).to.equal('/parent');
        expect(label.getAttribute('aria-current')).to.equal('false');
        expect(label.textContent.trim()).to.equal('Parent');
      });

      it('should render tooltip text in popover when item has no label', async () => {
        item.firstChild.remove();
        const tooltip = document.createElement('span');
        tooltip.slot = 'tooltip';
        tooltip.textContent = 'Tooltip';
        item.append(tooltip);
        await nextRender();
        label = item.shadowRoot.querySelector('[part="popover-label"]');
        expect(label.textContent.trim()).to.equal('Tooltip');
      });

      it('should not render label in popover when item has no label and no tooltip', async () => {
        item.firstChild.remove();
        item.path = '/parent';
        await nextRender();
        expect(item.shadowRoot.querySelector('[part="popover-label"]')).to.be.null;
      });

      it('should update label in popover on open when label text changes in place', async () => {
        item.firstChild.data = 'Updated';
        toggle.click();
        await nextRender();
        expect(label.textContent.trim()).to.equal('Updated');
      });

      it('should set aria-current on popover link when item is current', async () => {
        item.path = '';
        await nextRender();
        expect(label.getAttribute('aria-current')).to.equal('page');
      });

      it('should close popover on popover link click', async () => {
        item.path = '/parent';
        await nextRender();
        toggle.click();
        await nextRender();
        // prevent navigating away from the test page
        label.addEventListener('click', (e) => e.preventDefault());
        label.click();
        await nextUpdate(item);
        expect(popover.opened).to.be.false;
      });

      it('should not render popover when item has no children', async () => {
        item.querySelectorAll('vaadin-side-nav-item').forEach((el) => el.remove());
        await nextRender();
        expect(item.shadowRoot.querySelector('vaadin-popover')).to.be.null;
      });

      it('should not render popover when item has no prefix', async () => {
        item.querySelector('[slot="prefix"]').remove();
        await nextRender();
        expect(item.shadowRoot.querySelector('vaadin-popover')).to.be.null;
      });

      it('should remove aria-haspopup from toggle button when popover is removed', async () => {
        item.mode = null;
        await nextRender();
        expect(toggle.hasAttribute('aria-haspopup')).to.be.false;
        expect(toggle.getAttribute('aria-controls')).to.equal('children');
        expect(toggle.getAttribute('aria-expanded')).to.equal('false');
      });

      it('should render children inline when mode is unset', async () => {
        item.mode = null;
        await nextRender();
        expect(item.shadowRoot.querySelector('vaadin-popover')).to.be.null;
        toggle.click();
        await nextRender();
        expect(item.expanded).to.be.true;
      });
    });
  });

  describe('sr-only element', () => {
    let scroller;

    beforeEach(async () => {
      scroller = fixtureSync(`<div style="overflow: auto; height: 5em;"></div>`);
      for (let i = 0; i < 100; i++) {
        scroller.innerHTML += '<vaadin-side-nav-item>test</vaadin-side-nav-item>';
      }
      await nextRender();
    });

    it('should not overflow outside side-nav-item', () => {
      expect(document.documentElement.scrollHeight).to.equal(document.documentElement.clientHeight);
    });
  });

  describe('icon-only label tooltip', () => {
    let content;

    before(() => {
      Tooltip.setDefaultFocusDelay(0);
      Tooltip.setDefaultHoverDelay(0);
      Tooltip.setDefaultHideDelay(0);
    });

    beforeEach(async () => {
      item = fixtureSync(`
        <vaadin-side-nav-item mode="icon-only">
          <span slot="prefix">P</span>
          Label
        </vaadin-side-nav-item>
      `);
      await nextRender();
      content = item.shadowRoot.querySelector('[part="content"]');
    });

    it('should show the label in a slotted tooltip on mouseenter', () => {
      const tooltip = item.querySelector('vaadin-tooltip[slot="tooltip"]');
      fire(content, 'mouseenter');
      expect(tooltip.opened).to.be.true;
      expect(tooltip.text).to.equal('Label');
    });

    it('should show the label tooltip on keyboard focus', async () => {
      item.path = '/path';
      await nextRender();
      const tooltip = item.querySelector('vaadin-tooltip[slot="tooltip"]');
      tabKeyDown(item.$.link);
      item.$.link.focus();
      expect(tooltip.opened).to.be.true;
    });

    it('should not show the label tooltip on mouseenter when the popover is opened', async () => {
      const child = document.createElement('vaadin-side-nav-item');
      child.slot = 'children';
      item.append(child);
      await nextRender();
      item.shadowRoot.querySelector('[part="toggle-button"]').click();
      await nextRender();
      fire(content, 'mouseenter');
      expect(item.querySelector('vaadin-tooltip').opened).to.be.false;
    });

    it('should not add the label tooltip to the accessible name', () => {
      const tooltip = item.querySelector('vaadin-tooltip[slot="tooltip"]');
      expect(tooltip.getAttribute('aria-hidden')).to.equal('true');
      expect(content.hasAttribute('aria-describedby')).to.be.false;
      expect(item.shadowRoot.querySelector('.sr-only').textContent).to.equal('');
    });

    it('should update the tooltip text when the label changes', async () => {
      const label = [...item.childNodes].find((node) => node.nodeType === Node.TEXT_NODE && node.textContent.trim());
      label.replaceWith('Other');
      await nextRender();
      expect(item.querySelector('vaadin-tooltip').text).to.equal('Other');
    });

    it('should update the tooltip text on mouseenter when the label changes in place', async () => {
      const label = [...item.childNodes].find((node) => node.nodeType === Node.TEXT_NODE && node.textContent.trim());
      label.data = 'Other';
      fire(content, 'mouseenter');
      await nextRender();
      expect(item.querySelector('vaadin-tooltip').text).to.equal('Other');
    });

    it('should remove the tooltip when the mode is unset', async () => {
      item.mode = null;
      await nextRender();
      expect(item.querySelector('vaadin-tooltip')).to.be.null;
    });

    it('should remove the tooltip when the mode is icon-on-top', async () => {
      item.mode = 'icon-on-top';
      await nextRender();
      expect(item.querySelector('vaadin-tooltip')).to.be.null;
    });

    it('should remove the tooltip when the item has no prefix', async () => {
      item.querySelector('[slot="prefix"]').remove();
      await nextRender();
      expect(item.querySelector('vaadin-tooltip')).to.be.null;
    });

    it('should not add the tooltip when the item has no label', async () => {
      const label = [...item.childNodes].find((node) => node.nodeType === Node.TEXT_NODE && node.textContent.trim());
      label.remove();
      await nextRender();
      expect(item.querySelector('vaadin-tooltip')).to.be.null;
      expect(item.hasAttribute('has-tooltip')).to.be.false;
    });

    describe('custom tooltip', () => {
      let custom;

      beforeEach(async () => {
        custom = document.createElement('vaadin-tooltip');
        custom.slot = 'tooltip';
        custom.text = 'Custom';
        item.appendChild(custom);
        await nextRender();
      });

      it('should replace the label tooltip with a custom tooltip', () => {
        expect(item.querySelectorAll('vaadin-tooltip')).to.have.lengthOf(1);
        fire(content, 'mouseenter');
        expect(custom.opened).to.be.true;
        expect(item.hasAttribute('has-tooltip')).to.be.true;
        expect(item.shadowRoot.querySelector('.sr-only').textContent).to.equal('Custom');
      });

      it('should not show the custom tooltip on mouseenter when the popover is opened', async () => {
        const child = document.createElement('vaadin-side-nav-item');
        child.slot = 'children';
        item.append(child);
        await nextRender();
        item.shadowRoot.querySelector('[part="toggle-button"]').click();
        await nextRender();
        fire(content, 'mouseenter');
        expect(custom.opened).to.be.false;
      });

      it('should keep the custom tooltip when the label changes', async () => {
        item.appendChild(document.createTextNode(' more'));
        await nextRender();
        expect(custom.isConnected).to.be.true;
        expect(item.querySelectorAll('vaadin-tooltip')).to.have.lengthOf(1);
      });

      it('should restore the label tooltip when the custom tooltip is removed', async () => {
        custom.remove();
        await nextRender();
        expect(item.querySelector('vaadin-tooltip').text).to.equal('Label');
      });
    });
  });
});
