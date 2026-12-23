import { readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const rootDir = resolve(fileURLToPath(new URL('..', import.meta.url)));
const testsDir = join(rootDir, 'tests');
const serverUtilsDir = join(rootDir, 'server', 'utils');
const loaderUrl = pathToFileURL(join(rootDir, 'scripts', 'test-loader.mjs')).href;

const collectTestFiles = (dir) => {
  return readdirSync(dir)
    .filter((name) => name.endsWith('.test.ts'))
    .map((name) => join(dir, name));
};

const testFiles = [...collectTestFiles(testsDir), ...collectTestFiles(serverUtilsDir)];

if (testFiles.length === 0) {
  process.exit(0);
}

const result = spawnSync(process.execPath, ['--import', loaderUrl, '--test', ...testFiles], {
  stdio: 'inherit',
  cwd: rootDir,
});

process.exit(result.status ?? 1);
