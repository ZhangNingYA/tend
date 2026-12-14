# `streamText()` 实验

这些文件和 `generate-text/` 共用 Provider 配置。区别在于 `streamText` 返回一个可以持续消费的流。

## 最短启动方式

```powershell
Set-Location examples/ai-sdk/stream-text
.\run.ps1 00
.\run.ps1 01
```

也可以使用项目根目录入口：

```powershell
Set-Location D:\bd
.\stream.ps1 01
```

## 文件顺序

- `00-config-check.ts` 复用配置检查，不调用模型。
- `01-basic-stream.ts` 使用 `textStream` 逐段输出文本。
- `02-stream-events.ts` 使用 `stream` 观察完整事件。
- `03-stream-callbacks.ts` 记录开始、片段、错误和结束回调。
- `04-stream-abort.ts` 验证超时和主动取消。
- `05-response-conversion.ts` 把流转换为标准 Web Response。
- `06-tool-events.ts` 观察流式工具调用事件。
- `shared.ts` 复用模型创建和流式汇总输出。

## 直接运行

进入本目录后，可以直接使用 `npx tsx`：

```powershell
npx tsx 01-basic-stream.ts
npx tsx 02-stream-events.ts
npx tsx 06-tool-events.ts
```

## 读取流式结果的关键点

```ts
const result = streamText({ model, prompt });

for await (const textDelta of result.textStream) {
  process.stdout.write(textDelta);
}

const finishReason = await result.finishReason;
const usage = await result.usage;
```

`textStream` 负责文本增量，`stream` 负责完整事件，`finishReason` 和 `usage` 需要等流结束后读取。
