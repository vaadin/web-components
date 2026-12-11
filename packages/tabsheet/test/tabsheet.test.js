import { expect } from '@vaadin/chai-plugins';
import { aTimeout, fixtureSync, nextFrame, nextResize } from '@vaadin/testing-helpers';
import sinon from 'sinon';
import '../src/vaadin-tabsheet.js';

describe('tabsheet', () => {
  let tabsheet, tabs;

  beforeEach(async () => {
    tabsheet = fixtureSync(`
      <vaadin-tabsheet>
        <div slot="prefix">Prefix</div>
        <div slot="suffix">Suffix</div>

        <vaadin-tabs slot="tabs">
          <vaadin-tab id="tab-1">Tab 1</vaadin-tab>
          <vaadin-tab id="tab-2">Tab 2</vaadin-tab>
          <vaadin-tab id="tab-3">Tab 3</vaadin-tab>
        </vaadin-tabs>

        <p tab="tab-1">Panel 1</p>
        <p tab="tab-2">Panel 2</p>
        <p tab="tab-3">Panel 3</p>
      </vaadin-tabsheet>
    `);
    tabs = tabsheet.querySelector('vaadin-tabs');

    await nextFrame();
  });

  function getPanels() {
    return [...tabsheet.querySelectorAll(`[tab]`)];
  }

  describe('custom element definition', () => {
    let tagName;

    beforeEach(() => {
      tagName = tabsheet.tagName.toLowerCase();
    });

    it('should be defined in custom element registry', () => {
      expect(customElements.get(tagName)).to.be.ok;
    });

    it('should have a valid static "is" getter', () => {
      expect(customElements.get(tagName).is).to.equal(tagName);
    });
  });

  describe('items', () => {
    it('should set items to the array of child tabs', () => {
      expect(tabsheet.items).to.be.an('array');
      expect(tabsheet.items.length).to.be.equal(3);
    });

    it('should update items value when the tabs items change', async () => {
      tabs.removeChild(tabsheet.items[2]);
      await nextFrame();
      expect(tabsheet.items.length).to.be.equal(2);
    });

    it('should not update items value when a detached tabs items change', async () => {
      tabs.remove();
      await nextFrame();
      tabs.removeChild(tabs.items[2]);
      tabs._observer.flush();
      expect(tabsheet.items.length).not.to.be.equal(2);
    });

    it('should empty items value when the tabs is detached', async () => {
      tabs.remove();
      await nextFrame();
      expect(tabsheet.items.length).to.be.equal(0);
    });
  });

  describe('selected', () => {
    it('should select the first tab by default', () => {
      expect(tabsheet.selected).to.equal(0);
      expect(tabsheet.items[0].selected).to.be.true;
    });

    it('should update selected to new index when other tab is selected', async () => {
      tabs.items[1].click();
      await nextFrame();
      expect(tabsheet.items[1].selected).to.be.true;
      expect(tabsheet.selected).to.equal(1);
    });

    it('should not update selected on selection on a detached tabs', async () => {
      tabs.remove();
      await nextFrame();
      tabs.selected = 1;
      tabs.items[1].click();
      await nextFrame();
      expect(tabsheet.selected).not.to.equal(1);
    });

    it('should close currently selected tab when another one is selected', async () => {
      tabs.items[1].click();
      await nextFrame();
      expect(tabsheet.items[1].selected).to.be.true;
      expect(tabsheet.items[0].selected).to.be.false;
    });

    it('should not change selected state if tab has been removed', async () => {
      const tab = tabsheet.items[1];
      tabs.removeChild(tab);
      tabs._observer.flush();
      tab.selected = true;
      await nextFrame();
      expect(tabsheet.selected).to.equal(0);
    });

    it('should dispatch selected-changed event when selected changes', async () => {
      const spy = sinon.spy();
      tabsheet.addEventListener('selected-changed', spy);
      tabs.items[1].click();
      await nextFrame();
      expect(spy.calledOnce).to.be.true;
    });
  });

  describe('syncing properties', () => {
    it('should propagate selected value to tabs', async () => {
      expect(tabs.selected).to.equal(tabsheet.selected);
      tabsheet.selected = 1;
      await nextFrame();
      expect(tabs.selected).to.equal(tabsheet.selected);
    });

    it('should propagate selected value from tabs after setting it on the tabsheet', async () => {
      tabsheet.selected = 2;
      await nextFrame();
      tabs.selected = 1;
      await nextFrame();
      expect(tabsheet.selected).to.equal(1);
      expect(tabs.selected).to.equal(1);
    });

    it('should not propagate value to a detached tabs', async () => {
      tabs.remove();
      await nextFrame();
      tabsheet.selected = 1;
      await nextFrame();
      expect(tabs.selected).not.to.equal(tabsheet.selected);
    });
  });

  describe('replacing tabs', () => {
    let newTabs;

    beforeEach(() => {
      newTabs = fixtureSync(`
        <vaadin-tabs slot="tabs">
          <vaadin-tab id="tab-1">Tab 1</vaadin-tab>
          <vaadin-tab id="tab-2">Tab 2</vaadin-tab>
          <vaadin-tab id="tab-3">Tab 3</vaadin-tab>
        </vaadin-tabs>
      `);
    });

    it('should keep the selection set on the tabsheet', async () => {
      tabsheet.selected = 2;
      await nextFrame();
      tabs.replaceWith(newTabs);
      await nextFrame();
      expect(tabsheet.selected).to.equal(2);
      expect(newTabs.selected).to.equal(2);
    });

    it('should keep the selection set on the tabsheet back to the tab selected by click', async () => {
      tabs.items[2].click();
      await nextFrame();
      tabsheet.selected = 1;
      await nextFrame();
      tabsheet.selected = 2;
      await nextFrame();
      tabs.replaceWith(newTabs);
      await nextFrame();
      expect(tabsheet.selected).to.equal(2);
      expect(newTabs.selected).to.equal(2);
    });

    it('should take the selection of the new tabs after a tab was selected by click', async () => {
      tabs.items[2].click();
      await nextFrame();
      tabs.replaceWith(newTabs);
      await nextFrame();
      expect(tabsheet.selected).to.equal(0);
      expect(getPanels()[0].hidden).to.be.false;
    });
  });

  describe('panels', () => {
    it('should only show the first panel by default', () => {
      expect(getPanels()[0].hidden).to.be.false;
      expect(getPanels()[1].hidden).to.be.true;
      expect(getPanels()[2].hidden).to.be.true;
    });

    it('should show another panel on tab change', async () => {
      tabsheet.selected = 1;
      await nextFrame();
      expect(getPanels()[0].hidden).to.be.true;
      expect(getPanels()[1].hidden).to.be.false;
    });

    it('should not show a panel if no matching panel found', async () => {
      tabsheet.selected = 3;
      await nextFrame();
      expect(getPanels()[0].hidden).to.be.true;
      expect(getPanels()[1].hidden).to.be.true;
      expect(getPanels()[2].hidden).to.be.true;
    });

    it('should override display style when panel is hidden', async () => {
      tabsheet.selected = 1;
      await nextFrame();
      const panel2 = getPanels()[2];
      panel2.style.display = 'contents';
      const display = getComputedStyle(panel2).display;
      expect(display).to.equal('none');
    });

    it('should bind dynamically added tab and panel', async () => {
      // Create a new tab and panel
      const tab = document.createElement('vaadin-tab');
      const panel = document.createElement('div');
      tab.id = 'tab-4';
      panel.setAttribute('tab', 'tab-4');
      tabs.appendChild(tab);
      tabsheet.appendChild(panel);

      await nextFrame();

      expect(panel.role).to.equal('tabpanel');
      expect(panel.hidden).to.be.true;
      expect(panel.getAttribute('aria-labelledby')).to.equal(tab.id);
      expect(panel.id).to.be.ok;

      const panelId = panel.id;
      expect(tab.getAttribute('aria-controls')).to.equal(panelId);
    });

    it('should not overwrite the id of a dynamically added panel', async () => {
      // Create a new tab and panel
      const tab = document.createElement('vaadin-tab');
      const panel = document.createElement('div');
      tab.id = 'tab-4';
      panel.setAttribute('tab', 'tab-4');
      panel.id = 'custom-id';
      tabs.appendChild(tab);
      tabsheet.appendChild(panel);

      await nextFrame();

      expect(panel.id).to.equal('custom-id');
    });

    it('should reset hidden state when removing a panel', async () => {
      const div = document.createElement('div');
      tabsheet.appendChild(div);
      await nextFrame();
      expect(div.hidden).to.be.true;

      div.setAttribute('slot', 'prefix');
      await nextFrame();
      expect(div.hidden).to.be.false;
    });

    it('should not remove explicit hidden state', async () => {
      const div = document.createElement('div');
      // Prefix component explicitly marked as hidden
      div.hidden = true;
      tabsheet.appendChild(div);
      await nextFrame();

      div.setAttribute('slot', 'prefix');
      await nextFrame();

      expect(div.hidden).to.be.true;
    });
  });

  describe('loading', () => {
    let newTab, newPanel;

    beforeEach(async () => {
      newTab = fixtureSync(`<vaadin-tab id="new-tab">New Tab</vaadin-tab>`);
      tabs.appendChild(newTab);

      newPanel = fixtureSync(`<div tab="new-tab">New Panel</div>`);
      await nextFrame();
    });

    it('should not be in loading state initially', () => {
      expect(tabsheet.hasAttribute('loading')).to.be.false;
    });

    it('should be in loading state after opening a tab with no panel', async () => {
      newTab.click();
      await nextFrame();
      expect(tabsheet.hasAttribute('loading')).to.be.true;
      expect(tabsheet.getAttribute('loading')).to.equal('');
    });

    it('should exit loading state after the missing panel is added', async () => {
      newTab.click();
      tabsheet.appendChild(newPanel);
      await nextFrame();
      expect(tabsheet.hasAttribute('loading')).to.be.false;
    });

    it('should preserve content height when entering loading state', async () => {
      const content = tabsheet.shadowRoot.querySelector('[part="content"]');
      const contentHeight = content.offsetHeight;
      newTab.click();
      await nextFrame();
      expect(content.offsetHeight).to.be.at.least(contentHeight);
    });

    it('should release content height when leaving loading state', async () => {
      const content = tabsheet.shadowRoot.querySelector('[part="content"]');
      newTab.click();
      await nextFrame();
      expect(content.style.minHeight).to.not.equal('');
      tabsheet.appendChild(newPanel);
      await nextFrame();
      expect(content.style.minHeight).to.equal('');
    });

    it('should allow changing height when leaving loading state', async () => {
      newTab.click();
      const height = tabsheet.offsetHeight;
      newPanel.textContent = '';
      tabsheet.appendChild(newPanel);
      await nextFrame();
      expect(tabsheet.offsetHeight).to.be.below(height);
    });

    it('should not have height on loading state when there are no panels', async () => {
      const height = tabsheet.offsetHeight;
      // Remove all the panels
      [...tabsheet.querySelectorAll('[tab]')].forEach((panel) => panel.remove());
      await nextFrame();
      expect(tabsheet.offsetHeight).to.be.below(height);
    });

    it('should not have height on loading state when there are too many non-hidden panels', async () => {
      const height = tabsheet.offsetHeight;

      // Remove all the panels
      [...tabsheet.querySelectorAll('[tab]')].forEach((panel) => panel.remove());

      await nextFrame();

      // Add two panels
      tabsheet.appendChild(fixtureSync(`<p tab="new-tab-1">New Panel 1</p>`));
      tabsheet.appendChild(fixtureSync(`<p tab="new-tab-2">New Panel 2</p>`));

      await nextFrame();
      expect(tabsheet.offsetHeight).to.be.below(height);
    });
  });

  describe('overflow attribute', () => {
    let scrollTarget;

    beforeEach(async () => {
      tabsheet.style.maxHeight = `${tabsheet.offsetHeight - 10}px`;
      scrollTarget = tabsheet.shadowRoot.querySelector('[part~="content"]');

      await nextResize(tabsheet);
      await nextFrame();
    });

    it('should set overflow attribute to "bottom" when scroll is at the beginning', () => {
      expect(tabsheet.getAttribute('overflow')).to.equal('bottom');
    });

    it('should set overflow attribute to "top bottom" when scroll is at the middle', async () => {
      scrollTarget.scrollTop = 1;
      await nextFrame();
      expect(tabsheet.getAttribute('overflow')).to.equal('top bottom');
    });

    it('should set overflow attribute to "top" when scroll is at the end', async () => {
      scrollTarget.scrollTop = scrollTarget.scrollHeight - scrollTarget.clientHeight;
      await nextFrame();
      expect(tabsheet.getAttribute('overflow')).to.equal('top');
    });
  });

  describe('theme propagation', () => {
    it('should set the theme attribute to the slotted tabs', async () => {
      tabsheet.setAttribute('theme', 'foo');
      await nextFrame();
      expect(tabs.getAttribute('theme')).to.equal('foo');
    });

    it('should remove the theme attribute to the slotted tabs', async () => {
      tabsheet.setAttribute('theme', 'foo');
      await nextFrame();
      tabsheet.removeAttribute('theme');
      await nextFrame();
      expect(tabs.hasAttribute('theme')).to.be.false;
    });

    it('should set the theme attribute to newly added tabs', async () => {
      tabsheet.setAttribute('theme', 'foo');
      await nextFrame();
      tabs.remove();

      const newTabs = fixtureSync(`<vaadin-tabs slot="tabs"></vaadin-tabs>`);
      tabsheet.appendChild(newTabs);
      await nextFrame();
      expect(newTabs.getAttribute('theme')).to.equal('foo');
    });
  });
});

describe('tabsheet - lazy tabs', () => {
  let tabsheet, tabs;

  function getPanels() {
    return [...tabsheet.querySelectorAll(`[tab]`)];
  }

  beforeEach(async () => {
    tabsheet = fixtureSync(`
      <vaadin-tabsheet theme="foo">
        <div tab="tab-1">Panel 1</div>
        <div tab="tab-2">Panel 2</div>
        <div tab="tab-3">Panel 3</div>
      </vaadin-tabsheet>
    `);

    await nextFrame();

    // This setup lazily appends a pre-initialized tabs inside the tabsheet
    tabs = fixtureSync(`
      <vaadin-tabs slot="tabs">
        <vaadin-tab id="tab-1">Tab 1</vaadin-tab>
        <vaadin-tab id="tab-2">Tab 2</vaadin-tab>
        <vaadin-tab id="tab-3">Tab 3</vaadin-tab>
      </vaadin-tabs>
    `);
    tabsheet.appendChild(tabs);

    await nextFrame();
  });

  it('should set items to the array of child tabs', () => {
    expect(tabsheet.items).to.be.an('array');
    expect(tabsheet.items.length).to.be.equal(3);
  });

  it('should set the theme attribute to the slotted tabs', () => {
    expect(tabs.getAttribute('theme')).to.equal('foo');
  });

  it('should only show the first panel', () => {
    expect(getPanels()[0].hidden).to.be.false;
    expect(getPanels()[1].hidden).to.be.true;
    expect(getPanels()[2].hidden).to.be.true;
  });
});

describe('tabsheet - lazy tabs with selection', () => {
  let tabsheet, tabs;

  beforeEach(async () => {
    tabsheet = fixtureSync(`
      <vaadin-tabsheet>
        <div tab="tab-1">Panel 1</div>
        <div tab="tab-2">Panel 2</div>
        <div tab="tab-3">Panel 3</div>
      </vaadin-tabsheet>
    `);
    tabs = fixtureSync(`
      <vaadin-tabs slot="tabs">
        <vaadin-tab id="tab-1">Tab 1</vaadin-tab>
        <vaadin-tab id="tab-2">Tab 2</vaadin-tab>
        <vaadin-tab id="tab-3">Tab 3</vaadin-tab>
      </vaadin-tabs>
    `);
    await nextFrame();
  });

  it('should keep the selection of tabs added after the tabsheet is rendered', async () => {
    tabs.selected = 1;
    tabsheet.appendChild(tabs);
    await nextFrame();
    expect(tabsheet.selected).to.equal(1);
    expect(tabsheet.querySelector('[tab="tab-2"]').hidden).to.be.false;
  });

  it('should keep the selection set on the tabsheet when adding tabs without selection', async () => {
    tabsheet.selected = 1;
    tabsheet.appendChild(tabs);
    await nextFrame();
    expect(tabsheet.selected).to.equal(1);
    expect(tabs.selected).to.equal(1);
  });

  it('should keep the selection set on the tabsheet when adding tabs with another selection', async () => {
    tabsheet.selected = 2;
    tabs.selected = 1;
    tabsheet.appendChild(tabs);
    await nextFrame();
    expect(tabsheet.selected).to.equal(2);
    expect(tabs.selected).to.equal(2);
  });
});

describe('tabsheet - initial selection', () => {
  let tabsheet, tabs;

  describe('selected set on the tabsheet', () => {
    beforeEach(async () => {
      tabsheet = fixtureSync(`
        <vaadin-tabsheet selected="1">
          <vaadin-tabs slot="tabs">
            <vaadin-tab id="tab-1">Tab 1</vaadin-tab>
            <vaadin-tab id="tab-2">Tab 2</vaadin-tab>
          </vaadin-tabs>

          <div tab="tab-1">Panel 1</div>
          <div tab="tab-2">Panel 2</div>
        </vaadin-tabsheet>
      `);
      tabs = tabsheet.querySelector('vaadin-tabs');
      await nextFrame();
    });

    it('should select the tab', () => {
      expect(tabsheet.selected).to.equal(1);
      expect(tabs.selected).to.equal(1);
    });
  });

  describe('selected set on both the tabsheet and the tabs', () => {
    beforeEach(async () => {
      tabsheet = fixtureSync(`
        <vaadin-tabsheet selected="2">
          <vaadin-tabs slot="tabs" selected="1">
            <vaadin-tab id="tab-1">Tab 1</vaadin-tab>
            <vaadin-tab id="tab-2">Tab 2</vaadin-tab>
            <vaadin-tab id="tab-3">Tab 3</vaadin-tab>
          </vaadin-tabs>

          <div tab="tab-1">Panel 1</div>
          <div tab="tab-2">Panel 2</div>
          <div tab="tab-3">Panel 3</div>
        </vaadin-tabsheet>
      `);
      tabs = tabsheet.querySelector('vaadin-tabs');
      await nextFrame();
    });

    it('should select the tab set on the tabsheet', () => {
      expect(tabsheet.selected).to.equal(2);
      expect(tabs.selected).to.equal(2);
    });
  });

  describe('tabs rendered before the tabsheet', () => {
    let wrapper;

    beforeEach(async () => {
      wrapper = fixtureSync(`
        <div>
          <vaadin-tabs slot="tabs">
            <vaadin-tab id="tab-1">Tab 1</vaadin-tab>
            <vaadin-tab id="tab-2">Tab 2</vaadin-tab>
          </vaadin-tabs>

          <div tab="tab-1">Panel 1</div>
          <div tab="tab-2">Panel 2</div>
        </div>
      `);
      tabs = wrapper.querySelector('vaadin-tabs');
      await nextFrame();
      // On a static page, the tabs are defined and rendered before the tabsheet
      tabsheet = document.createElement('vaadin-tabsheet');
    });

    it('should keep the selection set on the tabsheet', async () => {
      tabsheet.selected = 1;
      tabsheet.append(...wrapper.children);
      wrapper.appendChild(tabsheet);
      await nextFrame();
      expect(tabsheet.selected).to.equal(1);
      expect(tabs.selected).to.equal(1);
    });

    it('should keep the selection set on the tabs', async () => {
      tabs.selected = 1;
      await nextFrame();
      tabsheet.append(...wrapper.children);
      wrapper.appendChild(tabsheet);
      await nextFrame();
      expect(tabsheet.selected).to.equal(1);
      expect(tabsheet.querySelector('[tab="tab-2"]').hidden).to.be.false;
    });
  });
});

describe('tabsheet - full height content', () => {
  let tabsheet;

  beforeEach(async () => {
    tabsheet = fixtureSync(`
      <vaadin-tabsheet style="height: 300px;">
        <vaadin-tabs slot="tabs">
          <vaadin-tab id="tab-1">Tab 1</vaadin-tab>
        </vaadin-tabs>

        <div tab="tab-1" style="height: 100%;">Panel 1</div>
      </vaadin-tabsheet>
    `);

    await nextFrame();
  });

  it('should not overflow when panel has height 100%', () => {
    const panel = tabsheet.querySelector('[tab="tab-1"]');
    const tabsheetRect = tabsheet.getBoundingClientRect();
    const panelRect = panel.getBoundingClientRect();

    // Panel bottom should not exceed tabsheet bottom
    expect(panelRect.bottom).to.be.at.most(tabsheetRect.bottom);
  });
});

describe('tabsheet - without nodes in default slot', () => {
  let tabsheet, tab;

  beforeEach(async () => {
    // Do not format, as TabSheet should only contain nodes in the tabs slot, but no nodes (like text nodes) in default slot
    tabsheet = fixtureSync(`
      <vaadin-tabsheet style="height: 300px;"><vaadin-tabs slot="tabs"><vaadin-tab id="tab-1">Tab 1</vaadin-tab></vaadin-tabs></vaadin-tabsheet>
    `);
    tab = tabsheet.querySelector('vaadin-tab');

    // Wait for tabsheet to initialize and set up MutationObserver
    await aTimeout(0);
  });

  it('should not throw when tab id is set and there are no panels', async () => {
    await expect(async () => {
      // SlotObserver for default slot has not fired, as there are no nodes in the default slot
      // When MutationObserver runs due to changing the tab ID, it should not fail if no panels have been detected
      tab.id = 'tab-1';
      await aTimeout(0);
    }).not.to.throw();
  });
});

describe('tabsheet - tabs without ID', () => {
  let tabsheet, tabs;

  function getPanels() {
    return [...tabsheet.querySelectorAll(`[tab]`)];
  }

  beforeEach(async () => {
    tabsheet = fixtureSync(`
      <vaadin-tabsheet>
        <vaadin-tabs slot="tabs">
          <vaadin-tab>Tab 1</vaadin-tab>
          <vaadin-tab>Tab 2</vaadin-tab>
        </vaadin-tabs>

        <div tab="tab-1">Panel 1</div>
        <div tab="tab-2">Panel 2</div>
      </vaadin-tabsheet>
    `);

    await nextFrame();
    tabs = tabsheet.querySelector('vaadin-tabs');
  });

  it('should be in loading state until ID is set on the tab', () => {
    expect(tabsheet.hasAttribute('loading')).to.be.true;
  });

  it('should not be in loading state after setting ID on the tab', async () => {
    tabs.items[0].id = 'tab-1';
    await nextFrame();
    expect(tabsheet.hasAttribute('loading')).to.be.false;
  });

  it('should restore loading state after removing ID from the tab', async () => {
    tabs.items[0].id = 'tab-1';
    await nextFrame();

    tabs.items[0].id = null;
    await nextFrame();
    expect(tabsheet.hasAttribute('loading')).to.be.true;
  });

  it('should have all panels hidden until ID is set on the tab', () => {
    expect(getPanels()[0].hidden).to.be.true;
    expect(getPanels()[1].hidden).to.be.true;
  });

  it('should have matching panel visible after setting ID on the selected tab', async () => {
    tabs.items[0].id = 'tab-1';
    await nextFrame();
    expect(getPanels()[0].hidden).to.be.false;
    expect(getPanels()[1].hidden).to.be.true;
  });

  it('should not have matching panel visible after setting ID on the not selected tab', async () => {
    tabs.items[1].id = 'tab-2';
    await nextFrame();
    expect(getPanels()[0].hidden).to.be.true;
    expect(getPanels()[1].hidden).to.be.true;
  });

  it('should not have matching panel visible after setting ID on the detached tab', async () => {
    // Move selected tab out of the `vaadin-tabs`
    const tab = tabs.items[0];
    tabsheet.parentNode.appendChild(tab);
    await nextFrame();
    tab.id = 'tab-1';
    await nextFrame();
    expect(getPanels()[0].hidden).to.be.true;
    expect(getPanels()[1].hidden).to.be.true;
  });

  it('should link tab with panel after setting ID regardless of tab selected state', async () => {
    tabs.items[0].id = 'tab-1';
    await nextFrame();
    expect(tabs.items[0].getAttribute('aria-controls')).to.equal(getPanels()[0].id);
    expect(getPanels()[0].getAttribute('aria-labelledby')).to.equal('tab-1');

    tabs.items[1].id = 'tab-2';
    await nextFrame();
    expect(tabs.items[1].getAttribute('aria-controls')).to.equal(getPanels()[1].id);
    expect(getPanels()[1].getAttribute('aria-labelledby')).to.equal('tab-2');
  });
});
