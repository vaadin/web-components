import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';

const ROOT = path.resolve(import.meta.dirname, '../..');

/** The headers of the JSDoc tables that styling tags replace, with the tag to use instead. */
const TABLES = [{ tag: '@slot', header: /^\s*\*\s*\|?\s*(Slot name|Name)\s*\|/u }];

/** The `.js` and `.d.ts` files in `packages/*\/src`. */
function sourceFiles(): string[] {
  const packagesDir = path.join(ROOT, 'packages');
  return fs.readdirSync(packagesDir).flatMap((name) => {
    const srcDir = path.join(packagesDir, name, 'src');
    if (!fs.existsSync(srcDir)) {
      return [];
    }
    return fs
      .readdirSync(srcDir)
      .filter((file) => file.endsWith('.js') || file.endsWith('.d.ts'))
      .map((file) => path.join(srcDir, file));
  });
}

test('should document the styling API with tags, not tables', () => {
  const found: string[] = [];
  for (const file of sourceFiles()) {
    const lines = fs.readFileSync(file, 'utf8').split('\n');
    lines.forEach((line, index) => {
      for (const { tag, header } of TABLES) {
        if (header.test(line)) {
          found.push(`${path.relative(ROOT, file)}:${index + 1}: use ${tag} tags`);
        }
      }
    });
  }
  assert.deepEqual(found, []);
});
