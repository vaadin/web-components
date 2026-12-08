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
  width?: string | null;
  flexGrow?: number | null;
  frozen?: boolean;
  frozenToEnd?: boolean;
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
  // The state of the columns that the user can change, as an application would store it
  const [columns, setColumns] = useState(initialColumns);

  const updateColumn = (path: string, changes: Partial<ColumnConfig>) => {
    setColumns((state) => state.map((column) => (column.path === path ? { ...column, ...changes } : column)));
  };

  const setHidden = (path: string, hidden: boolean) => {
    setColumns((state) =>
      state.some((column) => column.path === path && !!column.hidden !== hidden)
        ? state.map((column) => (column.path === path ? { ...column, hidden } : column))
        : state,
    );
  };

  // The grid reports all columns in their new order, hidden ones included
  const setOrder = (paths: string[]) => {
    setColumns((state) => paths.flatMap((path) => state.filter((column) => column.path === path)));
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
          columnOptionsVisible
        />
      </Popover>
      <Button onClick={() => setColumns((state) => [...state].reverse())}>Reverse column order</Button>

      <Grid<Person>
        id="people-grid"
        items={items}
        columnReorderingAllowed
        onColumnReorder={({ detail }) => setOrder(detail.allColumns.map((column) => column.path!))}
        onColumnResize={({ detail: { resizedColumn } }) =>
          updateColumn(resizedColumn.path!, { width: resizedColumn.width, flexGrow: resizedColumn.flexGrow })
        }
        onColumnFreeze={({ detail: { column } }) =>
          updateColumn(column.path!, { frozen: column.frozen, frozenToEnd: column.frozenToEnd })
        }
      >
        {columns.map(({ path, header, label, hidden, hidingDisabled, width, flexGrow, frozen, frozenToEnd }) => (
          <GridColumn<Person>
            key={path}
            path={path}
            header={header}
            label={label}
            hidden={!!hidden}
            hidingDisabled={hidingDisabled}
            resizable
            freezable
            width={width ?? '100px'}
            flexGrow={flexGrow ?? 1}
            frozen={!!frozen}
            frozenToEnd={!!frozenToEnd}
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
      <p>
        Frozen:{' '}
        {columns
          .filter((column) => column.frozen || column.frozenToEnd)
          .map((column) => column.path)
          .join(', ') || 'none'}
      </p>
      <p>
        Widths:{' '}
        {columns
          .filter((column) => column.width)
          .map((column) => `${column.path} ${column.width}`)
          .join(', ') || 'default'}
      </p>
    </>
  );
}
