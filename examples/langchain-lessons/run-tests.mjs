import { spawnSync } from 'node:child_process';
import { lessons } from './lesson-files.mjs';
const files = Object.values(lessons).flat();
for (const file of files) {
  const result = spawnSync(process.execPath, ['src/' + file], {
    cwd: new URL('.', import.meta.url), stdio: 'inherit',
    env: { ...process.env, LANGSMITH_TRACING: 'false', LANGCHAIN_TRACING_V2: 'false' },
  });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}
console.log('All 9 offline lessons passed. Export-only snippets are covered by npm run check.');
