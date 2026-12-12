import { useState } from 'react';
import { Grid } from '../../../packages/react-components/src/Grid.js';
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

  return (
    <div style={{ display: 'flex', gap: '1rem', alignItems: 'start' }}>
      <Grid<Person> id="grid" items={items} style={{ flex: 1 }}>
        <GridColumnGroup header="Name">
          <GridColumn<Person> path="firstName" header="First name" />
          <GridColumn<Person> path="lastName" header="Last name" />
        </GridColumnGroup>
        <GridColumn<Person> path="email" label="E-mail address" hidingDisabled />
        <GridColumnGroup header="Address">
          <GridColumn<Person> path="street" />
          <GridColumn<Person> path="city" />
          <GridColumn<Person> path="country" hidden />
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
