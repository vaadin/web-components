import { expect } from '@vaadin/chai-plugins';
import { fixtureSync, nextRender } from '@vaadin/testing-helpers';
import './enable-feature-flag.js';
import '../vaadin-app-sidebar.js';
import type { AppSidebar } from '../vaadin-app-sidebar.js';

describe('vaadin-app-sidebar', () => {
  let sidebar: AppSidebar;

  beforeEach(async () => {
    sidebar = fixtureSync('<vaadin-app-sidebar></vaadin-app-sidebar>');
    await nextRender();
  });

  describe('custom element definition', () => {
    let tagName: string;

    beforeEach(() => {
      tagName = sidebar.tagName.toLowerCase();
    });

    it('should be defined in custom element registry', () => {
      expect(customElements.get(tagName)).to.be.ok;
    });

    it('should have a valid static "is" getter', () => {
      expect((customElements.get(tagName) as any).is).to.equal(tagName);
    });
  });
});
