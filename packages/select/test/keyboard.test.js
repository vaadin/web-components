import { expect } from '@vaadin/chai-plugins';
import { sendKeys } from '@vaadin/test-runner-commands';
import { fixtureSync, keyboardEventFor, nextRender, nextUpdate } from '@vaadin/testing-helpers';
import sinon from 'sinon';
import '../src/vaadin-select.js';

describe('keyboard', () => {
  let select, overlay, menu, valueButton;

  beforeEach(async () => {
    select = fixtureSync('<vaadin-select></vaadin-select>');
    select.items = [
      { label: 'Option 1', value: 'option-1' },
      { label: 'Option 2', value: 'option-2' },
    ];
    await nextRender();
    valueButton = select.focusElement;
    menu = select._menuElement;
    overlay = select._overlayElement;
  });

  describe('overlay', () => {
    ['ArrowDown', 'ArrowUp', 'Enter', 'Space'].forEach((key) => {
      it(`should open overlay on ${key} key`, async () => {
        await sendKeys({ press: 'Tab' });

        await sendKeys({ press: key });
        await nextRender();

        expect(overlay.opened).to.be.true;
      });
    });

    ['Enter', 'Escape'].forEach((key) => {
      it(`should close the overlay on ${key} key`, async () => {
        await sendKeys({ press: 'Tab' });

        await sendKeys({ press: 'Enter' });
        await nextRender();

        await sendKeys({ press: key });
        await nextUpdate(select);

        expect(select.opened).to.be.false;
        expect(overlay.opened).to.be.false;
      });
    });

    it('should stop propagation on Esc when closing overlay', async () => {
      await sendKeys({ press: 'Tab' });

      await sendKeys({ press: 'Enter' });
      await nextRender();

      const event = keyboardEventFor('keydown', 27, [], 'Escape');
      const spy = sinon.spy(event, 'stopPropagation');
      menu.dispatchEvent(event);
      expect(spy.calledOnce).to.be.true;
    });

    ['ArrowDown', 'ArrowUp', 'Enter', 'Space'].forEach((key) => {
      it(`should not propagate ${key} keydown when opening overlay`, async () => {
        await sendKeys({ press: 'Tab' });

        const spy = sinon.spy();
        document.addEventListener('keydown', spy);

        await sendKeys({ press: key });
        await nextRender();

        document.removeEventListener('keydown', spy);

        expect(overlay.opened).to.be.true;
        expect(spy).to.be.not.called;
      });
    });
  });

  describe('selection', () => {
    it('should select the item on Enter', async () => {
      await sendKeys({ press: 'Tab' });

      await sendKeys({ press: 'Enter' });
      await nextRender();

      await sendKeys({ press: 'Enter' });
      await nextUpdate(select);

      expect(select.value).to.equal('option-1');
    });

    ['Enter', 'Space'].forEach((key) => {
      it(`should not propagate ${key} keydown when selecting an item`, async () => {
        await sendKeys({ press: 'Tab' });

        await sendKeys({ press: 'Enter' });
        await nextRender();

        const spy = sinon.spy();
        document.addEventListener('keydown', spy);

        await sendKeys({ press: 'ArrowDown' });
        await sendKeys({ press: key });
        await nextUpdate(select);

        document.removeEventListener('keydown', spy);

        expect(select.value).to.equal('option-2');
        expect(spy).to.be.not.called;
      });
    });

    [
      { key: 'x', readonly: false },
      { key: 'Enter', readonly: true },
      { key: 'Space', readonly: true },
    ].forEach(({ key, readonly }) => {
      it(`should propagate ${key} keydown not handled by the ${readonly ? 'readonly ' : ''}select`, async () => {
        select.readonly = readonly;
        await nextUpdate(select);
        await sendKeys({ press: 'Tab' });

        const spy = sinon.spy();
        document.addEventListener('keydown', spy);

        await sendKeys({ press: key });

        document.removeEventListener('keydown', spy);

        expect(spy).to.be.calledOnce;
      });
    });

    it('should append clone of the selected item without state attributes to the button', async () => {
      await sendKeys({ press: 'Tab' });

      await sendKeys({ press: 'Enter' });
      await nextRender();

      await sendKeys({ press: 'Enter' });
      await nextUpdate(select);

      const item = menu.items[0];
      const clone = valueButton.firstChild;
      expect(clone).not.to.be.equal(item);
      expect(clone.localName).to.be.equal(item.localName);
      expect(clone.textContent).to.be.equal(item.textContent);
      ['active', 'focused', 'focus-ring', 'role', 'tabindex', 'aria-selected'].forEach((attr) => {
        expect(clone.hasAttribute(attr), attr).to.be.false;
      });
    });

    ['ctrl', 'meta', 'alt', 'shift'].forEach((modifierKey) => {
      it(`should not select item when ${modifierKey}+key is pressed`, async () => {
        // 79 is the key code for 'o'
        const event = keyboardEventFor('keydown', 79, [modifierKey], 'o');
        valueButton.dispatchEvent(event);
        await nextUpdate(select);

        expect(select.value).to.equal('');
      });
    });
  });
});
