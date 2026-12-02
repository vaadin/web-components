import fs from 'node:fs';
import { byName } from './lib/cem-helpers.ts';
import { classPrivacyPlugin } from './plugins/class-privacy.ts';
import { inheritancePlugin } from './plugins/inheritance.ts';
import { markdownTablesPlugin } from './plugins/markdown-tables.ts';
import { publicApiPlugin } from './plugins/public-api.ts';
import { readonlyPlugin } from './plugins/readonly.ts';
import { typescriptTypesPlugin } from './plugins/typescript-types.ts';

export default {
  globs: ['packages/**/src/(vaadin-*.js|*-mixin.js)'],
  packagejson: false,
  litelement: true,
  // `globby` lists the files in no fixed order, and the analyzer applies
  // inheritance in module order, so sort them for a stable manifest
  overrideModuleCreation({ ts, globs }) {
    return [...globs]
      .sort(byName)
      .map((file) => ts.createSourceFile(file, fs.readFileSync(file, 'utf-8'), ts.ScriptTarget.ES2015, true));
  },
  plugins: [
    inheritancePlugin(),
    classPrivacyPlugin(),
    readonlyPlugin(),
    publicApiPlugin(),
    typescriptTypesPlugin(),
    markdownTablesPlugin(),
  ],
};
