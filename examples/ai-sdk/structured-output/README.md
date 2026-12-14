# 结构化输出实验

这些实验使用 `generateText` 的 `Output.object` 和 Zod schema，把模型输出从普通文本变成可以校验和访问的 TypeScript 对象。AI SDK v7 推荐这种写法。

## 运行

```powershell
Set-Location examples/ai-sdk/structured-output
.\run.ps1 00
.\run.ps1 01
.\run.ps1 02
.\run.ps1 03
```

## 文件顺序

- `00-config-check.ts` 检查环境变量。
- `01-basic-object.ts` 生成基础对象。
- `02-array-and-enum.ts` 生成数组和枚举字段。
- `03-schema-validation.ts` 在 schema 之后增加业务规则校验。
- `shared.ts` 复用 Provider 配置。

结构化输出需要同时理解两层校验。Zod schema 约束数据形状，业务校验决定数据是否适合进入具体业务流程。
