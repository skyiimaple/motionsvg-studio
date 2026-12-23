import { readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const rootDir = resolve(fileURLToPath(new URL('..', import.meta.url)));
const testsDir = join(rootDir, 'tests');
const loaderUrl = pathToFileURL(join(rootDir, 'scripts', 'test-loader.mjs')).href;

const testFiles = readdirSync(testsDir)
  .filter((name) => name.endsWith('.test.ts'))
  .map((name) => join(testsDir, name));

if (testFiles.length === 0) {
  process.exit(0);
}

const result = spawnSync(process.execPath, ['--import', loaderUrl, '--test', ...testFiles], {
  stdio: 'inherit',
  cwd: rootDir,
});

process.exit(result.status ?? 1);
