import { expect } from '@vaadin/chai-plugins';
import { fixtureSync, nextFrame } from '@vaadin/testing-helpers';
import '@vaadin/breadcrumbs';
import '@vaadin/tabs';

window.Vaadin ||= {};
window.Vaadin.featureFlags ||= {};
window.Vaadin.featureFlags.viewLayoutComponent = true;
await import('../vaadin-view-layout.js');

describe('view header', () => {
  it('lays breadcrumbs above the title across the header width only when supplied', async () => {
    const header = fixtureSync(`
      <vaadin-view-header>
        <vaadin-breadcrumbs slot="breadcrumbs">
          <vaadin-breadcrumbs-item path="/">Home</vaadin-breadcrumbs-item>
          <vaadin-breadcrumbs-item>Settings</vaadin-breadcrumbs-item>
        </vaadin-breadcrumbs>
        <h2 slot="title" theme="view-title">Workspace settings</h2>
        <button slot="actions">Invite</button>
      </vaadin-view-header>
    `);
    await nextFrame();
    const breadcrumbs = header.querySelector('vaadin-breadcrumbs');
    const title = header.querySelector('h2');
    for (const width of [650, 200]) {
      header.style.width = `${width}px`;
      const trail = breadcrumbs.getBoundingClientRect();
      expect(trail.width).to.equal(width);
      expect(trail.left).to.equal(title.getBoundingClientRect().left);
      expect(trail.bottom).to.be.below(title.getBoundingClientRect().top);
    }
    breadcrumbs.remove();
    expect(title.getBoundingClientRect().top).to.equal(header.getBoundingClientRect().top);
  });

  it('applies configurable title typography only while the title opts in', async () => {
    const header = fixtureSync(`
      <vaadin-view-header theme="section">
        <h2 slot="title" style="font-size: 31px; font-style: italic; margin: 7px">Team members</h2>
      </vaadin-view-header>
    `);
    await nextFrame();
    const title = header.querySelector('h2');
    const style = getComputedStyle(title);
    expect(style.fontSize).to.equal('31px');
    expect(style.margin).to.equal('7px');
    expect(style.fontStyle).to.equal('italic');

    const overrides = {
      'font-size': '22px',
      'font-weight': '500',
      'letter-spacing': '2px',
      'line-height': '28px',
      color: 'rgb(12, 34, 56)',
      'font-style': 'normal',
      'text-transform': 'uppercase',
    };
    for (const [property, value] of Object.entries(overrides)) {
      header.style.setProperty(`--vaadin-view-header-title-${property}`, value);
    }
    title.setAttribute('theme', 'other view-title');
    for (const [property, value] of Object.entries(overrides)) {
      expect(style.getPropertyValue(property)).to.equal(value);
    }
    expect(style.margin).to.equal('0px');
    title.setAttribute('theme', 'other');
    expect(style.fontSize).to.equal('31px');
    expect(style.margin).to.equal('7px');
  });

  it('supports page and section headings and wraps actions when space runs out', async () => {
    const header = fixtureSync(`
      <vaadin-view-header style="width: 650px">
        <h2 slot="title" theme="view-title">Workspace settings</h2>
        <p slot="description">Manage access.</p>
        <button slot="actions">Invite members</button>
      </vaadin-view-header>
    `);
    await nextFrame();
    const title = header.querySelector('h2');
    const actions = header.querySelector('button');
    expect(actions.getBoundingClientRect().right).to.equal(header.getBoundingClientRect().right);
    expect(actions.getBoundingClientRect().top).to.equal(title.getBoundingClientRect().top);
    const pageSize = parseFloat(getComputedStyle(title).fontSize);
    header.setAttribute('theme', 'section');
    expect(parseFloat(getComputedStyle(title).fontSize)).to.be.below(pageSize);
    header.style.width = '200px';
    expect(actions.getBoundingClientRect().top).to.be.at.least(
      header.querySelector('p').getBoundingClientRect().bottom,
    );
    actions.remove();
    await nextFrame();
    expect(header.shadowRoot.querySelector('[name="actions"]').hidden).to.be.true;
  });
});

describe('edge-to-edge tabs', () => {
  it('aligns the tab viewport and scroll controls with the content column at both widths and directions', async () => {
    const view = fixtureSync(`
      <vaadin-view-layout style="width: 600px; --vaadin-view-layout-content-max-width: 320px; --vaadin-view-layout-padding-inline: 20px">
        <div>Content</div>
        <vaadin-tabs edge-to-edge theme="show-scroll-buttons">
          <vaadin-tab style="min-width: 180px">Members</vaadin-tab>
          <vaadin-tab style="min-width: 180px">Invitations</vaadin-tab>
          <vaadin-tab style="min-width: 180px">Activity</vaadin-tab>
        </vaadin-tabs>
      </vaadin-view-layout>
    `);
    const tabs = view.querySelector('vaadin-tabs');
    for (const dir of ['ltr', 'rtl']) {
      view.dir = dir;
      for (const width of [600, 300]) {
        view.style.width = `${width}px`;
        await nextFrame();
        const column = view.firstElementChild.getBoundingClientRect();
        const strip = tabs.shadowRoot.querySelector('[part="tabs"]');
        expect(tabs.getBoundingClientRect().width).to.equal(width);
        expect(strip.getBoundingClientRect().left).to.equal(column.left);
        expect(strip.getBoundingClientRect().right).to.equal(column.right);
        expect(strip.scrollWidth).to.be.above(strip.clientWidth);
        const forward = tabs.shadowRoot.querySelector('[part="forward-button"]').getBoundingClientRect();
        expect(dir === 'ltr' ? forward.right : forward.left).to.equal(dir === 'ltr' ? column.right : column.left);
      }
    }
    view.dir = 'ltr';
    view.style.width = '800px';
    view.style.setProperty('--vaadin-view-layout-content-max-width', '700px');
    await nextFrame();
    await nextFrame();
    expect(tabs.hasAttribute('overflow')).to.be.false;
    view.style.setProperty('--vaadin-view-layout-content-max-width', '260px');
    await nextFrame();
    await nextFrame();
    expect(tabs.hasAttribute('overflow')).to.be.true;
    tabs.removeAttribute('edge-to-edge');
    expect(tabs.getBoundingClientRect().width).to.equal(view.firstElementChild.getBoundingClientRect().width);
  });
});
