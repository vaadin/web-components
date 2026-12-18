import { useState } from 'react';
import { Grid, type GridColumnVisibilityChangeEvent } from '../../../packages/react-components/src/Grid.js';
import { GridColumn } from '../../../packages/react-components/src/GridColumn.js';
import {
  GridColumnConfigurator,
  type GridColumnConfiguratorListOrder,
} from '../../../packages/react-components/src/GridColumnConfigurator.js';
import { GridColumnGroup } from '../../../packages/react-components/src/GridColumnGroup.js';

// The experimental element is defined once the feature flag is set.
(
  window as unknown as { Vaadin: { featureFlags: Record<string, boolean> } }
).Vaadin.featureFlags.gridColumnConfiguratorComponent = true;

type Person = {
  firstName: string;
  lastName: string;
  email: string;
  street: string;
  city: string;
  country: string;
};

const items: Person[] = Array.from({ length: 50 }, (_, i) => ({
  firstName: `First ${i}`,
  lastName: `Last ${i}`,
  email: `person${i}@example.com`,
  street: `Street ${i}`,
  city: `City ${i}`,
  country: `Country ${i}`,
}));

export default function () {
  const [listOrder, setListOrder] = useState<GridColumnConfiguratorListOrder>('actual');
  // React sets `hidden` again on every render (e.g. when `listOrder` changes),
  // so it must follow the visibility the user chose in the configurator.
  const [hiddenColumns, setHiddenColumns] = useState<string[]>(['country']);

  function updateHiddenColumns(event: GridColumnVisibilityChangeEvent<Person>) {
    setHiddenColumns((previous) => {
      const hidden = new Set(previous);
      event.detail.columns.forEach((column) => {
        if (column.hidden) {
          hidden.add(column.path!);
        } else {
          hidden.delete(column.path!);
        }
      });
      return [...hidden];
    });
  }

  return (
    <div style={{ display: 'flex', gap: '1rem', alignItems: 'start' }}>
      <Grid<Person> id="grid" items={items} style={{ flex: 1 }} onColumnVisibilityChange={updateHiddenColumns}>
        <GridColumnGroup header="Name">
          <GridColumn<Person> path="firstName" header="First name" hidden={hiddenColumns.includes('firstName')} />
          <GridColumn<Person> path="lastName" header="Last name" hidden={hiddenColumns.includes('lastName')} />
        </GridColumnGroup>
        <GridColumn<Person> path="email" label="E-mail address" hidingDisabled />
        <GridColumnGroup header="Address">
          <GridColumn<Person> path="street" hidden={hiddenColumns.includes('street')} />
          <GridColumn<Person> path="city" hidden={hiddenColumns.includes('city')} />
          <GridColumn<Person> path="country" hidden={hiddenColumns.includes('country')} />
        </GridColumnGroup>
      </Grid>

      <div>
        <GridColumnConfigurator
          for="grid"
          searchFieldVisible
          sortButtonVisible
          listOrder={listOrder}
          onListOrderChanged={(event) => setListOrder(event.detail.value)}
        />
        <p>List order: {listOrder}</p>
      </div>
    </div>
  );
}
