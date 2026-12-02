import { expect } from '@vaadin/chai-plugins';
import { aTimeout, enter, esc, fixtureSync, nextRender, nextUpdate, oneEvent } from '@vaadin/testing-helpers';
import sinon from 'sinon';
import '../src/vaadin-login-overlay.js';
import { getDeepActiveElement } from '@vaadin/a11y-base/src/focus-utils.js';
import { fillUsernameAndPassword } from './helpers.js';

describe('login overlay', () => {
  let login, overlay, submitStub;

  before(() => {
    submitStub = sinon.stub(HTMLFormElement.prototype, 'submit');
  });

  after(() => {
    submitStub.restore();
  });

  beforeEach(async () => {
    login = fixtureSync('<vaadin-login-overlay theme="some-theme"></vaadin-login-overlay>');
    login.opened = true;
    await nextRender();
    overlay = login.$.overlay;
  });

  afterEach(() => {
    submitStub.resetHistory();
  });

  it('should reflect opened property to attribute', () => {
    expect(overlay.hasAttribute('opened')).to.be.true;

    overlay.opened = false;
    expect(overlay.hasAttribute('opened')).to.be.false;
  });

  it('should set opened on the host overlay wrapper', () => {
    expect(overlay.opened).to.be.true;
  });

  it('should propagate theme attribute to the overlay wrapper', () => {
    expect(overlay.getAttribute('theme')).to.be.equal('some-theme');
  });

  it('should not close on ESC key', () => {
    esc(document.body);

    expect(login.opened).to.be.true;
    expect(overlay.opened).to.be.true;
  });

  it('should not close on backdrop click', () => {
    overlay.$.backdrop.click();

    expect(login.opened).to.be.true;
    expect(overlay.opened).to.be.true;
  });

  it('should be able to listen to `login` event', () => {
    const loginSpy = sinon.spy();

    login.addEventListener('login', loginSpy);

    const { vaadinLoginUsername } = fillUsernameAndPassword(login);

    enter(vaadinLoginUsername);
    expect(loginSpy.called).to.be.true;

    const { type } = loginSpy.args[0][0];
    expect(type).to.be.equal('login');
  });

  it('should be able to prevent default to `login` event', async () => {
    login.action = 'login';
    await nextUpdate(login);
    login.addEventListener('login', (e) => e.preventDefault());

    const { vaadinLoginUsername } = fillUsernameAndPassword(login);

    enter(vaadinLoginUsername);
    expect(submitStub.called).to.be.false;
  });

  it('should focus the username field', () => {
    const usernameElement = login._userNameField;
    expect(document.activeElement).to.equal(usernameElement.inputElement);
  });

  it('should dispatch closed event when the overlay is closed', async () => {
    const closedSpy = sinon.spy();
    login.addEventListener('closed', closedSpy);
    login.opened = false;
    await nextRender();
    expect(closedSpy.calledOnce).to.be.true;
  });
});

describe('display', () => {
  let login;

  beforeEach(async () => {
    login = fixtureSync('<vaadin-login-overlay></vaadin-login-overlay>');
    await nextRender();
  });

  it('should use display: none when not opened', () => {
    expect(getComputedStyle(login).display).to.equal('none');
  });

  ['opened', 'opening', 'closing'].forEach((state) => {
    it(`should use display: block when ${state} attribute is set`, () => {
      login.setAttribute(state, '');
      expect(getComputedStyle(login).display).to.equal('block');
    });
  });
});

describe('no autofocus', () => {
  let login, overlay;

  beforeEach(async () => {
    login = fixtureSync('<vaadin-login-overlay no-autofocus></vaadin-login-overlay>');
    await nextRender();
    overlay = login.$.overlay;
  });

  it('should not focus the username field', async () => {
    login.opened = true;
    await oneEvent(overlay, 'vaadin-overlay-open');
    // Overlay traps focus and focuses the host by default
    expect(getDeepActiveElement()).to.equal(login);
  });
});

describe('scroll behavior', () => {
  let login, overlay;

  beforeEach(async () => {
    login = fixtureSync('<vaadin-login-overlay></vaadin-login-overlay>');
    await nextRender();
    overlay = login.$.overlay;
  });

  it('should not scroll the page when opening the overlay', async () => {
    // Create a tall element to make the page scrollable
    const spacer = fixtureSync(`
      <div style="height: 200vh"></div>
    `);
    document.body.insertBefore(spacer, document.body.firstChild);

    // Scroll to the top
    window.scrollTo(0, 0);

    // Open the overlay (which will focus the username field)
    login.opened = true;
    await oneEvent(overlay, 'vaadin-overlay-open');

    // The page should not have scrolled
    expect(window.scrollY).to.equal(0);
  });
});

describe('title and description', () => {
  let login, overlay, titleElement, descriptionElement;

  beforeEach(async () => {
    login = fixtureSync(`
      <vaadin-login-overlay title="New title" description="New description"></vaadin-login-overlay>
    `);
    await nextRender();
    overlay = login.$.overlay;
    titleElement = login.querySelector('[slot="title"]');
    descriptionElement = overlay.shadowRoot.querySelector('[part="description"]');
  });

  it('should display title and description set via attributes or properties', () => {
    expect(login.title).to.be.equal('New title');
    expect(login.description).to.be.equal('New description');

    expect(titleElement.textContent).to.be.equal(login.title);
    expect(descriptionElement.textContent).to.be.equal(login.description);
  });

  it('should update title and description when property updated', async () => {
    login.title = 'The newest title';
    login.description = 'The newest description';
    await nextUpdate(login);

    expect(titleElement.textContent).to.be.equal(login.title);
    expect(descriptionElement.textContent).to.be.equal(login.description);
  });

  it('should update title and description when i18n.header updated', async () => {
    const i18n = { header: { title: 'The newest title', description: 'The newest description' } };
    login.i18n = i18n;
    await nextUpdate(login);

    expect(titleElement.textContent).to.be.equal('The newest title');
    expect(descriptionElement.textContent).to.be.equal('The newest description');
  });

  it('should restore default title and description when i18n is reset', async () => {
    const defaultTitle = login.title;
    const defaultDescription = login.description;

    // Set custom i18n header
    login.i18n = { header: { title: 'Custom title', description: 'Custom description' } };
    await nextUpdate(login);

    expect(titleElement.textContent).to.be.equal('Custom title');
    expect(descriptionElement.textContent).to.be.equal('Custom description');

    // Reset i18n to empty object
    login.i18n = {};
    await nextUpdate(login);

    expect(titleElement.textContent).to.be.equal(defaultTitle);
    expect(descriptionElement.textContent).to.be.equal(defaultDescription);
  });

  it('should not make the card wider than the form when the title and description are long', async () => {
    login.title = 'A long application title that does not fit on one line';
    login.description = 'A long description that does not fit on one line in the width of the login form';
    login.opened = true;
    await nextRender();

    const card = overlay.shadowRoot.querySelector('[part="card"]');
    const form = login.$.form;
    expect(card.getBoundingClientRect().width).to.equal(form.getBoundingClientRect().width);
    [titleElement, descriptionElement].forEach((element) => {
      expect(element.scrollWidth).to.be.at.most(element.clientWidth);
    });
  });
});

describe('heading level', () => {
  let login, formTitle;

  beforeEach(async () => {
    login = fixtureSync(`<vaadin-login-overlay></vaadin-login-overlay>`);
    await nextRender();
    formTitle = login.shadowRoot.querySelector('[part="form-title"]');
  });

  it('should update form title heading level based on the overlay', async () => {
    expect(login.headingLevel).to.equal(1);
    expect(formTitle.getAttribute('aria-level')).to.equal('2');

    login.headingLevel = 2;
    await nextUpdate(login);
    expect(formTitle.getAttribute('aria-level')).to.equal('3');
  });
});

describe('title slot', () => {
  let login, title;

  const ID_REGEX = /^title-vaadin-login-overlay-\d+$/u;

  describe('default', () => {
    beforeEach(async () => {
      login = fixtureSync('<vaadin-login-overlay></vaadin-login-overlay>');
      await nextRender();
      title = login.querySelector('[slot=title]');
    });

    it('should render generated title and link it using aria-labelledby', () => {
      expect(title.id).to.match(ID_REGEX);
      expect(login.getAttribute('aria-labelledby')).to.equal(title.id);
    });

    it('should set role="heading" on the generated title element', () => {
      expect(title.getAttribute('role')).to.equal('heading');
    });

    it('should update aria-level on the generated title when headingLevel changes', async () => {
      expect(title.getAttribute('aria-level')).to.equal('1');

      login.headingLevel = '2';
      await nextUpdate(login);

      expect(title.getAttribute('aria-level')).to.equal('2');
    });
  });

  describe('custom', () => {
    beforeEach(async () => {
      login = fixtureSync(`
        <vaadin-login-overlay>
          <h1 id="custom-title" slot="title">Custom title</h1>
        </vaadin-login-overlay>
      `);
      await nextRender();
      title = login.querySelector('[slot=title]');
    });

    it('should not override custom id set on the slotted title', () => {
      expect(title.id).to.equal('custom-title');
      expect(login.getAttribute('aria-labelledby')).to.equal('custom-title');
    });

    it('should not set role="heading" on the custom title element', () => {
      expect(title.hasAttribute('role')).to.be.false;
    });

    it('should not set aria-level on the custom title element', () => {
      expect(title.hasAttribute('aria-level')).to.be.false;
    });

    it('should restore generated title element when custom title is removed', async () => {
      title.remove();
      await nextRender();

      title = login.querySelector('[slot=title]');
      expect(title.id).to.match(ID_REGEX);
      expect(login.getAttribute('aria-labelledby')).to.equal(title.id);
    });
  });
});

describe('reset on close', () => {
  let login, vaadinLoginUsername, vaadinLoginPassword;

  beforeEach(async () => {
    login = fixtureSync('<vaadin-login-overlay opened></vaadin-login-overlay>');
    await nextRender();
    ({ vaadinLoginUsername, vaadinLoginPassword } = fillUsernameAndPassword(login));
  });

  it('should clear the username and password fields when closing the overlay', async () => {
    login.opened = false;
    await nextUpdate(login);

    expect(vaadinLoginUsername.value).to.equal('');
    expect(vaadinLoginPassword.value).to.equal('');
  });

  it('should enable the submit button when closing the overlay after submit', async () => {
    const submit = login.querySelector('vaadin-button[slot="submit"]');
    submit.click();
    await nextRender();
    expect(submit.disabled).to.be.true;

    login.opened = false;
    await nextRender();
    expect(submit.disabled).to.be.false;
  });

  it('should not clear the username and password fields when opening the overlay', async () => {
    login.opened = false;
    await nextUpdate(login);

    fillUsernameAndPassword(login);
    login.opened = true;
    await nextUpdate(login);

    expect(vaadinLoginUsername.value).to.equal('username');
    expect(vaadinLoginPassword.value).to.equal('password');
  });
});

describe('initially closed', () => {
  it('should not enable the submit button when disabled is set before attaching', async () => {
    const login = fixtureSync('<vaadin-login-overlay disabled></vaadin-login-overlay>');
    await nextRender();

    expect(login.disabled).to.be.true;
    expect(login.querySelector('vaadin-button[slot="submit"]').disabled).to.be.true;
  });
});

describe('detach and re-attach', () => {
  let login;

  beforeEach(async () => {
    login = fixtureSync('<vaadin-login-overlay opened></vaadin-login-overlay>');
    await nextRender();
  });

  it('should close the overlay when removed from DOM', async () => {
    login.remove();
    await aTimeout(0);

    expect(login.opened).to.be.false;
  });

  it('should restore opened state when added to the DOM', async () => {
    const parent = login.parentNode;
    login.remove();
    await nextRender();
    expect(login.opened).to.be.false;

    parent.appendChild(login);
    await nextRender();
    expect(login.opened).to.be.true;
  });

  it('should not close the overlay when moved within the DOM', async () => {
    const newParent = document.createElement('div');
    document.body.appendChild(newParent);
    newParent.appendChild(login);
    await aTimeout(0);

    expect(login.opened).to.be.true;
  });
});

describe('exportparts', () => {
  let login, overlay, form;

  beforeEach(async () => {
    login = fixtureSync('<vaadin-login-overlay></vaadin-login-overlay>');
    await nextRender();
    overlay = login.$.overlay;
    form = login.$.form;
  });

  it('should export all overlay wrapper parts for styling', () => {
    const parts = [...overlay.shadowRoot.querySelectorAll('[part]')].map((el) => el.getAttribute('part'));
    const exportParts = overlay.getAttribute('exportparts').split(', ');

    parts.forEach((part) => {
      expect(exportParts).to.include(part);
    });
  });

  it('should export all form wrapper parts for styling', () => {
    const parts = [...form.shadowRoot.querySelectorAll('[part]')].map((el) => el.getAttribute('part'));
    const exportParts = form.getAttribute('exportparts').split(', ');

    parts.forEach((part) => {
      expect(exportParts).to.include(part);
    });
  });
});
