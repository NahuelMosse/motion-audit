import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { Page } from 'playwright';
import { loadPlaywright, versionAtLeast } from '#lib/playwright.mjs';

const roots: string[] = [];
after(() => {
  for (const r of roots) rmSync(r, { recursive: true, force: true });
});

const fakeProject = (pkgSource: string, version: string) => {
  const root = mkdtempSync(join(tmpdir(), 'ma-pw-'));
  roots.push(root);
  const dir = join(root, 'node_modules', 'playwright');
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'package.json'), JSON.stringify({ name: 'playwright', version, main: 'index.js' }));
  writeFileSync(join(dir, 'index.js'), pkgSource);
  return root;
};

test('versionAtLeast compares major and minor', () => {
  assert.equal(versionAtLeast('1.59.0'), true);
  assert.equal(versionAtLeast('1.64.1'), true);
  assert.equal(versionAtLeast('1.58.9'), false);
  assert.equal(versionAtLeast('2.0.0'), true);
});

test('PLAYWRIGHT_ROOT wins over the working directory', () => {
  const root = fakeProject('module.exports = { chromium: { marker: "from-env" } };', '1.59.0');
  const found = loadPlaywright({ PLAYWRIGHT_ROOT: root }, process.cwd());
  assert.equal(found.chromium.marker, 'from-env');
  assert.equal(found.version, '1.59.0');
});

test('a Playwright that fails to load reports its own error instead of "not found"', () => {
  const root = fakeProject('throw new Error("boom while loading");', '1.59.0');
  assert.throws(() => loadPlaywright({ PLAYWRIGHT_ROOT: root }, process.cwd()), /boom while loading/);
});

test('a Playwright older than 1.59 is refused with the reason', () => {
  const root = fakeProject('module.exports = { chromium: {} };', '1.58.0');
  assert.throws(() => loadPlaywright({ PLAYWRIGHT_ROOT: root }, process.cwd()), /too old.*1.59/);
});

test('audit(page) refuses a page whose Playwright cannot remove the tracer it installs (before 1.59)', async () => {
  const { audit } = await import('#lib/index.mjs');
  const calls: string[] = [];
  const old = {
    goto: async () => {},
    url: () => 'http://127.0.0.1:1/',
    context: () => ({}),
    addInitScript: async (script: unknown) => {
      calls.push(String(script));
    },
  };
  await assert.rejects(() => audit(old as unknown as Page, {}), /needs Playwright 1\.59 or later/);
  assert.equal(calls.length, 1, 'only the probe was added');
  assert.equal(calls[0].replace(/\s+/g, ''), '()=>{}', 'the tracer was never added');
});

test('audit(url) with no Chromium installed names the command that installs it', async () => {
  const root = fakeProject(
    `module.exports = { chromium: { launch: async () => { throw new Error(${JSON.stringify("browserType.launch: Executable doesn't exist at /x/chrome")}); } } };`,
    '1.59.0',
  );
  const before = process.env.PLAYWRIGHT_ROOT;
  process.env.PLAYWRIGHT_ROOT = root;
  try {
    const { audit } = await import('#lib/index.mjs');
    await assert.rejects(() => audit('http://127.0.0.1:1/'), /run `npx playwright install chromium`/);
  } finally {
    if (before === undefined) delete process.env.PLAYWRIGHT_ROOT;
    else process.env.PLAYWRIGHT_ROOT = before;
  }
});
