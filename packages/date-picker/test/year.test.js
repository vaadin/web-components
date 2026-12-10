import { expect } from '@vaadin/chai-plugins';
import { fixtureSync, nextUpdate } from '@vaadin/testing-helpers';
import sinon from 'sinon';
import '../src/vaadin-date-picker-year.js';

describe('vaadin-date-picker-year', () => {
  let year, clock;

  beforeEach(async () => {
    clock = sinon.useFakeTimers({
      now: new Date(2016, 1, 5),
      toFake: ['Date'],
    });

    year = fixtureSync('<vaadin-date-picker-year></vaadin-date-picker-year>');
    await nextUpdate(year);
  });

  afterEach(() => {
    clock.restore();
  });

  describe('year number', () => {
    it('should render the year', async () => {
      year.year = 2016;
      await nextUpdate(year);
      expect(year.shadowRoot.querySelector('[part="year-number"]').textContent).to.equal('2016');
    });

    it('should update the rendered year on year change', async () => {
      year.year = 2016;
      await nextUpdate(year);

      year.year = 2017;
      await nextUpdate(year);
      expect(year.shadowRoot.querySelector('[part="year-number"]').textContent).to.equal('2017');
    });
  });

  describe('current', () => {
    it('should not set current attribute by default', () => {
      expect(year.hasAttribute('current')).to.be.false;
    });

    it('should toggle current attribute on year change', async () => {
      year.year = 2016;
      await nextUpdate(year);
      expect(year.hasAttribute('current')).to.be.true;

      year.year = 2017;
      await nextUpdate(year);
      expect(year.hasAttribute('current')).to.be.false;
    });
  });

  describe('selected', () => {
    it('should not set selected attribute by default', () => {
      expect(year.hasAttribute('selected')).to.be.false;
    });

    it('should not set selected attribute on year change when selectedDate is not set', async () => {
      year.year = 2016;
      await nextUpdate(year);
      expect(year.hasAttribute('selected')).to.be.false;

      year.year = 2017;
      await nextUpdate(year);
      expect(year.hasAttribute('selected')).to.be.false;

      year.year = 2018;
      await nextUpdate(year);
      expect(year.hasAttribute('selected')).to.be.false;
    });

    it('should not set selected attribute when selectedDate is null', async () => {
      year.selectedDate = null;
      year.year = 2016;
      await nextUpdate(year);
      expect(year.hasAttribute('selected')).to.be.false;

      year.year = 2017;
      await nextUpdate(year);
      expect(year.hasAttribute('selected')).to.be.false;
    });

    it('should toggle selected attribute on selectedDate change', async () => {
      year.year = 2016;
      await nextUpdate(year);

      year.selectedDate = new Date(2016, 5, 15);
      await nextUpdate(year);
      expect(year.hasAttribute('selected')).to.be.true;

      year.selectedDate = new Date(2017, 5, 15);
      await nextUpdate(year);
      expect(year.hasAttribute('selected')).to.be.false;
    });

    it('should toggle selected attribute on year change', async () => {
      year.selectedDate = new Date(2016, 5, 15);
      year.year = 2015;
      await nextUpdate(year);
      expect(year.hasAttribute('selected')).to.be.false;

      year.year = 2016;
      await nextUpdate(year);
      expect(year.hasAttribute('selected')).to.be.true;

      year.year = 2017;
      await nextUpdate(year);
      expect(year.hasAttribute('selected')).to.be.false;
    });

    it('should remove selected attribute when selectedDate is cleared', async () => {
      year.year = 2016;
      year.selectedDate = new Date(2016, 5, 15);
      await nextUpdate(year);

      year.selectedDate = null;
      await nextUpdate(year);
      expect(year.hasAttribute('selected')).to.be.false;

      year.selectedDate = new Date(2016, 5, 15);
      await nextUpdate(year);

      year.selectedDate = undefined;
      await nextUpdate(year);
      expect(year.hasAttribute('selected')).to.be.false;
    });
  });
});
