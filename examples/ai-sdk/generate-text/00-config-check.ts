// 导入 shared.ts 会自动加载项目根目录的 .env。
// 这里不需要再次调用 dotenv，避免重复输出环境变量加载信息。
/**
 * 实验目标
 *
 * 在发起模型请求前，确认 API Key、Base URL、模型名称和 API 协议已经配置。
 * 这个文件不会调用模型，因此适合第一次配置项目时优先运行。
 *
 * 观察重点
 *
 * API Key 只显示是否存在，实际密钥不会打印到终端。
 */
import './shared.js';

/**
 * 这个检查不调用模型，只确认运行实验所需的环境变量是否存在。
 * 第一次配置时可以先运行它，避免把配置问题误认为模型调用问题。
 */
const apiKey = process.env.OPENAI_API_KEY;
const modelName = process.env.OPENAI_MODEL ?? 'gpt-4o-mini';
const baseURL = process.env.OPENAI_BASE_URL ?? 'OpenAI 默认地址';
const wireApi = process.env.OPENAI_WIRE_API ?? 'responses';

console.log('generateText 实验配置');
console.log(`API Key：${apiKey ? '已配置' : '未配置'}`);
console.log(`模型：${modelName}`);
console.log(`Base URL：${baseURL}`);
console.log(`Wire API：${wireApi}`);

if (!apiKey) {
  console.error('\n请先创建 .env，并设置 OPENAI_API_KEY。');
  process.exitCode = 1;
} else if (!['responses', 'chat'].includes(wireApi)) {
  console.error('\nOPENAI_WIRE_API 只能设置为 responses 或 chat。');
  process.exitCode = 1;
} else {
  console.log('\n配置检查通过，可以运行其他实验。');
}
