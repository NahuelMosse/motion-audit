// Rewrites test/expected-findings.json from the current behaviour: review the diff before committing.
// node test/helpers/update-golden.mts [name-filter]
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import type { Report } from '../../src/types.mts';
import { CLI_MATRIX } from '../fixture-matrix.mts';
import { FIXTURES, removeScratch, runCli } from './cli.mts';
import { GOLDEN_PATH, signature } from './golden.mts';
import { serve } from './serve.mts';

const filter = process.argv[2] ?? '';
const golden = existsSync(GOLDEN_PATH) ? JSON.parse(readFileSync(GOLDEN_PATH, 'utf8')) : {};
const srv = await serve(FIXTURES);
try {
  for (const entry of CLI_MATRIX.filter((e) => e.name.includes(filter))) {
    const r = await runCli([`${srv.url}/${entry.fixture}`, ...entry.args, '--json']);
    golden[entry.name] = { exit: r.code, findings: signature(r.report as Report) };
    console.log(`${entry.name}: exit ${r.code}, ${golden[entry.name].findings.length} findings`);
  }
} finally {
  await srv.close();
  removeScratch();
}
writeFileSync(GOLDEN_PATH, `${JSON.stringify(golden, null, 2)}\n`);
