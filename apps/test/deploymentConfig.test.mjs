import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const vercelConfig = JSON.parse(readFileSync(new URL('../../vercel.json', import.meta.url), 'utf8'));
const rootPackage = JSON.parse(readFileSync(new URL('../../package.json', import.meta.url), 'utf8'));

test('Vercel runs the configured Prisma migration before the Next.js build', () => {
  assert.equal(vercelConfig.buildCommand, 'yarn vercel-build');
  assert.match(rootPackage.scripts['vercel-build'], /yarn db:deploy/);
});
