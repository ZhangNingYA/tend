# Tend learning assistant

第 08 篇配套项目：https://www.fulafu.com/ai-agent/langchain-08-project/

Node.js >= 22.18，独立目录运行，与 Tend 网站依赖分离。

```sh
npm ci
npm run check
npm test
```

离线测试调用真实 createAgent / tool / Store，模型使用 FakeToolCallingModel。
测试不访问模型服务、不上传 LangSmith；成功输出十项 PASS。

真实模型（会产生 API 费用）：复制 `.env.example` 为 `.env`，填写 OPENAI_API_KEY 和支持工具调用的 OPENAI_MODEL，然后：

```sh
npm start -- "建索引后新增记录为何变慢？"
```

本项目仍使用第 06 篇的三维演示向量，适用于这里的索引笔记夹具。真实知识库应替换成经评估的 embedding / retriever，并保留检索前的用户过滤。联网路径未在课程制作时执行。

LangSmith：先按官方文档创建 agent，填写 LANGSMITH_AGENT_ID、LANGSMITH_AGENT_ENVIRONMENT、LANGSMITH_API_KEY，并设 LANGSMITH_TRACING=true。非默认区域或多工作区账户还需对应 endpoint / workspace。一次性命令会等待 tracing callbacks 完成。

```sh
npm run evaluate
```

此命令会向 LangSmith 新建三行数据集并运行真实模型实验，每次创建新数据集。自动评分只比较 status 和 citations；内容是否由证据支持需人工核查。

- `src/assistant.ts`：输入 → 偏好 → Agent / 检索 → 结构与业务校验 → 预览。
- `src/offline.ts`：十项离线验收。
- `src/runtime.ts`：真实模型与演示用户上下文。
- `src/live.ts`：单次运行，等待追踪完成。
- `src/evaluate.ts`：上传数据集、运行实验、规则评分。

这是一轮请求的可运行核心，不含登录系统、HTTP 服务、持久化部署或写入计划。trustedUserId 在服务端接入时必须来自认证结果；示例固定值只用于本地实验。没有注册保存工具；测试检查预览前后偏好数据不变。来源存在不等于语义正确。结构化错误立即抛出，调用方决定重试或显示错误。
