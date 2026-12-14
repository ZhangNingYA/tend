# 工具调用实验

这些实验使用 `tool` 定义工具，并用 `generateText` 观察模型选择工具、生成参数、执行函数、接收结果和继续回答的过程。

## 运行

```powershell
Set-Location examples/ai-sdk/tool-calling
.\run.ps1 00
.\run.ps1 01
.\run.ps1 02
.\run.ps1 03
.\run.ps1 04
```

## 文件顺序

- `00-config-check.ts` 检查模型配置。
- `01-basic-tool.ts` 完成一次基础工具调用。
- `02-tool-events.ts` 记录工具执行开始和结束。
- `03-tool-error.ts` 观察工具执行失败后的结果。
- `04-multi-step-agent.ts` 使用两个工具完成读取、更新和总结的多步骤 Agent Loop。
- `shared.ts` 复用 Provider 配置。

工具调用通常包含多个步骤。第一步由模型生成工具调用，应用执行工具，后续步骤把工具结果重新交给模型。`stopWhen: isStepCount(3)` 为实验设置了明确的循环上限。

`04` 由应用显式编排三次调用，分别完成读取、更新和总结。工具之间共享一份内存任务数据，
方便观察状态如何从读取结果流向更新操作。当前兼容接口把两个不同工具放进同一个 Responses
多步骤上下文时可能返回 `Bad Gateway`，这个实验把每个工具放在独立调用中，仍然保留完整的
Agent Loop 观察路径。
