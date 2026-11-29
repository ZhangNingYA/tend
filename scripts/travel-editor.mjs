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

const daySpecs = [
  ['第一天', '惊喜抵达，终于见到你'],
  ['第二天', '海底捞、宫崎骏和海埂大坝'],
  ['第三天', '海鸥、滇池和一起散步'],
  ['第四天', '分别去上课，晚上再去斗南'],
  ['第五天', '第一次一起做饭'],
  ['第六天', '七彩云南欢乐世界'],
  ['第七天', '舍不得分别的一天'],
];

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

function sentenceLines(value) {
  const sentences = value.replace(/\s+/g, ' ').trim()
    .split(/(?<=[。！？!?])/u)
    .map(item => item.trim())
    .filter(Boolean);
  const result = [];
  for (const sentence of sentences) {
    let current = '';
    for (const word of sentence.split(' ')) {
      if (!word) continue;
      const next = current ? `${current} ${word}` : word;
      if (current && next.length > 90) {
        result.push(current);
        current = word;
      } else {
        current = next;
      }
    }
    if (current) result.push(current);
  }
  return result.join('\n');
}

function formatTravelSource(source) {
  const lines = source.replace(/\r\n/g, '\n').split('\n').map(item => item.trim()).filter(Boolean);
  const hook = lines.shift() || '晚上带着苹果玉米去找我的🐷，偷偷。';
  const body = lines.join('\n');
  const markers = ['第二天16号', '第三天', '第四天准备退房了', '第五天', '第六天', '第七天'];
  const starts = [0, ...markers.map(marker => body.indexOf(marker)).filter(index => index >= 0)];
  const days = starts.map((start, index) => body.slice(start, starts[index + 1] ?? body.length).trim());
  const firstDay = days[0]?.startsWith(hook) ? days[0].slice(hook.length).trim() : days[0];
  const sections = [firstDay, ...days.slice(1)].filter(Boolean).map((day, index) => {
    const [label, title] = daySpecs[index];
    return `## ${label}｜${title}\n\n${sentenceLines(day)}`;
  });
  return `# ${defaultMeta.title}\n\n**时间：${defaultMeta.date.replace(' — ', '—')}**\n\n**地点：${defaultMeta.place}**\n\n${defaultMeta.description}\n\n> ${hook}\n\n---\n\n${sections.join('\n\n')}`;
}

async function readEditorState() {
  const source = await readFile(sourcePath, 'utf8');
  const saved = await exists(draftPath) ? parseDraftFile(await readFile(draftPath, 'utf8')) : null;
  return { source, draft: saved?.draft || formatTravelSource(source), formattedDraft: formatTravelSource(source), meta: saved?.meta || defaultMeta };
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
