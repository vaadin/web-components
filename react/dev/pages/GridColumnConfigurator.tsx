import { type ReactNode, useState } from 'react';
import { Button } from '../../../packages/react-components/src/Button.js';
import { Grid } from '../../../packages/react-components/src/Grid.js';
import { GridColumn } from '../../../packages/react-components/src/GridColumn.js';
import { GridColumnConfigurator } from '../../../packages/react-components/src/GridColumnConfigurator.js';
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

type ColumnConfig = Readonly<{
  path: keyof Person;
  header?: ReactNode;
  label?: string;
  hidden?: boolean;
  hidingDisabled?: boolean;
}>;

const initialColumns: ColumnConfig[] = [
  { path: 'firstName', hidingDisabled: true },
  { path: 'lastName' },
  { path: 'email' },
  { path: 'phone', header: <b>Tel.</b>, label: 'Phone number', hidden: true },
  { path: 'city' },
  { path: 'country' },
];

export default function () {
  // The order and the visibility of the columns, as an application would store them
  const [columns, setColumns] = useState(initialColumns);

  const setHidden = (path: string, hidden: boolean) => {
    setColumns((state) =>
      state.some((column) => column.path === path && !!column.hidden !== hidden)
        ? state.map((column) => (column.path === path ? { ...column, hidden } : column))
        : state,
    );
  };

  // The grid reports the order of the visible columns, so hidden columns keep their position
  const setVisibleOrder = (paths: string[]) => {
    setColumns((state) => {
      const visible = paths.flatMap((path) => state.filter((column) => column.path === path));
      let index = 0;
      return state.map((column) => {
        if (column.hidden) {
          return column;
        }
        index += 1;
        return visible[index - 1] ?? column;
      });
    });
  };

  return (
    <>
      <Button id="columns-button">Columns</Button>
      <Popover for="columns-button" position="bottom-start">
        <GridColumnConfigurator
          for="people-grid"
          titleVisible
          allColumnsCheckboxVisible
          searchFieldVisible
          sortButtonVisible
        />
      </Popover>
      <Button onClick={() => setColumns((state) => [...state].reverse())}>Reverse column order</Button>

      <Grid<Person>
        id="people-grid"
        items={items}
        columnReorderingAllowed
        onColumnReorder={({ detail }) => setVisibleOrder(detail.columns.map((column) => column.path!))}
      >
        {columns.map(({ path, header, label, hidden, hidingDisabled }) => (
          <GridColumn<Person>
            key={path}
            path={path}
            header={header}
            label={label}
            hidden={!!hidden}
            hidingDisabled={hidingDisabled}
            onHiddenChanged={({ detail }) => setHidden(path, detail.value)}
          />
        ))}
      </Grid>

      <p>Order: {columns.map((column) => column.path).join(', ')}</p>
      <p>
        Hidden:{' '}
        {columns
          .filter((column) => column.hidden)
          .map((column) => column.path)
          .join(', ') || 'none'}
      </p>
    </>
  );
}
