import { expect } from '@vaadin/chai-plugins';
import { sendKeys } from '@vaadin/test-runner-commands';
import { fixtureSync, nextFrame } from '@vaadin/testing-helpers';

window.Vaadin ||= {};
window.Vaadin.featureFlags ||= {};
window.Vaadin.featureFlags.viewLayoutComponent = true;
await import('../vaadin-view-layout.js');

describe('scroll-driven title', () => {
  it('fades over the first and last 48 pixels without a marker', async () => {
    const view = fixtureSync(`
      <vaadin-view-layout header-title="Bookings" style="height: 200px; --vaadin-view-layout-footer-background: white">
        <div style="height: 400px"></div>
        <span slot="footer">Summary</span>
      </vaadin-view-layout>
    `);
    await nextFrame();
    const title = view.querySelector('[slot="title"]');
    const footer = view.shadowRoot.querySelector('[part="footer"]');
    const end = view.scrollHeight - view.clientHeight;
    if (CSS.supports('animation-timeline: scroll(self block)')) {
      for (const [offset, headerProgress, footerProgress] of [
        [0, 0, 1],
        [24, 0.5, 1],
        [end - 24, 1, 0.5],
        [end, 1, 0],
      ]) {
        view.scrollTop = offset;
        await nextFrame();
        await nextFrame();
        expect(getComputedStyle(title).opacity).to.equal('1');
        expect(Number(getComputedStyle(view).getPropertyValue('--vaadin-view-title-progress'))).to.be.closeTo(
          headerProgress,
          0.02,
        );
        expect(Number(getComputedStyle(footer).getPropertyValue('--vaadin-view-footer-progress'))).to.be.closeTo(
          footerProgress,
          0.02,
        );
      }
    }
  });

  it('skips hidden header actions when tabbing and restores them as they fade in', async () => {
    const view = fixtureSync(`
      <vaadin-view-layout style="height: 200px">
        <button slot="header-prefix">Back</button>
        <div slot="header-suffix" theme="header-reveal"><button>Export</button></div>
        <button>Continue</button>
        <div style="height: 400px"></div>
      </vaadin-view-layout>
    `);
    const [back, action, next] = view.querySelectorAll('button');
    if (!CSS.supports('animation-timeline: scroll(self block)')) {
      await nextFrame();
      action.focus();
      expect(document.activeElement).to.equal(action);
      return;
    }
    for (const [offset, target] of [
      [0, next],
      [24, action],
      [48, action],
      [0, next],
    ]) {
      view.scrollTop = offset;
      await nextFrame();
      await nextFrame();
      back.focus({ preventScroll: true });
      if (target === next) {
        action.focus({ preventScroll: true });
        expect(document.activeElement).to.equal(back);
      }
      await sendKeys({ press: 'Tab' });
      expect(document.activeElement).to.equal(target);
    }
  });

  it('reveals the title as the marked heading exits, and reverses on scroll back', async () => {
    const view = fixtureSync(`
      <vaadin-view-layout header-title="Bookings" style="height: 200px; --vaadin-view-layout-header-background: white">
        <div slot="header-suffix" theme="header-reveal"><button>Export</button></div>
        <h2 class="view-title-trigger" style="height: 80px">Bookings</h2>
        <div style="height: 400px"></div>
      </vaadin-view-layout>
    `);
    await nextFrame();
    const header = view.shadowRoot.querySelector('[part="header"]');
    const title = view.querySelector('[slot="title"]');
    if (!CSS.supports('animation-timeline: scroll(self block)')) {
      expect(getComputedStyle(title).opacity).to.equal('1');
      return;
    }
    if (!CSS.supports('timeline-scope: --view-title') || !CSS.supports('anchor-scope: --vaadin-view-header')) {
      view.scrollTop = 24;
      await nextFrame();
      await nextFrame();
      expect(Number(getComputedStyle(title).opacity)).to.be.closeTo(0.5, 0.02);
      return;
    }
    const marker = view.querySelector('h2');
    const start = marker.getBoundingClientRect().top - header.getBoundingClientRect().bottom;
    for (const [offset, expected] of [
      [0, 0],
      [start + 40, 0.5],
      [start + 80, 1],
      [0, 0],
    ]) {
      view.scrollTop = offset;
      await nextFrame();
      await nextFrame();
      const action = view.querySelector('button');
      action.focus({ preventScroll: true });
      expect(document.activeElement === action).to.equal(expected > 0);
      action.blur();
      const context = document.createElement('canvas').getContext('2d');
      context.fillStyle = getComputedStyle(header).backgroundColor;
      context.fillRect(0, 0, 1, 1);
      expect(context.getImageData(0, 0, 1, 1).data[3] / 255).to.be.closeTo(expected, 0.02);
      expect(Number(getComputedStyle(title).opacity)).to.be.closeTo(expected, 0.02);
      expect(Number(getComputedStyle(header).getPropertyValue('--vaadin-view-title-progress'))).to.be.closeTo(
        expected,
        0.02,
      );
    }
    marker.classList.remove('view-title-trigger');
    await nextFrame();
    await nextFrame();
    expect(getComputedStyle(title).opacity).to.equal('1');
  });
});
