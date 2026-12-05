# LangChain 问题驱动实验 · 01–07

课程 https://www.fulafu.com/ai-agent/langchain-course/

新手起步 https://www.fulafu.com/ai-agent/langchain-start/

解压后在含 package.json 的目录打开终端。使用 Node.js >= 22.18；第一份实验无需安装依赖：

```sh
node src/framework.test.ts
```

看到 `old parser: rejected B; adapters: A/B passed; timeout: propagated` 即成功。rejected 与 timeout 是预期案例，assert.throws / assert.rejects 验证它们被正确处理；未捕获的 AssertionError 才表示检查失败。

安装依赖需要网络，安装后章节实验无需模型账户。在本目录运行：

```sh
npm ci
npm run lesson -- 01
# 后续改为02到07，每次运行一章
npm run check
npm test
```

check 覆盖所有 TypeScript 文件；test 顺序运行9个离线实验，禁用追踪，不访问模型服务。

| 篇章 | 文件 | 核心观察 |
| --- | --- | --- |
| 01 | framework.test.ts | 旧格式失败、输入经过适配边界、超时传出 |
| 01 | model-boundary.ts | 导出的 LangChain 模型边界函数 |
| 02 | review.ts | JSON语法与schema、输入前置检查 |
| 02 | streaming.ts | pending/complete/failed状态 |
| 03 | agent.ts | 一次命中与查空重试的真实Agent循环 |
| 04 | approval.ts | 权限、审批、重复操作、冲突 |
| 04 | tool-errors.ts / model-selection.ts | 可组合的局部中间件 |
| 05 | memory.ts / context.ts | 线程、当前偏好、消息裁剪反例 |
| 06 | retrieval.ts | 实际切分、演示向量、证据生成与来源检查 |
| 07 | workflow.ts / specialist.ts | 条件路径、专家工具与协调者接线 |

真实实验需将 `.env.example` 复制为 `.env`，填写对应凭证与模型。以下路径会调用API，可能产生费用，本次课程制作未执行：

```sh
node --env-file=.env src/review.ts --live
node --env-file=.env src/streaming.ts --live
node --env-file=.env src/agent.ts --live
node --env-file=.env src/retrieval.ts --live
```

review需结构化输出能力，agent需工具调用，retrieval同时需要聊天与embedding模型。演示向量只识别例子词组，不能代替真实语义检索。用同一embedding模型处理片段与查询，并重新评估阈值。

所有代码均为教学案例，历史事实在正文有原始出处。模拟模型只验证数据流、控制流和边界，不证明模型回答质量。权限来自本地可信调用方；服务端接入时需要认证、持久化与业务并发控制。

PowerShell 若提示 npm.ps1 被策略阻止，可使用 npm.cmd ci、npm.cmd run lesson -- 01，无需修改系统策略。找不到 package.json 时检查当前目录；找不到依赖时先执行 npm ci。完整文件可直接运行，model-boundary、model-selection、tool-errors、specialist 仅导出函数，直接执行没有输出是正常的。
