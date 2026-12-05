import { createMiddleware, ToolMessage } from "langchain";

export class RetryableLookupError extends Error {}
export const reportLookupFailure = createMiddleware({
  name: "ReportLookupFailure",
  wrapToolCall: async (request, handler) => {
    try {
      return await handler(request);
    } catch (error) {
      if (error instanceof RetryableLookupError && request.toolCall.id) {
        return new ToolMessage({
          content: "查询暂时失败，可稍后重试；这不是查无结果。",
          tool_call_id: request.toolCall.id,
        });
      }
      throw error;
    }
  },
});
