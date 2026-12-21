import { expect } from '@vaadin/chai-plugins';
import { sendKeys } from '@vaadin/test-runner-commands';
import { fire, fixtureSync, nextRender, nextUpdate, tabKeyDown } from '@vaadin/testing-helpers';
import '../src/vaadin-side-nav-item.js';
import { Popover } from '@vaadin/popover/src/vaadin-popover.js';
import { Tooltip } from '@vaadin/tooltip/src/vaadin-tooltip.js';

describe('side-nav-item mode', () => {
  let item;

  before(() => {
    Popover.setDefaultHoverDelay(0);
    Popover.setDefaultHideDelay(0);
    Tooltip.setDefaultFocusDelay(0);
    Tooltip.setDefaultHoverDelay(0);
    Tooltip.setDefaultHideDelay(0);
  });

  describe('popover', () => {
    let popover, toggle, child, label;

    beforeEach(async () => {
      item = fixtureSync(`
        <vaadin-side-nav-item mode="icon-only">
          Parent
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

    it('should not open popover on toggle button click when disabled', async () => {
      item.disabled = true;
      await nextRender();
      toggle.click();
      await nextRender();
      expect(popover.opened).to.be.false;
    });

    it('should open popover on toggle button mouseenter and close on mouseleave', async () => {
      fire(toggle, 'mouseenter');
      await nextRender();
      expect(popover.opened).to.be.true;

      fire(toggle, 'mouseleave');
      await nextRender();
      expect(popover.opened).to.be.false;
    });

    it('should not open popover on toggle button mouseenter when disabled', async () => {
      item.disabled = true;
      await nextRender();
      fire(toggle, 'mouseenter');
      await nextRender();
      expect(popover.opened).to.be.false;
    });

    it('should only close popover opened on mouseenter on second click', async () => {
      fire(toggle, 'mouseenter');
      await nextRender();
      toggle.click();
      await nextRender();
      expect(popover.opened).to.be.true;

      toggle.click();
      await nextRender();
      expect(popover.opened).to.be.false;
    });

    it('should close popover opened on click on next click', async () => {
      toggle.click();
      await nextRender();
      toggle.click();
      await nextRender();
      expect(popover.opened).to.be.false;
    });

    it('should not close popover opened on click on mouseleave', async () => {
      toggle.click();
      await nextRender();
      fire(toggle, 'mouseenter');
      fire(toggle, 'mouseleave');
      await nextRender();
      expect(popover.opened).to.be.true;
    });

    it('should not close popover opened on mouseenter on mouseleave after click', async () => {
      fire(toggle, 'mouseenter');
      await nextRender();
      toggle.click();
      await nextRender();
      fire(toggle, 'mouseleave');
      await nextRender();
      expect(popover.opened).to.be.true;
    });

    it('should close popover on mouseleave when reopened on mouseenter after click', async () => {
      toggle.click();
      await nextRender();
      toggle.click();
      await nextRender();
      fire(toggle, 'mouseenter');
      await nextRender();
      expect(popover.opened).to.be.true;

      fire(toggle, 'mouseleave');
      await nextRender();
      expect(popover.opened).to.be.false;
    });

    it('should close popover when popover of another item opens', async () => {
      const other = fixtureSync(`
        <vaadin-side-nav-item mode="icon-only">
          Other
          <span slot="prefix"></span>
          <vaadin-side-nav-item slot="children">Child</vaadin-side-nav-item>
        </vaadin-side-nav-item>
      `);
      await nextRender();
      toggle.click();
      await nextRender();
      fire(other.shadowRoot.querySelector('button'), 'mouseenter');
      await nextRender();
      expect(other.shadowRoot.querySelector('vaadin-popover').opened).to.be.true;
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

    it('should set aria-current on popover link when item is current', async () => {
      item.path = '';
      await nextRender();
      expect(label.getAttribute('aria-current')).to.equal('page');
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

    it('should render popover in icon-on-top mode', async () => {
      item.mode = 'icon-on-top';
      await nextRender();
      expect(item.shadowRoot.querySelector('vaadin-popover')).to.be.ok;
    });

    it('should not render popover when item has no children', async () => {
      item.querySelectorAll('vaadin-side-nav-item').forEach((el) => el.remove());
      await nextRender();
      expect(item.shadowRoot.querySelector('vaadin-popover')).to.be.null;
    });

    it('should render children inline when mode is unset', async () => {
      item.mode = null;
      await nextRender();
      expect(item.shadowRoot.querySelector('vaadin-popover')).to.be.null;
      toggle.click();
      await nextRender();
      expect(item.expanded).to.be.true;
    });

    it('should remove aria-haspopup from toggle button when popover is removed', async () => {
      item.mode = null;
      await nextRender();
      expect(toggle.hasAttribute('aria-haspopup')).to.be.false;
      expect(toggle.getAttribute('aria-controls')).to.equal('children');
      expect(toggle.getAttribute('aria-expanded')).to.equal('false');
    });

    it('should not set href on the link when item has path', async () => {
      item.path = '/parent';
      await nextRender();
      expect(item.$.link.hasAttribute('href')).to.be.false;
    });
  });

  describe('label tooltip', () => {
    let content;

    beforeEach(async () => {
      item = fixtureSync(`
        <vaadin-side-nav-item mode="icon-only">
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

    it('should not add the tooltip when the item has no label', async () => {
      const label = [...item.childNodes].find((node) => node.nodeType === Node.TEXT_NODE && node.textContent.trim());
      label.remove();
      await nextRender();
      expect(item.querySelector('vaadin-tooltip')).to.be.null;
      expect(item.hasAttribute('has-tooltip')).to.be.false;
    });

    describe('child items', () => {
      let tooltip;

      beforeEach(async () => {
        const child = document.createElement('vaadin-side-nav-item');
        child.slot = 'children';
        item.append(child);
        await nextRender();
        tooltip = item.querySelector('vaadin-tooltip');
      });

      it('should not show the label tooltip on mouseenter', () => {
        fire(content, 'mouseenter');
        expect(tooltip.opened).to.be.false;
      });

      it('should show the label tooltip on keyboard focus', async () => {
        await sendKeys({ press: 'Tab' });
        expect(tooltip.opened).to.be.true;
      });

      it('should show the label tooltip on mouseenter when disabled', async () => {
        item.disabled = true;
        await nextRender();
        fire(content, 'mouseenter');
        expect(tooltip.opened).to.be.true;
      });

      describe('popover opened', () => {
        beforeEach(async () => {
          // Keep keyboard focus on the toggle button, which allows the tooltip
          await sendKeys({ press: 'Tab' });
          await sendKeys({ press: 'Escape' });
          item.shadowRoot.querySelector('[part="toggle-button"]').click();
          await nextRender();
        });

        it('should not show the label tooltip on mouseenter', () => {
          fire(content, 'mouseenter');
          expect(tooltip.opened).to.be.false;
        });

        it('should not show the custom tooltip on mouseenter', async () => {
          const custom = document.createElement('vaadin-tooltip');
          custom.slot = 'tooltip';
          custom.text = 'Custom';
          item.appendChild(custom);
          await nextRender();
          fire(content, 'mouseenter');
          expect(custom.opened).to.be.false;
        });
      });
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
