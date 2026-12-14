# `generateText()` 实验

这些脚本放在 `examples/ai-sdk/generate-text/`，与 `src/content/notes/` 中的概念笔记分开。笔记负责解释概念，实验负责保留可以反复运行的最小代码。

## 第一次运行

在仓库根目录复制环境变量模板，并填入可以访问 OpenAI 或 OpenAI 兼容接口的 Key。使用 Responses API 时，把 `OPENAI_WIRE_API` 设置为 `responses`。

```bash
cp .env.example .env
```

先检查配置，不会发起模型请求。

```bash
npm run example:generate-text:check
```

## 运行实验

```bash
npm run example:generate-text:basic
./examples/ai-sdk/run.sh generate-text settings
./examples/ai-sdk/run.sh generate-text messages
./examples/ai-sdk/run.sh generate-text result
```

每个文件只观察一个重点。可以修改 prompt 后重新运行，比较输入、参数和输出之间的关系。

## 最短启动方式

进入实验目录后，不需要记忆完整文件名，也不需要每次输入很长的 `npm run` 命令。

```bash
cd examples/ai-sdk/generate-text
./run.sh 01
```

编号和实验的对应关系如下。

| 命令 | 实验 |
|---|---|
| `./run.sh 00` | 配置检查 |
| `./run.sh 01` | 基础文本生成 |
| `./run.sh 02` | system 与生成参数 |
| `./run.sh 03` | 多轮 messages |
| `./run.sh 04` | 返回结果详情 |
| `./run.sh 05` | prompt 与 messages 对照 |
| `./run.sh 06` | temperature 对照 |
| `./run.sh 07` | 输出长度限制 |
| `./run.sh 08` | finishReason |
| `./run.sh 09` | 错误处理 |
| `./run.sh 10` | 重试 |
| `./run.sh 11` | 超时和取消 |
| `./run.sh 12` | Provider 专属参数 |

也可以使用名称，例如：

```bash
./run.sh basic
./run.sh messages
./run.sh retry
```

如果当前目录是项目根目录，可以使用根目录快捷入口。

```bash
./run.sh 01
```

快捷入口最终仍然执行项目本地的 `tsx`，不会安装全局依赖。

## 文件顺序

- `00-config-check.ts` 检查环境变量，不调用模型。
- `01-basic.ts` 观察最小的 `model + prompt` 调用。
- `02-system-and-settings.ts` 观察 `system`、`temperature` 和 `maxOutputTokens`。
- `03-messages.ts` 观察多轮上下文的 `messages` 写法。
- `04-result-details.ts` 观察文本之外的完成原因、模型信息、步骤数和 token 用量。
- `05-prompt-vs-messages.ts` 用同一个任务对照 `prompt` 和 `messages`。
- `06-temperature-comparison.ts` 固定任务，只比较不同 `temperature`。
- `07-output-limit.ts` 比较不同 `maxOutputTokens` 对文本长度和完成原因的影响。
- `08-finish-reason.ts` 观察正常完成和长度限制时的 `finishReason`。
- `09-error-handling.ts` 使用不存在的模型，练习捕获 Provider 错误。
- `10-retry.ts` 使用不可用端口，观察 `maxRetries` 和底层请求次数。
- `11-abort-and-timeout.ts` 分别验证超时和 `AbortController` 主动取消。
- `12-provider-options.ts` 观察 OpenAI Responses API 的 Provider 专属参数。
- `shared.ts` 集中处理 Provider 配置、异常输出和重复的用量打印逻辑。

示例文件虽然使用 TypeScript 编写，但本地模块导入使用 `.js` 扩展名。这是 ESM 项目中面向编译结果的写法。TypeScript 会把 `./shared.js` 解析到源码文件 `shared.ts`，使用 `tsx` 直接运行时也能完成这个映射。这样源码经过编译后，导入路径仍然可以被 Node.js 直接识别。

## 进阶实验命令

下面的命令都从项目根目录执行。

```bash
./examples/ai-sdk/run.sh generate-text input
./examples/ai-sdk/run.sh generate-text temperature
./examples/ai-sdk/run.sh generate-text limit
./examples/ai-sdk/run.sh generate-text finish
./examples/ai-sdk/run.sh generate-text error
./examples/ai-sdk/run.sh generate-text retry
./examples/ai-sdk/run.sh generate-text control
./examples/ai-sdk/run.sh generate-text provider
```

也可以进入本目录直接运行单个文件。`shared.ts` 会按绝对路径加载项目根目录的 `.env`，因此当前目录不影响配置读取。

```bash
cd examples/ai-sdk/generate-text
npx tsx 05-prompt-vs-messages.ts
```

## 哪些实验会故意失败

`09-error-handling.ts`、`10-retry.ts` 和 `11-abort-and-timeout.ts` 会主动制造错误、连接失败或取消请求。它们使用 `runExpectedFailure` 捕获预期错误，因此脚本在完成观察后仍然会正常结束。

这类实验的学习目标是观察错误对象和调用行为。正常业务代码应该根据错误类型记录日志、向用户提示，或决定是否重试。

## 每个实验的验证顺序

新增或修改实验后，按下面的顺序验证。

```bash
npx tsc --noEmit
npx tsx examples/ai-sdk/generate-text/实验文件.ts
npm run build
```

第一步检查 TypeScript 类型，第二步真实调用模型或观察预期错误，第三步确认 Astro 笔记站点仍能构建。
