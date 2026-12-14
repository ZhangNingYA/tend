# AI SDK 实验目录

AI SDK 笔记和实验作为 Tend 的独立模块存在。笔记位于 `src/content/ai-sdk-notes/`，页面位于 `src/pages/ai-sdk/`，不会进入 Tend 现有 AI Agent 文章集合。

## 配置

```bash
cp .env.example .env
```

填写 `OPENAI_API_KEY`。当前实验默认使用 `gpt-6-luna` 和 Responses API，兼容服务需要设置 `OPENAI_BASE_URL`。

## 运行

```bash
npm run example:generate-text:check
npm run example:generate-text:basic
./examples/ai-sdk/run.sh stream-text 01
./examples/ai-sdk/run.sh structured-output 01
./examples/ai-sdk/run.sh tool-calling 01
./examples/ai-sdk/run.sh tool-calling 04
```

WSL 中使用 Bash 统一启动器：

```bash
./examples/ai-sdk/run.sh generate-text 01
./examples/ai-sdk/run.sh stream-text 06
./examples/ai-sdk/run.sh structured-output 01
./examples/ai-sdk/run.sh tool-calling 04
```

进入某个实验目录后，也可以直接运行该目录的启动器：

```bash
cd examples/ai-sdk/generate-text
./run.sh 01
```

`run.ps1` 继续保留给 Windows PowerShell。WSL 中优先使用 `./run.sh`。

直接运行文件：

```bash
npx tsx examples/ai-sdk/generate-text/01-basic.ts
```

实验共享根目录 `.env`，不会把密钥写进源码。

## 分组

| 目录 | 内容 |
|---|---|
| `generate-text/` | 完整文本生成、参数、结果和错误 |
| `stream-text/` | 文本流、事件、回调、取消和 HTTP Response |
| `structured-output/` | `Output.object`、Zod schema 和业务校验 |
| `tool-calling/` | 工具定义、生命周期、错误和 Agent Loop |

## 检查

```bash
npm run example:ai-sdk:check
npm run build
```
