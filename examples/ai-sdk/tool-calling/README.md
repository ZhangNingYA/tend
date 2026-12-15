# 工具调用实验

这些实验使用 `tool` 定义工具，并用 `generateText` 观察模型选择工具、生成参数、执行函数、接收结果和继续回答的过程。

## 运行

```bash
cd examples/ai-sdk/tool-calling
./run.sh 00
./run.sh 01
./run.sh 02
./run.sh 03
./run.sh 04
```

## 01 · 追踪回答里的「第 7 页」

在 `examples/ai-sdk/tool-calling` 目录运行下面的命令。每条命令都会实际调用模型，任务表保存在本地。

```bash
./run.sh 01                    # 在工具返回值和最终回答里找「第 7 页」
QUERY_ONLY=1 ./run.sh 01       # 只跑第一步，确认本地查询已经完成
TASK_ID=task-002 ./run.sh 01   # 换成报销任务，核对发票数量和房间号
TASK_ID=task-999 ./run.sh 01   # 观察 found: false 时模型如何回答
```

`01` 默认允许两个模型步骤。第一步由模型提取任务编号，SDK 校验参数并在本地执行 `getTask`。第二步把查询结果交给模型生成回答。`QUERY_ONLY=1` 把上限调到一步，方便对照。

## 文件顺序

- `00-config-check.ts` 检查模型配置。
- `01-basic-tool.ts` 对照只查询和查询后回答，观察参数和返回值。
- `02-tool-events.ts` 记录工具执行开始和结束。
- `03-tool-error.ts` 观察工具执行失败后的结果。
- `04-multi-step-agent.ts` 使用两个工具完成读取、更新和总结的多步骤 Agent Loop。
- `shared.ts` 复用 Provider 配置。

`02` 和 `03` 使用 `stopWhen: isStepCount(3)`，最多运行三个模型步骤。

`04` 由应用显式编排三次调用，分别完成读取、更新和总结。工具之间共享一份内存任务数据，
方便观察状态如何从读取结果流向更新操作。当前兼容接口把两个不同工具放进同一个 Responses
多步骤上下文时可能返回 `Bad Gateway`，这个实验把每个工具放在独立调用中，仍然保留完整的
Agent Loop 观察路径。
