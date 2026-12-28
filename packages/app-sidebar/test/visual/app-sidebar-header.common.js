import { fixtureSync, nextRender } from '@vaadin/testing-helpers';
import { visualDiff } from '@web/test-runner-visual-regression';
import '@vaadin/icon';
import '@vaadin/icons';
import '@vaadin/side-nav';
import '@vaadin/text-field';

const SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="100"><rect width="200" height="100" rx="40" fill="teal" /></svg>';

describe('app-sidebar header', () => {
  let div, sidebar;

  beforeEach(() => {
    div = document.createElement('div');
    div.style.display = 'inline-block';
  });

  describe('icon logo', () => {
    beforeEach(async () => {
      sidebar = fixtureSync(
        `
          <vaadin-app-sidebar>
            <vaadin-icon icon="vaadin:vaadin-h" slot="logo"></vaadin-icon>
            <vaadin-side-nav>
              <vaadin-side-nav-item>
                <vaadin-icon icon="vaadin:home" slot="prefix"></vaadin-icon>
                Item
              </vaadin-side-nav-item>
            </vaadin-side-nav>
          </vaadin-app-sidebar>
        `,
        div,
      );
      await nextRender();
    });

    it('default', async () => {
      await visualDiff(div, 'icon-logo');
    });
  });

  describe('image logo', () => {
    beforeEach(async () => {
      sidebar = fixtureSync(
        `
          <vaadin-app-sidebar>
            <img slot="logo" src="data:image/svg+xml,${encodeURIComponent(SVG)}" />
            <vaadin-side-nav>
              <vaadin-side-nav-item>
                <vaadin-icon icon="vaadin:home" slot="prefix"></vaadin-icon>
                Item
              </vaadin-side-nav-item>
            </vaadin-side-nav>
          </vaadin-app-sidebar>
        `,
        div,
      );
      await sidebar.querySelector('img').decode();
      await nextRender();
    });

    it('default', async () => {
      await visualDiff(div, 'image-logo');
    });
  });

  describe('title', () => {
    beforeEach(async () => {
      sidebar = fixtureSync(
        `
          <vaadin-app-sidebar header-title="App name">
            <vaadin-side-nav>
              <vaadin-side-nav-item>
                <vaadin-icon icon="vaadin:home" slot="prefix"></vaadin-icon>
                Item
              </vaadin-side-nav-item>
            </vaadin-side-nav>
          </vaadin-app-sidebar>
        `,
        div,
      );
      await nextRender();
    });

    it('default', async () => {
      await visualDiff(div, 'title');
    });

    it('rail icon-only', async () => {
      sidebar.rail = true;
      await nextRender();
      await visualDiff(div, 'title-rail-icon-only');
    });

    it('rail icon-on-top', async () => {
      sidebar.rail = true;
      sidebar.railMode = 'icon-on-top';
      await nextRender();
      await visualDiff(div, 'title-rail-icon-on-top');
    });
  });

  describe('title and logo', () => {
    beforeEach(async () => {
      sidebar = fixtureSync(
        `
          <vaadin-app-sidebar header-title="App name">
            <vaadin-icon icon="vaadin:vaadin-h" slot="logo"></vaadin-icon>
            <vaadin-side-nav>
              <vaadin-side-nav-item>
                <vaadin-icon icon="vaadin:home" slot="prefix"></vaadin-icon>
                Item
              </vaadin-side-nav-item>
            </vaadin-side-nav>
          </vaadin-app-sidebar>
        `,
        div,
      );
      await nextRender();
    });

    it('default', async () => {
      await visualDiff(div, 'title-and-logo');
    });

    it('rail icon-only', async () => {
      sidebar.rail = true;
      await nextRender();
      await visualDiff(div, 'title-and-logo-rail-icon-only');
    });

    it('rail icon-on-top', async () => {
      sidebar.rail = true;
      sidebar.railMode = 'icon-on-top';
      await nextRender();
      await visualDiff(div, 'title-and-logo-rail-icon-on-top');
    });
  });

  describe('custom content', () => {
    beforeEach(async () => {
      sidebar = fixtureSync(
        `
          <vaadin-app-sidebar>
            <vaadin-text-field slot="header-content" placeholder="Search">
              <vaadin-icon icon="vaadin:search" slot="prefix"></vaadin-icon>
            </vaadin-text-field>
            <vaadin-side-nav>
              <vaadin-side-nav-item>
                <vaadin-icon icon="vaadin:home" slot="prefix"></vaadin-icon>
                Item
              </vaadin-side-nav-item>
            </vaadin-side-nav>
          </vaadin-app-sidebar>
        `,
        div,
      );
      await nextRender();
    });

    it('default', async () => {
      await visualDiff(div, 'custom-content');
    });

    it('rail icon-only', async () => {
      sidebar.rail = true;
      await nextRender();
      await visualDiff(div, 'custom-content-rail-icon-only');
    });

    it('rail icon-on-top', async () => {
      sidebar.rail = true;
      sidebar.railMode = 'icon-on-top';
      await nextRender();
      await visualDiff(div, 'custom-content-rail-icon-on-top');
    });
  });

  describe('custom content and title', () => {
    beforeEach(async () => {
      sidebar = fixtureSync(
        `
          <vaadin-app-sidebar header-title="App name">
            <vaadin-text-field slot="header-content" placeholder="Search">
              <vaadin-icon icon="vaadin:search" slot="prefix"></vaadin-icon>
            </vaadin-text-field>
            <vaadin-side-nav>
              <vaadin-side-nav-item>
                <vaadin-icon icon="vaadin:home" slot="prefix"></vaadin-icon>
                Item
              </vaadin-side-nav-item>
            </vaadin-side-nav>
          </vaadin-app-sidebar>
        `,
        div,
      );
      await nextRender();
    });

    it('default', async () => {
      await visualDiff(div, 'custom-content-and-title');
    });

    it('rail icon-only', async () => {
      sidebar.rail = true;
      await nextRender();
      await visualDiff(div, 'custom-content-and-title-rail-icon-only');
    });

    it('rail icon-on-top', async () => {
      sidebar.rail = true;
      sidebar.railMode = 'icon-on-top';
      await nextRender();
      await visualDiff(div, 'custom-content-and-title-rail-icon-on-top');
    });
  });
});
