export const courseLessons = [
  { slug: '01-framework', label: '01 框架', goal: '解释换供应商时，为什么业务代码不应该跟着改。', before: '能看懂函数、对象和字符串即可。', command: 'npm run lesson -- 01', result: 'A/B passed：两种响应通过同一个业务入口；预期超时也被验证。', focus: '先看 oldPage → adapterA / adapterB → makeReview，理解输入和返回值。', later: '组合函数的写法和模型类型可在第二遍看。' },
  { slug: '02-models', label: '02 模型', goal: '区分合法 JSON、字段合格和内容正确。', before: '第 01 篇：应用需要稳定的数据边界。', command: 'npm run lesson -- 02', result: 'empty input made 0 calls；文本流分别得到 complete 和 failed。', focus: '先操作字段实验，再沿 makeReview 的三行看一次请求。', later: '流式生成器的语法可以第二遍读，先理解预览与完整数据的区别。' },
  { slug: '03-agent-loop', label: '03 Agent', goal: '说清楚为什么查一次笔记，通常需要两次模型调用。', before: '第 02 篇：消息和参数校验。', command: 'npm run lesson -- 03', result: '一次查询对应 modelCalls: 2；查询两次对应 modelCalls: 3。', focus: '先点六步轨迹，再看 findNotes → createAgent → agent.invoke。', later: '测试模型的装配可以后读，先分清模型请求与程序执行。' },
  { slug: '04-middleware', label: '04 控制', goal: '区分有权限、用户批准和重复操作只写一次。', before: '第 03 篇：模型会提出工具请求。', command: 'npm run lesson -- 04', result: 'reject 的 saved 为 0，approve 为 1，重复操作仍为 1。', focus: '先看三道门和审批实验，再看暂停、恢复、保存次数。', later: '错误中间件和按任务选模型属于第二遍拓展。' },
  { slug: '05-memory', label: '05 记忆', goal: '判断一份数据该跟着会话，还是跟着用户。', before: '第 03–04 篇：消息状态与暂停的运行。', command: 'npm run lesson -- 05', result: '同线程/新线程/另一用户的消息数为 2/1/1；当前偏好从 15 改为 20。', focus: '先切换会话面板，再看 setPreference 与同一个 thread_id。', later: '消息裁剪的实现可以后读，先掌握保存与本轮发送的区别。' },
  { slug: '06-rag', label: '06 RAG', goal: '区分没有找到证据，与找到证据却答错。', before: '第 02–03 篇：生成函数与外部资料。', command: 'npm run lesson -- 06', result: '命中 db-1#1；无证据时 noEvidenceModelCalls 为 0。', focus: '先跟随 retrieve → answerQuestion → generate，再看分数如何计算。', later: '余弦公式和真实 embedding 配置可以第二遍看。' },
  { slug: '07-architecture', label: '07 架构', goal: '判断哪些下一步让模型选，哪些步骤必须由代码规定。', before: '第 03 与 06 篇：工具循环和证据。', command: 'npm run lesson -- 07', result: '有证据经过 verify；无证据去 clarify；伪造来源被拒绝。', focus: '先预测图的三条路径，再对照实际 path 输出。', later: '专家分工与 MCP 是拓展，不影响先跑通 workflow.ts。' },
  { slug: '08-project', label: '08 实战', goal: '沿一条错误回答找到故障层，再用固定案例验证改动。', before: '前七篇的首读目标；不必先完成所有联网实验。', command: 'npm test', result: '十二项 PASS；这是离线程序验收，不是模型准确率。', focus: '先运行测试、操作失败诊断面板，再沿请求的五步阅读。', later: '真实模型、LangSmith 账户与联网评估可在离线练习完成后配置。' },
] as const;
export const courseHref = (slug: string) => `/ai-agent/langchain-${slug}/`;
export const coursePages = [
  { slug: 'course', label: '课程总纲' },
  { slug: 'start', label: '起步' },
  ...courseLessons,
];
