import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { findByQuerySelector } from '../../../react/test/utils/findByQuerySelector.js';
import { until } from '../../../react/test/utils/until.js';
import type { CheckboxElement } from '../src/Checkbox.js';
import { Grid } from '../src/Grid.js';
import { GridColumn } from '../src/GridColumn.js';
import { GridColumnConfigurator, type GridColumnConfiguratorElement } from '../src/GridColumnConfigurator.js';
import { GridColumnGroup } from '../src/GridColumnGroup.js';

describe('GridColumnConfigurator', () => {
  type Item = Readonly<{ name: string; surname: string; role: string }>;

  const items = [{ name: 'John', surname: 'Lennon', role: 'singer' }];

  function getCheckboxes(configurator: GridColumnConfiguratorElement) {
    return Array.from(configurator.querySelectorAll<CheckboxElement>(':scope > li vaadin-checkbox'));
  }

  function getLabels(configurator: GridColumnConfiguratorElement) {
    return getCheckboxes(configurator).map((checkbox) => checkbox.label);
  }

  async function getConfigurator(expectedLabelCount: number) {
    const configurator = await findByQuerySelector('vaadin-grid-column-configurator');
    await until(() => getLabels(configurator).length === expectedLabelCount);
    return configurator;
  }

  it('should list the columns of the grid referenced with for', async () => {
    await render(
      <>
        <GridColumnConfigurator for="grid" />
        <Grid<Item> id="grid" items={items}>
          <GridColumn<Item> path="name" />
          <GridColumn<Item> path="surname" />
        </Grid>
      </>,
    );

    const configurator = await getConfigurator(2);
    expect(getLabels(configurator)).to.eql(['Name', 'Surname']);
  });

  it('should list columns by their header text', async () => {
    await render(
      <>
        <GridColumnConfigurator for="grid" />
        <Grid<Item> id="grid" items={items}>
          <GridColumnGroup header="Person">
            <GridColumn<Item> path="name" header="First name" />
            <GridColumn<Item> path="surname" header="Last name" hidden />
          </GridColumnGroup>
        </Grid>
      </>,
    );

    const configurator = await getConfigurator(3);
    expect(getLabels(configurator)).to.eql(['Person', 'First name', 'Last name']);
  });

  it('should list columns by their label', async () => {
    await render(
      <>
        <GridColumnConfigurator for="grid" />
        <Grid<Item> id="grid" items={items}>
          <GridColumn<Item> path="name" header={<b>N</b>} label="First name" />
          <GridColumn<Item> path="surname" header="S" label="Last name" />
        </Grid>
      </>,
    );

    const configurator = await getConfigurator(2);
    expect(getLabels(configurator)).to.eql(['First name', 'Last name']);
  });

  it('should fire onColumnVisibilityChange when the user hides a column', async () => {
    const onColumnVisibilityChange = vi.fn();

    await render(
      <>
        <GridColumnConfigurator for="grid" />
        <Grid<Item> id="grid" items={items} onColumnVisibilityChange={onColumnVisibilityChange}>
          <GridColumn<Item> path="name" />
          <GridColumn<Item> path="surname" />
        </Grid>
      </>,
    );

    const configurator = await getConfigurator(2);
    getCheckboxes(configurator)[1].querySelector('input')!.click();

    await until(() => onColumnVisibilityChange.mock.calls.length === 1);
    const { columns } = onColumnVisibilityChange.mock.calls[0][0].detail;
    expect(columns.map((column: { path: string }) => column.path)).to.eql(['surname']);
    expect(columns[0].hidden).to.be.true;
  });

  it('should fire onHiddenChanged on the column that the user hides', async () => {
    const onHiddenChanged = vi.fn();

    await render(
      <>
        <GridColumnConfigurator for="grid" />
        <Grid<Item> id="grid" items={items}>
          <GridColumn<Item> path="name" />
          <GridColumn<Item> path="surname" onHiddenChanged={onHiddenChanged} />
        </Grid>
      </>,
    );

    const configurator = await getConfigurator(2);
    getCheckboxes(configurator)[1].querySelector('input')!.click();

    await until(() => onHiddenChanged.mock.lastCall?.[0].detail.value === true);
  });

  it('should render the title and the all columns checkbox when they are set visible', async () => {
    await render(
      <>
        <GridColumnConfigurator for="grid" titleVisible allColumnsCheckboxVisible />
        <Grid<Item> id="grid" items={items}>
          <GridColumn<Item> path="name" />
        </Grid>
      </>,
    );

    const configurator = await getConfigurator(1);
    await until(() => !!configurator.querySelector('[slot="title"]'));
    expect(configurator.querySelector('[slot="title"]')!.textContent!.trim()).to.equal('Columns');
    expect(configurator.querySelector<CheckboxElement>('[slot="toggle-all"]')!.label).to.equal('All columns');
  });

  it('should fire onColumnFreeze when the user freezes a column from its options', async () => {
    const onColumnFreeze = vi.fn();

    await render(
      <>
        <GridColumnConfigurator for="grid" columnOptionsVisible />
        <Grid<Item> id="grid" items={items} onColumnFreeze={onColumnFreeze}>
          <GridColumn<Item> path="name" />
          <GridColumn<Item> path="surname" freezable />
        </Grid>
      </>,
    );

    const configurator = await getConfigurator(2);
    const getOption = () =>
      Array.from(configurator.querySelectorAll<HTMLElement>('vaadin-context-menu-item')).find(
        (item) => item.textContent === 'Freeze to left',
      );

    // Only the freezable column has options
    await until(() => !!configurator.querySelector('li vaadin-button'));
    configurator.querySelector<HTMLElement>('li vaadin-button')!.click();
    await until(() => !!getOption());
    getOption()!.click();

    await until(() => onColumnFreeze.mock.calls.length === 1);
    const { column } = onColumnFreeze.mock.calls[0][0].detail;
    expect(column.path).to.equal('surname');
    expect(column.frozen).to.be.true;
  });

  it('should not let the user hide a column with hidingDisabled', async () => {
    await render(
      <>
        <GridColumnConfigurator for="grid" />
        <Grid<Item> id="grid" items={items}>
          <GridColumn<Item> path="name" hidingDisabled />
          <GridColumn<Item> path="surname" />
        </Grid>
      </>,
    );

    const configurator = await getConfigurator(2);
    expect(getCheckboxes(configurator).map((checkbox) => checkbox.disabled)).to.eql([true, false]);
  });
});
