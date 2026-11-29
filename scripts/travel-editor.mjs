import { createServer } from 'node:http';
import { readFile, writeFile, access } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const sourcePath = process.env.TRAVEL_SOURCE_PATH
  ? resolve(process.env.TRAVEL_SOURCE_PATH)
  : '/mnt/c/Users/夫拉弗/Documents/xwechat_files/wxid_rffqhu9ydka622_98a6/msg/file/2026-11/HonorShare_content_share(1).txt';
const draftPath = resolve(projectRoot, 'src/我和猪猪的昆明旅行日记_2026年11月_编辑稿.md');
const editorPage = new URL('./travel-editor.html', import.meta.url);
const port = Number(process.env.TRAVEL_EDITOR_PORT || 4399);
const host = process.env.TRAVEL_EDITOR_HOST || '127.0.0.1';

const defaultMeta = {
  title: '和你在昆明的七天',
  date: '2026.11.15 — 11.21',
  place: '云南 · 昆明',
  description: '海鸥、晚风、斗南和七天里舍不得分开的我们。',
};

async function exists(path) {
  try {
    await access(path);
    return true;
  } catch {
    return false;
  }
}

function parseDraftFile(value) {
  const match = value.match(/^---\n([\s\S]*?)\n---\n\n?([\s\S]*)$/);
  if (!match) return { meta: defaultMeta, draft: value };
  const meta = { ...defaultMeta };
  for (const line of match[1].split('\n')) {
    const separator = line.indexOf(':');
    if (separator < 0) continue;
    const key = line.slice(0, separator).trim();
    const item = line.slice(separator + 1).trim();
    if (key in meta && item) meta[key] = item;
  }
  return { meta, draft: match[2] };
}

async function readEditorState() {
  const source = await readFile(sourcePath, 'utf8');
  const saved = await exists(draftPath) ? parseDraftFile(await readFile(draftPath, 'utf8')) : null;
  return { source, draft: saved?.draft || source, meta: saved?.meta || defaultMeta };
}

function json(response, status, body) {
  response.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
  });
  response.end(JSON.stringify(body));
}

async function readBody(request) {
  const chunks = [];
  let size = 0;
  for await (const chunk of request) {
    size += chunk.length;
    if (size > 2_000_000) throw new Error('编辑稿超过 2 MB 限制');
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString('utf8');
}

function safeMeta(value) {
  return Object.fromEntries(Object.entries(defaultMeta).map(([key, fallback]) => {
    const item = typeof value?.[key] === 'string' ? value[key].trim() : '';
    return [key, item.slice(0, 180) || fallback];
  }));
}

function draftMarkdown(meta, draft) {
  const clean = draft.trim();
  return `---\ntitle: ${meta.title}\ndate: ${meta.date}\nplace: ${meta.place}\ndescription: ${meta.description}\n---\n\n${clean}\n`;
}

const server = createServer(async (request, response) => {
  const url = new URL(request.url || '/', `http://${request.headers.host || `${host}:${port}`}`);
  try {
    if (request.method === 'GET' && (url.pathname === '/' || url.pathname === '/games/editor/' || url.pathname === '/games/editor')) {
      response.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' });
      response.end(await readFile(editorPage, 'utf8'));
      return;
    }
    if (request.method === 'GET' && url.pathname === '/api/travel-editor') {
      json(response, 200, await readEditorState());
      return;
    }
    if (request.method === 'POST' && url.pathname === '/api/travel-editor/save') {
      const body = JSON.parse(await readBody(request));
      if (typeof body?.draft !== 'string' || !body.draft.trim()) {
        json(response, 400, { error: '修改稿不能为空' });
        return;
      }
      const meta = safeMeta(body.meta);
      await writeFile(draftPath, draftMarkdown(meta, body.draft), 'utf8');
      json(response, 200, { saved: true, path: 'src/我和猪猪的昆明旅行日记_2026年11月_编辑稿.md', meta });
      return;
    }
    json(response, 404, { error: 'Not found' });
  } catch (error) {
    json(response, 500, { error: error instanceof Error ? error.message : '编辑服务失败' });
  }
});

server.listen(port, host, () => {
  console.log(`travel editor listening on http://${host}:${port}/games/editor/`);
  console.log(`source: ${sourcePath}`);
  console.log(`draft: ${draftPath}`);
});

function stop() {
  server.close(() => process.exit(0));
}
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
