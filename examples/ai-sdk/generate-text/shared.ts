// 读取文件路径工具，用于定位当前源码文件和项目根目录。
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// dotenv 负责把 .env 文件中的键值加载到 process.env。
import { config as loadDotenv } from 'dotenv';

// 导入 OpenAI Provider 工厂。
// 这个工厂负责创建连接 OpenAI 或 OpenAI 兼容服务的 Provider 实例。
import { createOpenAI } from '@ai-sdk/openai';

// 只导入 GenerateTextResult 的类型，不会在运行时产生额外代码。
// 这个类型用于约束 printUsage 接收到的结果对象。
import type { GenerateTextResult } from 'ai';

// 当前文件位于 examples/ai-sdk/generate-text/ 下。
// 向上三级就是项目根目录 Tend 项目根目录，无论命令从哪个目录执行，都能找到同一个 .env。
const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');

/**
 * 加载项目根目录的环境变量。
 *
 * dotenv 默认按照 process.cwd() 查找 .env。
 * 实验既可以从项目根目录运行，也可以从本目录运行，因此这里使用绝对路径。
 * shell 中已经存在的环境变量优先级更高，dotenv 不会覆盖它们。
 */
export function loadProjectEnv(): void {
  loadDotenv({ path: resolve(projectRoot, '.env') });
}

// 所有实验导入 shared.ts 后都会自动完成配置加载。
loadProjectEnv();

type WireApi = 'responses' | 'chat';

type CreateModelOptions = {
  /** 临时覆盖模型名称，错误处理实验会用到。 */
  modelName?: string;
  /** 临时覆盖请求地址，重试实验会用到。 */
  baseURL?: string;
  /** 临时覆盖底层协议。 */
  wireApi?: WireApi;
  /** 包装 fetch 以记录请求次数，重试实验会用到。 */
  fetch?: typeof fetch;
};

/**
 * 创建本组实验使用的模型实例。
 *
 * 这个函数集中处理 Provider 配置，其他实验文件只需要调用 createModel，
 * 不需要重复读取环境变量或创建 OpenAI Provider。
 */
export function createModel(options: CreateModelOptions = {}) {
  // 从环境变量读取 API Key。
  // API Key 不写进源码，避免密钥进入版本控制或被发送到浏览器。
  const apiKey = process.env.OPENAI_API_KEY;

  // 没有 API Key 时立即停止实验，并给出修复提示。
  if (!apiKey) {
    throw new Error(
      '缺少 OPENAI_API_KEY。请复制 .env.example 为 .env，并填入模型服务的 API Key。',
    );
  }

  // 读取要调用的模型名称。
  // 没有配置 OPENAI_MODEL 时，使用一个默认模型，方便直接运行示例。
  const modelName = options.modelName ?? process.env.OPENAI_MODEL ?? 'gpt-4o-mini';

  // 读取可选的自定义 Base URL。
  // 设置后可以把请求发送到网关、代理或 OpenAI 兼容服务。
  const baseURL = options.baseURL ?? process.env.OPENAI_BASE_URL;

  // 决定使用 Responses API 还是 Chat Completions API。
  // 默认使用 Responses API，与当前学习内容保持一致。
  const wireApi = options.wireApi ?? process.env.OPENAI_WIRE_API ?? 'responses';

  // 创建 Provider 实例。
  // 当 baseURL 没有配置时，展开一个空对象，使用 Provider 的默认地址。
  const openai = createOpenAI({
    apiKey,
    ...(baseURL ? { baseURL } : {}),
    ...(options.fetch ? { fetch: options.fetch } : {}),
  });

  // 使用 Responses API 创建模型实例。
  // responses(modelName) 会返回一个可以传给 generateText 的模型对象。
  if (wireApi === 'responses') {
    return openai.responses(modelName);
  }

  // 使用 Chat Completions API 创建模型实例。
  // 这个分支用于对照两种底层请求协议的差异。
  if (wireApi === 'chat') {
    return openai.chat(modelName);
  }

  // 环境变量值不在支持范围内时，明确告诉使用者正确选项。
  throw new Error('OPENAI_WIRE_API 只能设置为 responses 或 chat。');
}

/**
 * 统一运行一个实验，并处理实验过程中的异常。
 *
 * name 是终端输出中显示的实验名称。
 * experiment 是真正执行实验的异步函数。
 */
export async function runExperiment(
  name: string,
  experiment: () => Promise<void>,
): Promise<void> {
  // 在每个实验开始前输出标题，方便区分终端日志。
  console.log(`\n=== ${name} ===`);

  try {
    // 等待实验函数执行完成。
    await experiment();
  } catch (error) {
    printExperimentError(error);

    // 设置进程退出码，让脚本执行失败能够被命令行和自动化工具识别。
    // 不立即调用 process.exit，保证 Node.js 有机会完成必要的清理工作。
    process.exitCode = 1;
  }
}

type ErrorWithDetails = Error & {
  cause?: unknown;
  errors?: unknown[];
  lastError?: unknown;
  url?: unknown;
  statusCode?: unknown;
  code?: unknown;
};

/**
 * 输出 AI SDK 重试错误中被包裹的请求地址和底层原因。
 *
 * RetryError 会把最后一次 APICallError 放在 errors 和 lastError 中。
 * 只打印最外层 message 时，网络错误可能会变成一个没有原因的冒号，
 * 让人无法判断是配置、DNS、TLS 还是接口返回了错误。
 */
function printExperimentError(error: unknown): void {
  const message = error instanceof Error ? error.message.trim() : String(error);
  const details = collectErrorDetails(error);

  console.error(`实验失败：${message || '未知错误'}`);

  if (details.url) {
    console.error(`请求地址：${details.url}`);
  }

  if (details.statusCode) {
    console.error(`HTTP 状态：${details.statusCode}`);
  }

  if (details.cause) {
    console.error(`底层原因：${details.cause}${details.code ? ` (${details.code})` : ''}`);
  } else if (message.includes('Cannot connect to API')) {
    console.error('底层原因：接口未返回具体网络原因，可能是 DNS、TLS 或连接被中途关闭。');
  }

  if (message.includes('Cannot connect to API')) {
    console.error('建议：先确认当前 WSL 可以访问请求地址，再重新执行 ./run.sh 01。');
  }
}

function collectErrorDetails(error: unknown): {
  url?: string;
  statusCode?: string;
  cause?: string;
  code?: string;
} {
  const queue: unknown[] = [error];
  const visited = new Set<object>();
  let url: string | undefined;
  let statusCode: string | undefined;
  let cause: string | undefined;
  let code: string | undefined;

  while (queue.length > 0) {
    const current = queue.shift();

    if (!(current instanceof Error)) {
      continue;
    }

    if (visited.has(current)) {
      continue;
    }
    visited.add(current);

    const details = current as ErrorWithDetails;
    const currentMessage = current.message.trim();

    if (!url && typeof details.url === 'string') {
      url = redactUrl(details.url);
    }

    if (!statusCode && details.statusCode != null) {
      statusCode = String(details.statusCode);
    }

    if (!code && typeof details.code === 'string') {
      code = details.code;
    }

    if (
      !cause &&
      current !== error &&
      currentMessage &&
      !currentMessage.startsWith('Cannot connect to API:')
    ) {
      cause = currentMessage;
    }

    if (details.cause) {
      queue.push(details.cause);
    }
    if (Array.isArray(details.errors)) {
      queue.push(...details.errors);
    }
    if (details.lastError) {
      queue.push(details.lastError);
    }
  }

  return { url, statusCode, cause, code };
}

function redactUrl(value: string): string {
  try {
    const url = new URL(value);
    url.search = '';
    url.username = '';
    url.password = '';
    return url.toString();
  } catch {
    return value.replace(/[?].*$/, '');
  }
}

/**
 * 运行一个预期会失败的实验。
 *
 * 错误处理本身也需要被验证。这个辅助函数把“捕获到预期错误”视为成功，
 * 避免故意制造的错误让整个实验脚本看起来像运行失败。
 */
export async function runExpectedFailure(
  name: string,
  experiment: () => Promise<void>,
): Promise<void> {
  console.log(`\n=== ${name} ===`);

  try {
    await experiment();
    console.error('实验没有失败，未观察到预期的错误。');
    process.exitCode = 1;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.log('已捕获预期错误：');
    console.log(message);
  }
}

/**
 * 打印 generateText 返回的 Token 用量。
 *
 * usage 数据由 Provider 返回，某些 OpenAI 兼容服务可能不提供完整字段，
 * 所以下面使用 ?? 显示“未知”，避免空值直接输出造成误解。
 */
export function printUsage(
  // Pick 类型用于从结果对象中提取 usage 字段，避免传入其他不相关的字段。
  result: Pick<GenerateTextResult<any, any, any>, 'usage'>,
): void {
  // 从结果对象中取出用量信息。
  const { usage } = result;

  // 按输入、输出、总计的顺序输出 Token 用量。
  console.log('\nToken 用量');
  console.log(`输入：${usage.inputTokens ?? '未知'}`);
  console.log(`输出：${usage.outputTokens ?? '未知'}`);
  console.log(`总计：${usage.totalTokens ?? '未知'}`);
}

/**
 * 文件作用
 *
 * shared.ts 是 generate-text 实验目录中的公共辅助模块。
 * 它不负责具体的 generateText 实验，而是集中处理所有实验都会重复使用的逻辑。
 *
 * 具体职责包括以下三项。
 *
 * 1. createModel 读取环境变量并创建 Provider 对应的模型实例。
 * 2. runExperiment 统一输出实验标题和处理异常。
 * 3. printUsage 统一打印模型返回的 Token 用量。
 *
 * 这样每个实验文件只需要关注自己的学习目标，例如 prompt、system、messages
 * 或 result 字段，而不需要重复编写 Provider 配置、错误处理和日志代码。
 */
