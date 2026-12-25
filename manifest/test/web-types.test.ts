import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import type { ElementDeclaration } from '../lib/cem-helpers.ts';
import { createLitWebTypes, createPlainWebTypes } from '../lib/web-types.ts';

const PACKAGE_JSON = { name: '@vaadin/x', version: '1.2.3' };

const element = (): ElementDeclaration => ({
  kind: 'class',
  customElement: true,
  name: 'X',
  tagName: 'vaadin-x',
  description: 'See [`<vaadin-y>`](#/elements/vaadin-y).',
  attributes: [
    { name: 'opened', type: { text: 'boolean' }, default: 'false', description: 'Opened' },
    { name: 'class' },
    { name: 'label', type: { text: 'string | null | undefined' } },
  ],
  members: [
    { kind: 'field', name: 'value', type: { text: 'string' }, default: "''", description: 'Value' },
    { kind: 'field', name: 'opened', type: { text: 'boolean' } },
    { kind: 'field', name: 'size', type: { text: 'number' }, readonly: true },
    { kind: 'field', name: 'theme', type: { text: 'string' }, deprecated: 'Use `variant`' },
    { kind: 'method', name: 'open' },
  ],
  events: [{ name: 'value-changed', type: { text: 'CustomEvent' }, description: 'Fired on change' }],
});

const closureElement = (): ElementDeclaration => ({
  kind: 'class',
  customElement: true,
  name: 'X',
  tagName: 'vaadin-x',
  description: '```html\n<vaadin-x></vaadin-x>\n```\n\n```js\nx.open();\n```',
  members: [
    { kind: 'field', name: 'isDateDisabled', type: { text: 'function(DatePickerDate): boolean | undefined' } },
    { kind: 'field', name: 'renderer', type: { text: '!GridBodyRenderer | null | undefined' } },
  ],
});

describe('createPlainWebTypes', () => {
  test('should write the attributes, properties and events of an element', () => {
    assert.deepEqual(createPlainWebTypes(PACKAGE_JSON, [element()]), {
      $schema: 'https://json.schemastore.org/web-types',
      name: '@vaadin/x',
      version: '1.2.3',
      'description-markup': 'markdown',
      contributions: {
        html: {
          elements: [
            {
              name: 'vaadin-x',
              description:
                'See [`<vaadin-y>`](https://cdn.vaadin.com/vaadin-web-components/1.2.3/#/elements/vaadin-y).',
              attributes: [
                { name: 'label', description: '', value: { type: ['string', 'null', 'undefined'] } },
                { name: 'opened', description: 'Opened', value: { type: ['boolean'] }, default: 'false' },
              ],
              js: {
                properties: [
                  { name: 'opened', description: '', value: { type: ['boolean'] } },
                  { name: 'theme', description: '', value: { type: ['string'] }, deprecated: 'Use `variant`' },
                  { name: 'value', description: 'Value', value: { type: ['string'] }, default: "''" },
                ],
                events: [{ name: 'value-changed', description: 'Fired on change' }],
              },
            },
          ],
        },
      },
    });
  });

  test('should write the slots of an element sorted by name', () => {
    const slots = [
      { name: 'suffix', description: 'See [`<vaadin-y>`](#/elements/vaadin-y).' },
      { name: '', description: 'The content' },
      { name: 'prefix', deprecated: 'Use `start`' },
    ];
    const webTypes = createPlainWebTypes(PACKAGE_JSON, [{ ...element(), slots }]);
    assert.deepEqual(webTypes.contributions.html!.elements![0].slots, [
      { name: '', description: 'The content' },
      { name: 'prefix', deprecated: 'Use `start`' },
      {
        name: 'suffix',
        description: 'See [`<vaadin-y>`](https://cdn.vaadin.com/vaadin-web-components/1.2.3/#/elements/vaadin-y).',
      },
    ]);
  });

  test('should write the custom CSS properties of an element as css properties', () => {
    const cssProperties = [{ name: '--vaadin-x-gap', description: 'The gap' }, { name: '--vaadin-x-background' }];
    const webTypes = createPlainWebTypes(PACKAGE_JSON, [{ ...element(), cssProperties }]);
    assert.deepEqual(webTypes.contributions.html!.elements![0].css, {
      properties: [{ name: '--vaadin-x-background' }, { name: '--vaadin-x-gap', description: 'The gap' }],
    });
  });

  test('should write the CSS parts of an element as css parts', () => {
    const cssParts = [{ name: 'label', description: 'The label' }, { name: 'input' }];
    const cssProperties = [{ name: '--vaadin-x-gap' }];
    const webTypes = createPlainWebTypes(PACKAGE_JSON, [{ ...element(), cssParts, cssProperties }]);
    assert.deepEqual(webTypes.contributions.html!.elements![0].css, {
      parts: [{ name: 'input' }, { name: 'label', description: 'The label' }],
      properties: [{ name: '--vaadin-x-gap' }],
    });
  });

  test('should mark a deprecated element', () => {
    const webTypes = createPlainWebTypes(PACKAGE_JSON, [{ ...element(), deprecated: true }]);
    assert.equal(webTypes.contributions.html!.elements![0].deprecated, true);
  });

  test('should sanitize Closure types of properties', () => {
    const [element] = createPlainWebTypes(PACKAGE_JSON, [closureElement()]).contributions.html!.elements!;
    assert.deepEqual(
      element.js!.properties!.map((prop) => prop.value!.type),
      [
        ['function DatePickerDate: boolean', 'undefined'],
        ['GridBodyRenderer', 'null', 'undefined'],
      ],
    );
  });

  test('should remove blank lines between code examples in a description', () => {
    const [element] = createPlainWebTypes(PACKAGE_JSON, [closureElement()]).contributions.html!.elements!;
    assert.equal(element.description, '```html\n<vaadin-x></vaadin-x>\n```\n```js\nx.open();\n```');
  });
});

describe('createLitWebTypes', () => {
  test('should write the property and event bindings of an element as attributes', () => {
    assert.deepEqual(createLitWebTypes(PACKAGE_JSON, [element()]), {
      $schema: 'https://json.schemastore.org/web-types',
      name: '@vaadin/x',
      version: '1.2.3',
      'description-markup': 'markdown',
      framework: 'lit',
      'framework-config': {
        'enable-when': {
          'node-packages': ['lit'],
        },
      },
      contributions: {
        html: {
          elements: [
            {
              name: 'vaadin-x',
              description:
                'See [`<vaadin-y>`](https://cdn.vaadin.com/vaadin-web-components/1.2.3/#/elements/vaadin-y).',
              extension: true,
              attributes: [
                { name: '?opened', description: '', value: { kind: 'expression' } },
                { name: '.theme', description: '', value: { kind: 'expression' }, deprecated: 'Use `variant`' },
                { name: '.value', description: 'Value', value: { kind: 'expression' } },
                { name: '@value-changed', description: 'Fired on change', value: { kind: 'expression' } },
              ],
            },
          ],
        },
      },
    });
  });

  test('should bind a function property that returns boolean as a property', () => {
    const [element] = createLitWebTypes(PACKAGE_JSON, [closureElement()]).contributions.html!.elements!;
    assert.deepEqual(
      element.attributes!.map((attr) => attr.name),
      ['.isDateDisabled', '.renderer'],
    );
  });
});
