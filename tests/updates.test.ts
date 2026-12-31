import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

test('Dependabot skips only the TypeScript versions that the linter cannot read', () => {
  const { peerDependencies } = JSON.parse(readFileSync('node_modules/typescript-eslint/package.json', 'utf8'));
  const limit = peerDependencies.typescript.match(/<\s*([\d.]+)/)?.[1];
  const skipped = readFileSync('.github/dependabot.yml', 'utf8').match(/dependency-name: typescript\s+versions: \['>=([\d.]+)'\]/)?.[1];
  assert.equal(skipped, limit, `typescript-eslint takes TypeScript below ${limit}. Put versions: ['>=${limit}'] in .github/dependabot.yml.`);
});
