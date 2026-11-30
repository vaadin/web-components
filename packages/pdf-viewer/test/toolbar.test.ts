import { expect } from '@vaadin/chai-plugins';
import { sendKeys, setViewport } from '@vaadin/test-runner-commands';
import { fixtureSync, nextFrame, nextRender, nextResize, oneEvent } from '@vaadin/testing-helpers';
import sinon from 'sinon';
import './enable-feature-flag.js';
import '../vaadin-pdf-viewer.js';
import { getDeepActiveElement } from '@vaadin/a11y-base/src/focus-utils.js';
import type { Button } from '@vaadin/button';
import type { IntegerField } from '@vaadin/integer-field';
import type { Select } from '@vaadin/select';
import type { SelectItem } from '@vaadin/select/src/vaadin-select-item.js';
import type { Tooltip } from '@vaadin/tooltip';
import type { PdfViewer } from '../vaadin-pdf-viewer.js';
import {
  fixtureUrl,
  getContentBoxSize,
  loadAndRender,
  loadDocument,
  loadFixtureFrom,
  nextRenderIdle,
} from './helpers.js';

describe('toolbar', () => {
  let viewer: PdfViewer;
  let topArea: HTMLElement;
  let toolbar: HTMLElement;
  let content: HTMLElement;
  let previousButton: Button;
  let nextButton: Button;
  let pageField: IntegerField;
  let zoomOutButton: Button;
  let zoomInButton: Button;
  let zoomSelect: Select;

  function getHeader() {
    return viewer.shadowRoot!.querySelector<HTMLElement>('[part~="header"]')!;
  }

  function getToolbarControls() {
    return [...viewer.querySelectorAll<HTMLElement>(':scope > [slot^="toolbar-"]')];
  }

  function getControls() {
    return [...viewer.querySelectorAll<HTMLElement>(':scope > [slot]')].filter((control) => control.checkVisibility());
  }

  function createButton(text: string) {
    const button = document.createElement('button');
    button.slot = 'toolbar-actions';
    button.textContent = text;
    return button;
  }

  function expectControlsDisabled() {
    expect(previousButton.disabled).to.be.true;
    expect(nextButton.disabled).to.be.true;
    expect(pageField.disabled).to.be.true;
    expect(pageField.value).to.equal('');
    expect(zoomOutButton.disabled).to.be.true;
    expect(zoomInButton.disabled).to.be.true;
    expect(zoomSelect.disabled).to.be.true;
  }

  async function enterPage(value: string) {
    pageField.focus();
    (pageField.inputElement as HTMLInputElement).select();
    await sendKeys({ type: value });
    await sendKeys({ press: 'Enter' });
  }

  beforeEach(async () => {
    viewer = fixtureSync('<vaadin-pdf-viewer style="width: 600px; height: 400px"></vaadin-pdf-viewer>');
    await nextRender();
    topArea = viewer.shadowRoot!.querySelector<HTMLElement>('.top-area')!;
    toolbar = viewer.shadowRoot!.querySelector<HTMLElement>('[part~="toolbar"]')!;
    content = viewer.shadowRoot!.querySelector<HTMLElement>('[part="content"]')!;
    previousButton = viewer.querySelector<Button>('[slot="toolbar-previous-page"]')!;
    nextButton = viewer.querySelector<Button>('[slot="toolbar-next-page"]')!;
    pageField = viewer.querySelector<IntegerField>('[slot="toolbar-page"]')!;
    zoomOutButton = viewer.querySelector<Button>('[slot="toolbar-zoom-out"]')!;
    zoomInButton = viewer.querySelector<Button>('[slot="toolbar-zoom-in"]')!;
    zoomSelect = viewer.querySelector<Select>('[slot="toolbar-zoom"]')!;
  });

  describe('without document', () => {
    it('should disable the controls while a document loads', async () => {
      viewer.src = fixtureUrl('multi-page.pdf');
      await nextFrame();
      expectControlsDisabled();
    });

    it('should disable the controls when the document could not be loaded', async () => {
      viewer.src = fixtureUrl('invalid.pdf');
      await oneEvent(viewer, 'document-error');
      await nextFrame();
      expectControlsDisabled();
    });
  });

  describe('page navigation', () => {
    beforeEach(async () => {
      await loadAndRender(viewer, fixtureUrl('multi-page.pdf'));
    });

    it('should show the current page in the page field', () => {
      expect(pageField.value).to.equal('1');
    });

    it('should update the page field when the page changes', async () => {
      viewer.scrollToPage(3);
      await nextRenderIdle(viewer);
      expect(pageField.value).to.equal('3');
    });

    it('should go to the next page when clicking next page', async () => {
      nextButton.click();
      await nextRenderIdle(viewer);
      expect(viewer.page).to.equal(2);
    });

    it('should go to the previous page when clicking previous page', async () => {
      viewer.scrollToPage(3);
      await nextRenderIdle(viewer);
      previousButton.click();
      await nextRenderIdle(viewer);
      expect(viewer.page).to.equal(2);
    });

    it('should show the label of the page buttons in a tooltip', () => {
      const previousTooltip = previousButton.querySelector<Tooltip>('vaadin-tooltip')!;
      const nextTooltip = nextButton.querySelector<Tooltip>('vaadin-tooltip')!;
      expect(previousTooltip.target).to.equal(previousButton);
      expect(previousTooltip.text).to.equal('Previous page');
      expect(nextTooltip.target).to.equal(nextButton);
      expect(nextTooltip.text).to.equal('Next page');
    });

    it('should use the texts set with i18n', async () => {
      viewer.i18n = { nextPage: 'Next', page: 'Seite', pageError: 'Max. {pageCount}' };
      await enterPage('999');
      await nextFrame();
      expect(nextButton.querySelector<Tooltip>('vaadin-tooltip')!.text).to.equal('Next');
      expect(previousButton.querySelector<Tooltip>('vaadin-tooltip')!.text).to.equal('Previous page');
      expect(pageField.accessibleName).to.equal('Seite');
      expect(pageField.errorMessage).to.equal('Max. 6');
    });

    it('should toggle disabled on previous page button on the first page', async () => {
      expect(previousButton.disabled).to.be.true;
      viewer.scrollToPage(2);
      await nextRenderIdle(viewer);
      expect(previousButton.disabled).to.be.false;
    });

    it('should toggle disabled on next page button on the last page', async () => {
      expect(nextButton.disabled).to.be.false;
      viewer.scrollToPage(6);
      await nextRenderIdle(viewer);
      expect(nextButton.disabled).to.be.true;
    });

    it('should go to the page entered in the page field', async () => {
      const idle = nextRenderIdle(viewer);
      await enterPage('4');
      await idle;
      expect(viewer.page).to.equal(4);
    });

    it('should not submit a form that contains the viewer on Enter in the page field', async () => {
      const form = document.createElement('form');
      viewer.parentElement!.appendChild(form);
      form.appendChild(viewer);
      const spy = sinon.spy((event: Event) => event.preventDefault());
      form.addEventListener('submit', spy);
      await enterPage('4');
      await nextFrame();
      expect(spy).to.be.not.called;
    });

    it('should not let the change and input events of the page field reach the application', async () => {
      const spy = sinon.spy();
      viewer.addEventListener('change', spy);
      viewer.addEventListener('input', spy);
      await enterPage('4');
      await nextFrame();
      expect(spy).to.be.not.called;
    });

    it('should keep focus on the next page button when it gets disabled', async () => {
      viewer.scrollToPage(5);
      await nextRenderIdle(viewer);
      nextButton.focus();
      await sendKeys({ press: 'Enter' });
      await nextFrame();
      expect(viewer.page).to.equal(6);
      expect(nextButton.disabled).to.be.true;
      expect(document.activeElement).to.equal(nextButton);
    });

    describe('page out of range', () => {
      beforeEach(async () => {
        await enterPage('999');
        await nextFrame();
      });

      it('should keep the entered page and show an error', () => {
        expect(viewer.page).to.equal(1);
        expect(pageField.value).to.equal('999');
        expect(pageField.invalid).to.be.true;
        expect(pageField.errorMessage).to.equal('Enter 1–6');
      });

      it('should go to a page entered after it', async () => {
        await enterPage('4');
        await nextRenderIdle(viewer);
        expect(viewer.page).to.equal(4);
        expect(pageField.value).to.equal('4');
        expect(pageField.invalid).to.be.false;
      });

      it('should show the current page again when the page changes', async () => {
        viewer.scrollToPage(3);
        await nextRenderIdle(viewer);
        expect(pageField.value).to.equal('3');
        expect(pageField.invalid).to.be.false;
      });

      it('should show the current page again when the field is cleared', async () => {
        (pageField.inputElement as HTMLInputElement).select();
        await sendKeys({ press: 'Backspace' });
        await sendKeys({ press: 'Enter' });
        await nextFrame();
        expect(pageField.value).to.equal('1');
        expect(pageField.invalid).to.be.false;
      });
    });
  });

  describe('zoom', () => {
    beforeEach(async () => {
      await loadAndRender(viewer, fixtureUrl('multi-page.pdf'));
    });

    afterEach(() => {
      sinon.restore();
    });

    function getItemLabel(value: string) {
      return zoomSelect.items!.find((item) => item.value === value)!.label;
    }

    async function selectZoomItem(value: string) {
      zoomSelect.opened = true;
      await nextRender();
      [...zoomSelect.querySelectorAll<SelectItem>('vaadin-select-item')].find((item) => item.value === value)!.click();
      await nextRenderIdle(viewer);
    }

    it('should show the zoom in the zoom select', () => {
      expect(zoomSelect.value).to.equal('page-width');
    });

    it('should show a zoom that is not one of the levels', async () => {
      viewer.zoom = 1.1;
      await nextRenderIdle(viewer);
      expect(zoomSelect.value).to.equal('1.1');
      expect(getItemLabel('1.1')).to.equal('110%');
    });

    it('should keep the zoom items when the page changes', async () => {
      const { items } = zoomSelect;
      viewer.scrollToPage(3);
      await nextRenderIdle(viewer);
      expect(zoomSelect.items).to.equal(items);
    });

    it('should zoom to the level selected in the zoom select', async () => {
      await selectZoomItem('2');
      expect(viewer.zoom).to.equal(2);
    });

    it('should not let the change event of the zoom select reach the application', async () => {
      const spy = sinon.spy();
      viewer.addEventListener('change', spy);
      await selectZoomItem('2');
      expect(spy).to.be.not.called;
    });

    it('should zoom in to the next level', async () => {
      viewer.zoom = 1;
      await nextRenderIdle(viewer);
      zoomInButton.click();
      await nextRenderIdle(viewer);
      expect(viewer.zoom).to.equal(1.25);
    });

    it('should zoom out to the previous level', async () => {
      viewer.zoom = 1;
      await nextRenderIdle(viewer);
      zoomOutButton.click();
      await nextRenderIdle(viewer);
      expect(viewer.zoom).to.equal(0.75);
    });

    it('should zoom in from a fit zoom to the next level above its scale', async () => {
      // 600px wide, so page-width is between 50% and 75%
      zoomInButton.click();
      await nextRenderIdle(viewer);
      expect(viewer.zoom).to.equal(0.75);
    });

    it('should toggle disabled on zoom in button at the largest zoom', async () => {
      viewer.zoom = 4;
      await nextRenderIdle(viewer);
      expect(zoomInButton.disabled).to.be.true;
      viewer.zoom = 3;
      await nextRenderIdle(viewer);
      expect(zoomInButton.disabled).to.be.false;
    });

    it('should toggle disabled on zoom out button at the smallest zoom', async () => {
      viewer.zoom = 0.25;
      await nextRenderIdle(viewer);
      expect(zoomOutButton.disabled).to.be.true;
      viewer.zoom = 0.5;
      await nextRenderIdle(viewer);
      expect(zoomOutButton.disabled).to.be.false;
    });

    it('should show the label of the zoom buttons in a tooltip', () => {
      expect(zoomOutButton.querySelector<Tooltip>('vaadin-tooltip')!.text).to.equal('Zoom out');
      expect(zoomInButton.querySelector<Tooltip>('vaadin-tooltip')!.text).to.equal('Zoom in');
    });

    it('should use the zoom texts set with i18n', async () => {
      viewer.i18n = { zoomIn: 'Größer', zoom: 'Vergrößerung', pageWidth: 'Seitenbreite', pageFit: 'Ganze Seite' };
      await nextFrame();
      expect(zoomInButton.querySelector<Tooltip>('vaadin-tooltip')!.text).to.equal('Größer');
      expect(zoomOutButton.querySelector<Tooltip>('vaadin-tooltip')!.text).to.equal('Zoom out');
      expect(zoomSelect.accessibleName).to.equal('Vergrößerung');
      expect(getItemLabel('page-width')).to.equal('Seitenbreite');
      expect(getItemLabel('page-fit')).to.equal('Ganze Seite');
    });
  });

  it('should show the toolbar without scrolling on a narrow viewer', async () => {
    viewer.style.maxWidth = '320px';
    await loadAndRender(viewer, fixtureUrl('multi-page.pdf'));
    expect(topArea.scrollHeight).to.be.at.most(topArea.clientHeight);
  });

  describe('header', () => {
    let title: HTMLElement;

    beforeEach(() => {
      title = viewer.shadowRoot!.querySelector<HTMLElement>('[part~="title"]')!;
    });

    it('should show the header by default', () => {
      expect(viewer.headerHidden).to.be.false;
      expect(getHeader().checkVisibility()).to.be.true;
    });

    it('should hide the header when set as attribute', async () => {
      viewer.setAttribute('header-hidden', '');
      await nextFrame();
      expect(getHeader().checkVisibility()).to.be.false;
    });

    it('should show the file name of src while the document loads', async () => {
      viewer.src = fixtureUrl('multi-page.pdf');
      await nextFrame();
      expect(title.textContent).to.equal('multi-page.pdf');
    });

    it('should show the file name of src when the document could not be loaded', async () => {
      viewer.src = fixtureUrl('invalid.pdf');
      await oneEvent(viewer, 'document-error');
      await nextFrame();
      expect(title.textContent).to.equal('invalid.pdf');
    });

    it('should show fileName instead of the file name of src', async () => {
      viewer.src = fixtureUrl('multi-page.pdf');
      viewer.fileName = 'report.pdf';
      await nextFrame();
      expect(title.textContent).to.equal('report.pdf');
    });

    it('should show the file name from the Content-Disposition header instead of the file name of src', async () => {
      await loadFixtureFrom(viewer, new URL('/files/multi-page.pdf', location.href).href, {
        'Content-Disposition': 'inline; filename="report.pdf"',
      });
      await nextFrame();
      expect(title.textContent).to.equal('report.pdf');
    });

    it('should show fileName instead of the file name from the Content-Disposition header', async () => {
      await loadFixtureFrom(viewer, new URL('/files/multi-page.pdf', location.href).href, {
        'Content-Disposition': 'inline; filename="report.pdf"',
      });
      viewer.fileName = 'summary.pdf';
      await nextFrame();
      expect(title.textContent).to.equal('summary.pdf');
    });

    it('should not show the name of the previous document when the next one fails to load', async () => {
      await loadFixtureFrom(viewer, new URL('/files/multi-page.pdf', location.href).href, {
        'Content-Disposition': 'inline; filename="report.pdf"',
      });
      viewer.src = new URL('/files/missing', location.href).href;
      await oneEvent(viewer, 'document-error');
      await nextFrame();
      expect(title.textContent).to.equal('PDF document');
    });

    it('should show a fallback title for src without a PDF file name', async () => {
      await loadFixtureFrom(viewer, new URL('/files/123', location.href).href);
      await nextFrame();
      expect(title.textContent).to.equal('PDF document');
    });

    it('should show a fallback title for a blob URL instead of the title of the document', async () => {
      const blob = await fetch(fixtureUrl('multi-page.pdf')).then((response) => response.blob());
      const url = URL.createObjectURL(blob);
      try {
        await loadAndRender(viewer, url);
        expect(title.textContent).to.equal('PDF document');
      } finally {
        URL.revokeObjectURL(url);
      }
    });

    it('should use the fallback title set with i18n', async () => {
      viewer.i18n = { document: 'PDF-Dokument' };
      await nextFrame();
      expect(title.textContent).to.equal('PDF-Dokument');
    });
  });

  describe('hidden toolbar', () => {
    beforeEach(async () => {
      await loadAndRender(viewer, fixtureUrl('multi-page.pdf'));
    });

    it('should not hide the toolbar by default', () => {
      expect(viewer.toolbarHidden).to.be.false;
      expect(toolbar.checkVisibility()).to.be.true;
    });

    it('should toggle the toolbar and its controls on toolbarHidden change', async () => {
      viewer.toolbarHidden = true;
      await nextFrame();
      expect(toolbar.checkVisibility()).to.be.false;
      expect(getToolbarControls()).to.be.empty;

      viewer.toolbarHidden = false;
      await nextFrame();
      expect(toolbar.checkVisibility()).to.be.true;
      expect(getToolbarControls()).to.have.lengthOf(8);
      expect(getToolbarControls().every((control) => control.checkVisibility())).to.be.true;
    });

    it('should hide the toolbar when set as attribute', async () => {
      viewer.setAttribute('toolbar-hidden', '');
      await nextFrame();
      expect(viewer.toolbarHidden).to.be.true;
      expect(toolbar.checkVisibility()).to.be.false;
      expect(getToolbarControls()).to.be.empty;
    });

    it('should fire toolbar-hidden-changed on toolbarHidden change', async () => {
      const spy = sinon.spy();
      viewer.addEventListener('toolbar-hidden-changed', spy);
      viewer.toolbarHidden = true;
      await nextFrame();
      expect(spy).to.be.calledOnce;
      expect(spy.firstCall.args[0].detail.value).to.be.true;
    });

    it('should toggle a child in the toolbar-actions slot on toolbarHidden change', async () => {
      const approve = createButton('Approve');
      viewer.appendChild(approve);
      viewer.toolbarHidden = true;
      await nextFrame();
      expect(approve.parentElement).to.equal(viewer);
      expect(approve.checkVisibility()).to.be.false;

      viewer.toolbarHidden = false;
      await nextFrame();
      expect(approve.checkVisibility()).to.be.true;
    });

    it('should fit the whole page again when the toolbar hides', async () => {
      viewer.zoom = 'page-fit';
      await nextRenderIdle(viewer);
      viewer.toolbarHidden = true;
      await nextResize(content);
      await nextRenderIdle(viewer);
      const page = viewer.shadowRoot!.querySelector<HTMLElement>('[part~="page"]')!;
      expect(page.offsetHeight).to.be.closeTo(getContentBoxSize(content).height, 1);
    });

    it('should show the title in the header', async () => {
      viewer.toolbarHidden = true;
      await nextFrame();
      expect(getHeader().checkVisibility()).to.be.true;
      expect(getHeader().textContent!.trim()).to.equal('multi-page.pdf');
    });

    it('should hide the toolbar without the header', async () => {
      viewer.headerHidden = true;
      viewer.toolbarHidden = true;
      await nextFrame();
      expect(getHeader().checkVisibility()).to.be.false;
      expect(toolbar.checkVisibility()).to.be.false;
    });

    describe('set before attach', () => {
      let detached: PdfViewer;

      afterEach(() => {
        detached.remove();
      });

      it('should not render the controls', async () => {
        detached = document.createElement('vaadin-pdf-viewer');
        detached.toolbarHidden = true;
        document.body.appendChild(detached);
        await nextRender();
        expect(detached.querySelector('[slot^="toolbar-"]')).to.be.null;
        expect(detached.shadowRoot!.querySelector<HTMLElement>('[part~="toolbar"]')!.checkVisibility()).to.be.false;
        expect(detached.shadowRoot!.querySelector<HTMLElement>('[part~="header"]')!.checkVisibility()).to.be.true;
      });
    });
  });

  describe('collapsible toolbar', () => {
    beforeEach(async () => {
      await loadAndRender(viewer, fixtureUrl('multi-page.pdf'));
    });

    it('should not make the toolbar collapsible by default', () => {
      expect(viewer.toolbarCollapsible).to.be.false;
      expect(getHeader().localName).to.equal('div');
      expect(getHeader().hasAttribute('aria-expanded')).to.be.false;
      expect(getHeader().querySelector('[part~="header-toggle"]')).to.be.null;
    });

    it('should not hide the toolbar on header click by default', async () => {
      getHeader().click();
      await nextFrame();
      expect(viewer.toolbarHidden).to.be.false;
      expect(toolbar.checkVisibility()).to.be.true;
    });

    it('should not make the header a tab stop by default', async () => {
      viewer.toolbarHidden = true;
      await nextFrame();
      content.focus();
      await sendKeys({ press: 'Shift+Tab' });
      expect(viewer.contains(getDeepActiveElement())).to.be.false;
    });

    it('should toggle the header button on toolbarCollapsible change', async () => {
      viewer.toolbarCollapsible = true;
      await nextFrame();
      expect(getHeader().localName).to.equal('button');
      expect(getHeader().getAttribute('aria-expanded')).to.equal('true');
      expect(getHeader().querySelector('[part~="header-toggle"]')).to.be.ok;

      viewer.toolbarCollapsible = false;
      await nextFrame();
      expect(getHeader().localName).to.equal('div');
      expect(getHeader().hasAttribute('aria-expanded')).to.be.false;
      expect(getHeader().querySelector('[part~="header-toggle"]')).to.be.null;
    });

    it('should make the toolbar collapsible when set as attribute', async () => {
      viewer.setAttribute('toolbar-collapsible', '');
      await nextFrame();
      expect(viewer.toolbarCollapsible).to.be.true;
      expect(getHeader().localName).to.equal('button');
    });

    it('should show the title in the header button', async () => {
      viewer.toolbarCollapsible = true;
      await nextFrame();
      expect(getHeader().textContent!.trim()).to.equal('multi-page.pdf');
    });

    it('should hide and show the toolbar on header click', async () => {
      viewer.toolbarCollapsible = true;
      await nextFrame();
      const spy = sinon.spy();
      viewer.addEventListener('toolbar-hidden-changed', spy);
      getHeader().click();
      await nextFrame();
      expect(viewer.toolbarHidden).to.be.true;
      expect(spy).to.be.calledOnce;
      expect(toolbar.checkVisibility()).to.be.false;
      expect(getHeader().getAttribute('aria-expanded')).to.equal('false');

      getHeader().click();
      await nextFrame();
      expect(viewer.toolbarHidden).to.be.false;
      expect(spy).to.be.calledTwice;
      expect(toolbar.checkVisibility()).to.be.true;
      expect(getHeader().getAttribute('aria-expanded')).to.equal('true');
    });

    it('should keep the controls of the hidden toolbar in the DOM', async () => {
      viewer.toolbarCollapsible = true;
      viewer.toolbarHidden = true;
      await nextFrame();
      expect(toolbar.checkVisibility()).to.be.false;
      expect(getToolbarControls()).to.have.lengthOf(8);
    });

    it('should toggle the controls of the hidden toolbar on toolbarCollapsible change', async () => {
      viewer.toolbarHidden = true;
      viewer.toolbarCollapsible = true;
      await nextFrame();
      expect(getToolbarControls()).to.have.lengthOf(8);

      viewer.toolbarCollapsible = false;
      await nextFrame();
      expect(toolbar.checkVisibility()).to.be.false;
      expect(getToolbarControls()).to.be.empty;
    });

    it('should hide the header button with headerHidden', async () => {
      viewer.toolbarCollapsible = true;
      viewer.headerHidden = true;
      await nextFrame();
      expect(getHeader().checkVisibility()).to.be.false;
    });

    it('should keep focus on the header when it is activated with the keyboard', async () => {
      viewer.toolbarCollapsible = true;
      await nextFrame();
      getHeader().focus();
      await sendKeys({ press: 'Enter' });
      await nextFrame();
      expect(viewer.toolbarHidden).to.be.true;
      expect(viewer.shadowRoot!.activeElement).to.equal(getHeader());
    });
  });

  describe('toolbar-actions slot', () => {
    let approve: HTMLButtonElement;

    beforeEach(async () => {
      await loadDocument(viewer, 'multi-page.pdf');
      await nextFrame();
      approve = createButton('Approve');
      viewer.appendChild(approve);
      await nextFrame();
    });

    it('should keep a child added after the first render when the toolbar renders again', async () => {
      viewer.scrollToPage(2);
      await nextRenderIdle(viewer);
      expect(approve.parentElement).to.equal(viewer);
      expect(approve.checkVisibility()).to.be.true;
    });

    it('should keep a child added after the first render when the viewer is detached and attached again', async () => {
      const parent = viewer.parentElement!;
      viewer.remove();
      await nextFrame();
      const loaded = oneEvent(viewer, 'document-load');
      parent.appendChild(viewer);
      await loaded;
      await nextFrame();
      expect(approve.parentElement).to.equal(viewer);
      expect(approve.checkVisibility()).to.be.true;
      expect(viewer.querySelectorAll('[slot="toolbar-next-page"]')).to.have.lengthOf(1);
    });
  });

  describe('small screen', () => {
    let width: number;
    let height: number;

    before(() => {
      width = window.innerWidth;
      height = window.innerHeight;
    });

    beforeEach(async () => {
      await loadAndRender(viewer, fixtureUrl('multi-page.pdf'));
    });

    afterEach(async () => {
      await setViewport({ width, height });
    });

    it('should hide the page navigation and the zoom select on a narrow screen', async () => {
      await setViewport({ width: 400, height });
      expect(getControls().map((control) => control.slot)).to.have.members([
        'toolbar-sidebar',
        'toolbar-zoom-out',
        'toolbar-zoom-in',
        'toolbar-download',
      ]);
    });

    it('should hide the page navigation and the zoom select on a low screen', async () => {
      await setViewport({ width, height: 400 });
      expect(getControls().map((control) => control.slot)).to.have.members([
        'toolbar-sidebar',
        'toolbar-zoom-out',
        'toolbar-zoom-in',
        'toolbar-download',
      ]);
    });
  });

  describe('large text', () => {
    beforeEach(async () => {
      // The toolbar needs more than 60% of the height
      viewer.style.maxWidth = '200px';
      viewer.style.maxHeight = '190px';
      viewer.style.fontSize = '32px';
      // The header is a tab stop only as a button
      viewer.toolbarCollapsible = true;
      await loadAndRender(viewer, fixtureUrl('multi-page.pdf'));
    });

    it('should keep at least 40% of the viewer for the pages', () => {
      expect(content.getBoundingClientRect().height).to.be.at.least(viewer.getBoundingClientRect().height * 0.4 - 2);
    });

    it('should scroll each control into view when focused with the keyboard', async () => {
      expect(topArea.scrollHeight).to.be.greaterThan(topArea.clientHeight);
      const header = getHeader();
      content.focus();
      await sendKeys({ press: 'Shift+Tab' });
      const visited = new Set<HTMLElement>();
      for (let i = 0; i < 10; i++) {
        const active = getDeepActiveElement();
        const control = [header, ...getControls()].find((element) => element === active || element.contains(active));
        if (!control) {
          break;
        }
        visited.add(control);
        const name = control.slot || control.localName;
        const rect = control.getBoundingClientRect();
        const areaRect = topArea.getBoundingClientRect();
        const viewerRect = viewer.getBoundingClientRect();
        const top = Math.max(areaRect.top, viewerRect.top);
        const bottom = Math.min(areaRect.bottom, viewerRect.bottom);
        // Leave room for the focus ring, which the header draws inside.
        const room = control === header ? 0 : 3;
        expect(rect.top, name).to.be.at.least(top + room);
        expect(rect.bottom, name).to.be.at.most(bottom - room);
        expect(viewer.scrollTop, name).to.equal(0);
        await sendKeys({ press: 'Shift+Tab' });
      }
      expect(visited).to.include(zoomSelect);
      expect(visited).to.include(pageField);
      expect(visited).to.include(nextButton);
      expect(visited).to.include(header);
    });
  });
});
