import { expect } from '@vaadin/chai-plugins';
import { fixtureSync, nextRender, nextUpdate, oneEvent } from '@vaadin/testing-helpers';
import '../enable-feature-flag.js';
import '../../vaadin-pdf-viewer.js';
import { resetUniqueId } from '@vaadin/component-base/src/unique-id-utils.js';
import type { PdfViewer } from '../../vaadin-pdf-viewer.js';
import { fixtureUrl, nextRenderIdle } from '../helpers.js';

describe('vaadin-pdf-viewer', () => {
  let viewer: PdfViewer;

  beforeEach(async () => {
    resetUniqueId();
    viewer = fixtureSync('<vaadin-pdf-viewer></vaadin-pdf-viewer>');
    await nextRender();
  });

  describe('host', () => {
    // Leaves out the tooltips of the buttons and the items of the select.
    const options = { ignoreTags: ['vaadin-tooltip'], ignoreChildren: ['vaadin-select'] };

    it('default', async () => {
      await expect(viewer).dom.to.equalSnapshot(options);
    });

    it('document', async () => {
      viewer.src = fixtureUrl('multi-page.pdf');
      await oneEvent(viewer, 'document-load');
      await nextUpdate(viewer);
      await expect(viewer).dom.to.equalSnapshot(options);
    });

    it('toolbar hidden', async () => {
      viewer.toolbarHidden = true;
      await nextUpdate(viewer);
      await expect(viewer).dom.to.equalSnapshot(options);
    });
  });

  describe('shadow', () => {
    it('default', async () => {
      await expect(viewer).shadowDom.to.equalSnapshot();
    });

    it('document', async () => {
      viewer.src = fixtureUrl('multi-page.pdf');
      await nextRenderIdle(viewer);
      // Sizes depend on the browser and the device pixel ratio
      await expect(viewer).shadowDom.to.equalSnapshot({ ignoreAttributes: ['style', 'width', 'height'] });
    });

    it('header title', async () => {
      viewer.headerTitle = 'Annual report';
      viewer.src = fixtureUrl('multi-page.pdf');
      await nextRenderIdle(viewer);
      await expect(viewer).shadowDom.to.equalSnapshot({ ignoreAttributes: ['style', 'width', 'height'] });
    });

    it('header hidden', async () => {
      viewer.headerHidden = true;
      viewer.src = fixtureUrl('multi-page.pdf');
      await nextRenderIdle(viewer);
      await expect(viewer).shadowDom.to.equalSnapshot({ ignoreAttributes: ['style', 'width', 'height'] });
    });

    it('toolbar hidden', async () => {
      viewer.toolbarHidden = true;
      viewer.src = fixtureUrl('multi-page.pdf');
      await nextRenderIdle(viewer);
      await expect(viewer).shadowDom.to.equalSnapshot({ ignoreAttributes: ['style', 'width', 'height'] });
    });

    it('toolbar collapsible', async () => {
      viewer.toolbarCollapsible = true;
      viewer.src = fixtureUrl('multi-page.pdf');
      await nextRenderIdle(viewer);
      await expect(viewer).shadowDom.to.equalSnapshot({ ignoreAttributes: ['style', 'width', 'height'] });
    });

    it('toolbar collapsible hidden', async () => {
      viewer.toolbarCollapsible = true;
      viewer.toolbarHidden = true;
      await nextUpdate(viewer);
      await expect(viewer).shadowDom.to.equalSnapshot();
    });
  });

  describe('sidebar', () => {
    it('thumbnails', async () => {
      viewer.sidebarOpened = true;
      viewer.src = fixtureUrl('multi-page.pdf');
      await nextRenderIdle(viewer);
      const sidebar = viewer.shadowRoot!.querySelector('[part="sidebar"]')!;
      // The thumbnails near the visible part of the list render one at a time.
      await expect(sidebar).dom.to.equalSnapshot({ ignoreTags: ['canvas'], ignoreAttributes: ['style'] });
    });

    it('overlay', async () => {
      viewer.style.width = '400px';
      viewer.sidebarOpened = true;
      viewer.src = fixtureUrl('multi-page.pdf');
      await nextRenderIdle(viewer);
      const sidebar = viewer.shadowRoot!.querySelector('[part="sidebar"]')!;
      await expect(sidebar).dom.to.equalSnapshot({ ignoreChildren: ['div'], ignoreAttributes: ['style'] });
    });
  });

  describe('page', () => {
    // Sizes and positions depend on the browser and the device pixel ratio
    const ignoreAttributes = ['style', 'width', 'height'];

    it('tagged', async () => {
      viewer.src = fixtureUrl('tagged.pdf');
      await nextRenderIdle(viewer);
      const page = viewer.shadowRoot!.querySelector('[part="page"]')!;
      await expect(page).dom.to.equalSnapshot({ ignoreAttributes });
    });

    it('links', async () => {
      viewer.src = fixtureUrl('links.pdf');
      await nextRenderIdle(viewer);
      const page = viewer.shadowRoot!.querySelector('[part="page"]')!;
      await expect(page).dom.to.equalSnapshot({ ignoreAttributes });
    });
  });
});
