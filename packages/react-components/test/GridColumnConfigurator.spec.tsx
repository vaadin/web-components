import sinon from 'sinon';
import { useState } from 'react';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import type { Checkbox } from '@vaadin/checkbox/vaadin-checkbox.js';
import { Grid } from '../src/Grid.js';
import { GridColumn, type GridColumnElement } from '../src/GridColumn.js';
import {
  GridColumnConfigurator,
  type GridColumnConfiguratorElement,
  type GridColumnConfiguratorListOrderChangedEvent,
} from '../src/GridColumnConfigurator.js';
import { GridColumnGroup } from '../src/GridColumnGroup.js';

type Item = Readonly<{ firstName: string; lastName: string; email: string }>;

const items: Item[] = [{ firstName: 'John', lastName: 'Lennon', email: 'john@example.com' }];

describe('GridColumnConfigurator', () => {
  beforeAll(() => {
    // The experimental element is defined once the feature flag is set.
    (
      window as unknown as { Vaadin: { featureFlags: Record<string, boolean> } }
    ).Vaadin.featureFlags.gridColumnConfiguratorComponent = true;
  });

  function getConfigurator(): GridColumnConfiguratorElement {
    return document.querySelector('vaadin-grid-column-configurator')!;
  }

  function getCheckboxes(): Checkbox[] {
    return [...getConfigurator().querySelectorAll<Checkbox>(':scope > li vaadin-checkbox')];
  }

  function getLabels(): string[] {
    return getCheckboxes().map((checkbox) => checkbox.label!);
  }

  function getColumn(path: string): GridColumnElement {
    // The wrapper sets `path` as a property, so the column has no `path` attribute to query.
    return [...document.querySelectorAll<GridColumnElement>('vaadin-grid-column')].find(
      (column) => column.path === path,
    )!;
  }

  function Columns() {
    return (
      <>
        <GridColumnGroup header="Name">
          <GridColumn<Item> path="firstName" label="Given name" />
          <GridColumn<Item> path="lastName" header="Family name" />
        </GridColumnGroup>
        <GridColumn<Item> path="email" header={<b>Email</b>} label="E-mail address" hidingDisabled />
      </>
    );
  }

  it('should list the columns of the grid set with for', async () => {
    await render(
      <>
        <Grid<Item> id="grid" items={items}>
          <Columns />
        </Grid>
        <GridColumnConfigurator for="grid" />
      </>,
    );

    await vi.waitFor(() => {
      expect(getLabels()).to.deep.equal(['Name', 'Given name', 'Family name', 'E-mail address']);
    });
  });

  it('should list the columns of the grid set with target', async () => {
    function App() {
      const [grid, setGrid] = useState<HTMLElement | null>(null);
      return (
        <>
          <Grid<Item> ref={setGrid} items={items}>
            <Columns />
          </Grid>
          <GridColumnConfigurator target={grid ?? undefined} />
        </>
      );
    }

    await render(<App />);

    await vi.waitFor(() => {
      expect(getLabels()).to.deep.equal(['Name', 'Given name', 'Family name', 'E-mail address']);
    });
  });

  it('should hide the column when the user unchecks its checkbox', async () => {
    await render(
      <>
        <Grid<Item> id="grid" items={items}>
          <Columns />
        </Grid>
        <GridColumnConfigurator for="grid" />
      </>,
    );

    await vi.waitFor(() => {
      expect(getLabels()).to.include('Family name');
    });
    const checkbox = getCheckboxes().find(({ label }) => label === 'Family name')!;
    checkbox.querySelector('input')!.click();

    await vi.waitFor(() => {
      expect(getColumn('lastName').hidden).to.be.true;
    });
  });

  it('should disable the checkbox of a column with hidingDisabled', async () => {
    await render(
      <>
        <Grid<Item> id="grid" items={items}>
          <Columns />
        </Grid>
        <GridColumnConfigurator for="grid" />
      </>,
    );

    await vi.waitFor(() => {
      expect(getLabels()).to.include('E-mail address');
    });
    const checkbox = getCheckboxes().find(({ label }) => label === 'E-mail address')!;
    expect(checkbox.disabled).to.be.true;
  });

  it('should call onListOrderChanged when the user clicks the sort button', async () => {
    const spy = sinon.spy();
    await render(
      <>
        <Grid<Item> id="grid" items={items}>
          <Columns />
        </Grid>
        <GridColumnConfigurator for="grid" sortButtonVisible onListOrderChanged={spy} />
      </>,
    );

    const button = await vi.waitFor(() => {
      const sortButton = getConfigurator().querySelector<HTMLElement>('[slot="sort-button"]');
      expect(sortButton).to.exist;
      return sortButton!;
    });
    button.click();

    await vi.waitFor(() => {
      expect(spy.calledOnce).to.be.true;
    });
    const event: GridColumnConfiguratorListOrderChangedEvent = spy.firstCall.args[0];
    expect(event.detail.value).to.equal('alphabetic');
  });
});
