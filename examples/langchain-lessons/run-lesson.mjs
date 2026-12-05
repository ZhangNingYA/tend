import { spawnSync } from 'node:child_process';
import { lessons } from './lesson-files.mjs';
const chapter = process.argv[2];
const files = Object.hasOwn(lessons, chapter ?? '') ? lessons[chapter] : undefined;
if (!files) {
  console.error('Choose a chapter from 01 to 07. Example: npm run lesson -- 01');
  process.exit(1);
}
for (const file of files) {
  console.log(`Lesson ${chapter}: ${file}`);
  const result = spawnSync(process.execPath, ['src/' + file], {
    cwd: new URL('.', import.meta.url), stdio: 'inherit',
    env: { ...process.env, LANGSMITH_TRACING: 'false', LANGCHAIN_TRACING_V2: 'false' },
  });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}
console.log(`Lesson ${chapter} passed. Expected errors were checked by the assertions.`);
