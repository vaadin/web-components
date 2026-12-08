import { useState } from 'react';
import { Button } from '../../../packages/react-components/src/Button.js';
import { Grid } from '../../../packages/react-components/src/Grid.js';
import { GridColumn } from '../../../packages/react-components/src/GridColumn.js';
import { GridColumnConfigurator } from '../../../packages/react-components/src/GridColumnConfigurator.js';
import { GridColumnGroup } from '../../../packages/react-components/src/GridColumnGroup.js';
import { Popover } from '../../../packages/react-components/src/Popover.js';

type Person = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  city: string;
  country: string;
};

const items: Person[] = [
  {
    firstName: 'Aria',
    lastName: 'Bailey',
    email: 'aria.bailey@example.com',
    phone: '555-0101',
    city: 'Turku',
    country: 'Finland',
  },
  {
    firstName: 'Liam',
    lastName: 'Clark',
    email: 'liam.clark@example.com',
    phone: '555-0102',
    city: 'Berlin',
    country: 'Germany',
  },
  {
    firstName: 'Nora',
    lastName: 'Dixon',
    email: 'nora.dixon@example.com',
    phone: '555-0103',
    city: 'Austin',
    country: 'USA',
  },
];

export default function () {
  // Hidden columns by path, as an application would store them
  const [hidden, setHidden] = useState<Record<string, boolean>>({ phone: true });

  return (
    <>
      <Button id="columns-button">Columns</Button>
      <Popover for="columns-button" position="bottom-start">
        <GridColumnConfigurator for="people-grid" searchFieldVisible sortButtonVisible />
      </Popover>

      <Grid<Person>
        id="people-grid"
        items={items}
        onColumnVisibilityChange={({ detail }) => {
          setHidden((state) => {
            const newState = { ...state };
            detail.columns.forEach((column) => {
              newState[column.path!] = column.hidden;
            });
            return newState;
          });
        }}
      >
        <GridColumnGroup header="Name">
          <GridColumn<Person> path="firstName" hidingDisabled />
          <GridColumn<Person> path="lastName" hidden={hidden.lastName} />
        </GridColumnGroup>
        <GridColumnGroup header="Contact">
          <GridColumn<Person> path="email" hidden={hidden.email} />
          <GridColumn<Person> path="phone" header={<b>Tel.</b>} label="Phone number" hidden={hidden.phone} />
        </GridColumnGroup>
        <GridColumn<Person> path="city" hidden={hidden.city} />
        <GridColumn<Person> path="country" hidden={hidden.country} />
      </Grid>

      <p>
        Hidden:{' '}
        {Object.keys(hidden)
          .filter((path) => hidden[path])
          .join(', ') || 'none'}
      </p>
    </>
  );
}
