# Tend learning assistant · v2

第08篇 https://www.fulafu.com/ai-agent/langchain-08-project/

Node.js >=22.18，独立项目，与网站依赖分离。

```sh
npm ci
npm run check
npm test
```

12项离线验收使用真实createAgent、工具、Store，模型使用FakeToolCallingModel；不访问模型服务，不上传追踪。成功输出12项PASS。

复制 `.env.example` 为 `.env`，填写 OPENAI_API_KEY 与支持工具调用的 OPENAI_MODEL：

```sh
npm run chat
```

可输入问题、`/minutes 20` 或 `/quit`。同进程偏好可更新，重启回到默认15分钟；每次问答独立，没有多轮会话恢复。单次运行：

```sh
npm start -- "建索引后新增记录为何变慢？"
```

联网路径会产生API费用，课程制作时未调用真实模型。检索仍用第06篇同类三维演示向量；开启真实聊天模型不会自动替换成语义embedding。生产知识库应更换检索实现并保留用户过滤。

LangSmith追踪：先按官方文档创建Agent，配置 LANGSMITH_AGENT_ID、LANGSMITH_AGENT_ENVIRONMENT、LANGSMITH_API_KEY、LANGSMITH_TRACING=true。特殊区域/多工作区需对应 endpoint/workspace。

第一次显式创建评估集（写入LangSmith，不调用模型）：

```sh
npm run dataset:init
```

将打印的 LANGSMITH_DATASET_ID 写进 `.env`，后续固定复用。修改 STUDY_EXPERIMENT 来标识对照版本，再运行：

```sh
npm run evaluate
```

评估会调用真实模型，规则只比较status与citations。内容是否受到证据支持、复习动作是否可执行需要人工判断。缺少数据集ID时不会自动新建，避免实验悄悄更换样本。

- assistant.ts：输入→偏好→Agent/检索→业务校验→预览。
- session.ts / cli.ts：偏好设置与连续提问的终端入口。
- runtime.ts / live.ts：真实模型与单次调用。
- offline.ts：12项确定性验收。
- dataset.ts / evaluate.ts：固定数据集与实验。

这是可运行的本地终端应用，不含登录、HTTP服务、生产持久化或计划写入。用户ID是本地演示值，服务端接入必须来自认证结果。没有注册保存工具；重复业务写入需另接审批、幂等与数据库约束。来源存在不等于语义正确。
