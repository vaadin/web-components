import type { ClassMethod, CustomElementField, Event, Package } from 'custom-elements-manifest';
import assert from 'node:assert/strict';
import { describe, test, type TestContext } from 'node:test';
import type { ElementDeclaration } from '../lib/cem-helpers.ts';
import { typescriptTypesPlugin } from '../plugins/typescript-types.ts';
import { createTree } from './create-tree.ts';

const TSCONFIG = JSON.stringify({
  compilerOptions: {
    target: 'es2022',
    module: 'esnext',
    moduleResolution: 'bundler',
    lib: ['es2022', 'dom'],
    strict: true,
    noEmit: true,
  },
});

const FIELD_DTS = `
import type { FieldRenderer } from './vaadin-field-mixin.js';

export type FieldMode = 'auto' | 'none';

export type FieldValueChangedEvent = CustomEvent<{ value: string }>;

export type FieldSelectedItemChangedEvent<TItem> = CustomEvent<{ value: TItem }>;

export type FieldChangeEvent = Event & { target: Field };

export interface FieldCustomEventMap<TItem> {
  change: FieldChangeEvent;
  resize: FieldValueChangedEvent;
  'value-changed': FieldValueChangedEvent;
  'selected-item-changed': FieldSelectedItemChangedEvent<TItem>;
  'opened-changed': CustomEvent<boolean>;
}

export type FieldEventMap<TItem> = FieldCustomEventMap<TItem> & HTMLElementEventMap;

declare class Field<TItem = any> extends HTMLElement {
  static validate(value: string): boolean;

  items: TItem[] | undefined;

  mode: FieldMode | undefined;

  renderer: FieldRenderer | null;

  scrollDirection: 'horizontal' | 'none' | 'vertical';

  scrollToIndex(...indexes: number[]): void;

  setBounds(bounds: DOMRect, absolute?: boolean): void;

  addEventListener<K extends keyof FieldEventMap<TItem>>(
    type: K,
    listener: (this: Field<TItem>, ev: FieldEventMap<TItem>[K]) => void,
    options?: AddEventListenerOptions | boolean,
  ): void;
}

export { Field };
`;

const MIXIN_DTS = `export type FieldRenderer = (root: HTMLElement) => void;`;

type Member = CustomElementField | ClassMethod;

const manifestOf = (...modules: Array<{ path: string; declarations: ElementDeclaration[] }>): Package => ({
  schemaVersion: '1.0.0',
  modules: modules.map((module) => ({ kind: 'javascript-module', ...module })),
});

function runPlugin(rootDir: string, customElementsManifest: Package): void {
  typescriptTypesPlugin({ rootDir }).packageLinkPhase!({ customElementsManifest });
}

function analyze(
  t: TestContext,
  files: Record<string, string>,
  declaration: ElementDeclaration,
  modulePath = 'src/vaadin-field.js',
): ElementDeclaration {
  const rootDir = createTree(t, { 'tsconfig.json': TSCONFIG, 'src/vaadin-field-mixin.d.ts': MIXIN_DTS, ...files });
  runPlugin(rootDir, manifestOf({ path: modulePath, declarations: [declaration] }));
  return declaration;
}

const element = (events: string[], members: Member[] = []): ElementDeclaration => ({
  kind: 'class',
  name: 'Field',
  customElement: true,
  tagName: 'vaadin-field',
  members,
  events: events.map((name): Event => ({ name, type: { text: 'CustomEvent' } })),
});

const eventTypes = (declaration: ElementDeclaration) =>
  Object.fromEntries((declaration.events as Event[]).map((e) => [e.name, e.type?.text]));

/** The member at the index, typed loosely to read both field and method keys. */
const memberAt = (declaration: ElementDeclaration, index = 0) =>
  declaration.members![index] as Omit<CustomElementField, 'kind'> & Omit<ClassMethod, 'kind'>;

describe('typescriptTypesPlugin', () => {
  describe('events', () => {
    test('should set the event types from the event map of the element', (t) => {
      const declaration = analyze(
        t,
        { 'src/vaadin-field.d.ts': FIELD_DTS },
        element(['value-changed', 'selected-item-changed', 'opened-changed']),
      );
      assert.deepEqual(eventTypes(declaration), {
        'value-changed': 'FieldValueChangedEvent',
        'selected-item-changed': 'FieldSelectedItemChangedEvent<any>',
        'opened-changed': 'CustomEvent<boolean>',
      });
    });

    test('should prefer the own event map over the default library', (t) => {
      const declaration = analyze(t, { 'src/vaadin-field.d.ts': FIELD_DTS }, element(['change', 'resize']));
      assert.deepEqual(eventTypes(declaration), { change: 'FieldChangeEvent', resize: 'FieldValueChangedEvent' });
    });

    test('should keep the type of an event that the map does not list', (t) => {
      const declaration = analyze(t, { 'src/vaadin-field.d.ts': FIELD_DTS }, element(['internal-event']));
      assert.deepEqual(eventTypes(declaration), { 'internal-event': 'CustomEvent' });
    });

    test('should skip an element without a declaration file', (t) => {
      const declaration = analyze(t, { 'src/vaadin-field.js': 'export class Field {}' }, element(['value-changed']));
      assert.deepEqual(eventTypes(declaration), { 'value-changed': 'CustomEvent' });
    });
  });

  describe('members', () => {
    const fields = (...names: string[]) =>
      names.map((name): CustomElementField => ({ kind: 'field', name, type: { text: 'object' } }));

    test('should set the field types', (t) => {
      const declaration = analyze(
        t,
        { 'src/vaadin-field.d.ts': FIELD_DTS },
        element([], fields('items', 'scrollDirection')),
      );
      assert.deepEqual(
        declaration.members!.map((m) => (m as CustomElementField).type?.text),
        ['any[] | undefined', '"horizontal" | "none" | "vertical"'],
      );
    });

    test('should set the parameter and return types of a method and keep the descriptions', (t) => {
      const method: ClassMethod = {
        kind: 'method',
        name: 'scrollToIndex',
        parameters: [{ name: 'indexes', description: 'Row indexes', type: { text: '...number' } }],
      };
      const declaration = analyze(t, { 'src/vaadin-field.d.ts': FIELD_DTS }, element([], [method]));
      assert.deepEqual(declaration.members![0], {
        kind: 'method',
        name: 'scrollToIndex',
        parameters: [{ name: 'indexes', rest: true, type: { text: 'number[]' }, description: 'Row indexes' }],
        return: { type: { text: 'void' } },
      });
    });

    test('should mark an optional parameter', (t) => {
      const declaration = analyze(
        t,
        { 'src/vaadin-field.d.ts': FIELD_DTS },
        element([], [{ kind: 'method', name: 'setBounds' }]),
      );
      assert.deepEqual(memberAt(declaration).parameters, [
        { name: 'bounds', type: { text: 'DOMRect' } },
        { name: 'absolute', optional: true, type: { text: 'boolean | undefined' } },
      ]);
    });

    test('should set the types of a static method from the class', (t) => {
      const declaration = analyze(
        t,
        { 'src/vaadin-field.d.ts': FIELD_DTS },
        element([], [{ kind: 'method', name: 'validate', static: true }]),
      );
      assert.deepEqual(memberAt(declaration).parameters, [{ name: 'value', type: { text: 'string' } }]);
      assert.deepEqual(memberAt(declaration).return, { type: { text: 'boolean' } });
    });

    test('should keep the declared order of union members of each element', (t) => {
      const rootDir = createTree(t, {
        'tsconfig.json': TSCONFIG,
        'src/vaadin-field.d.ts': FIELD_DTS,
        'src/vaadin-other.d.ts': `declare class Other extends HTMLElement { mode: 'auto' | 'none'; }\nexport { Other };`,
      });
      const other: ElementDeclaration = {
        kind: 'class',
        name: 'Other',
        customElement: true,
        tagName: 'vaadin-other',
        members: fields('mode'),
      };
      runPlugin(
        rootDir,
        manifestOf(
          { path: 'src/vaadin-field.js', declarations: [element([], fields('scrollDirection'))] },
          { path: 'src/vaadin-other.js', declarations: [other] },
        ),
      );
      assert.equal(memberAt(other).type?.text, '"auto" | "none"');
    });

    test('should keep the JSDoc type of a member that the declaration file lacks', (t) => {
      const declaration = analyze(t, { 'src/vaadin-field.d.ts': FIELD_DTS }, element([], fields('legacy')));
      assert.deepEqual(memberAt(declaration).type, { text: 'object' });
    });

    test('should keep the JSDoc type of a member that only the default library declares', (t) => {
      const declaration = analyze(t, { 'src/vaadin-field.d.ts': FIELD_DTS }, element([], fields('autocorrect')));
      assert.deepEqual(memberAt(declaration).type, { text: 'object' });
    });
  });

  describe('references', () => {
    const field = (name: string): CustomElementField => ({ kind: 'field', name, type: { text: 'object' } });
    const typeOf = (t: TestContext, member: Member) =>
      memberAt(analyze(t, { 'src/vaadin-field.d.ts': FIELD_DTS }, element([], [member])));

    test('should reference an alias of a literal union with its module and position', (t) => {
      assert.deepEqual(typeOf(t, field('mode')).type, {
        text: 'FieldMode | undefined',
        references: [{ name: 'FieldMode', module: 'src/vaadin-field.js', start: 0, end: 9 }],
      });
    });

    test('should reference the module that declares the type', (t) => {
      assert.deepEqual(typeOf(t, field('renderer')).type?.references, [
        { name: 'FieldRenderer', module: 'src/vaadin-field-mixin.js', start: 0, end: 13 },
      ]);
    });

    test('should reference a generic alias of an event type', (t) => {
      const declaration = analyze(t, { 'src/vaadin-field.d.ts': FIELD_DTS }, element(['selected-item-changed']));
      assert.deepEqual((declaration.events as Event[])[0].type?.references, [
        { name: 'FieldSelectedItemChangedEvent', module: 'src/vaadin-field.js', start: 0, end: 29 },
      ]);
    });

    test('should not reference the types of the default library', (t) => {
      const method = typeOf(t, { kind: 'method', name: 'setBounds' });
      assert.deepEqual(method.parameters?.[0].type, { text: 'DOMRect' });
      assert.deepEqual(method.return?.type, { text: 'void' });
    });
  });
});
