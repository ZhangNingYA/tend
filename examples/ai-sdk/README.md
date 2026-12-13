# AI SDK 实验目录

这里保存 AI SDK 的可运行 TypeScript 实验，概念笔记位于 `src/content/ai-sdk/`。

## 首次配置

在 Tend 项目根目录创建环境变量文件：

```bash
cp .env.example .env
```

填写 `OPENAI_API_KEY`。当前实验默认使用 `gpt-6-luna` 和 Responses API，兼容服务需要设置 `OPENAI_BASE_URL`。

## 运行实验

检查配置时不会调用模型：

```bash
npm run example:generate-text:check
```

运行单个实验：

```bash
npm run example:generate-text:basic
npm run example:stream-text:basic
npm run example:structured-output:basic
npm run example:tool-calling:basic
npm run example:tool-calling:agent
```

也可以直接运行 TypeScript 文件：

```bash
npx tsx examples/ai-sdk/generate-text/01-basic.ts
```

在 WSL 中可以使用统一的 shell 启动器：

```bash
./examples/ai-sdk/run.sh generate-text 01
./examples/ai-sdk/run.sh stream-text 06
./examples/ai-sdk/run.sh structured-output 01
./examples/ai-sdk/run.sh tool-calling 04
```

每个实验目录包含自己的 README 和编号文件。实验共享 Tend 根目录的 `.env`，不会把密钥写入源码。

## 实验分组

| 目录 | 内容 |
|---|---|
| `generate-text/` | 完整文本生成、参数、结果和错误 |
| `stream-text/` | 文本流、事件、回调、取消和 HTTP Response |
| `structured-output/` | `Output.object`、Zod schema 和业务校验 |
| `tool-calling/` | 工具定义、生命周期、错误和 Agent Loop |

## 验证

```bash
npx tsc --noEmit
npm run build
```

需要真实模型输出的实验会消耗 Provider 配额。错误、超时和取消实验会主动制造预期异常。