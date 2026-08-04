import { parseStreamResponse, summarizeStreamAnswer } from './stream-response.parser';

describe('stream response parser', () => {
  it('keeps the existing message envelope behavior', () => {
    const input = [
      'data:{"type":"REASONING","message":{"id":"message-1","content":[{"type":"text","text":"你"}],"metadata":{},"timestamp":"2026-07-22 11:49:58.542"},"isLast":false,"messageId":"message-1"}',
      '',
      'data:{"type":"REASONING","message":{"id":"message-1","content":[{"type":"text","text":"好"}],"metadata":{},"timestamp":"2026-07-22 11:49:58.639"},"isLast":false,"messageId":"message-1"}',
      '',
      'data:{"type":"AGENT_RESULT","message":{"id":"message-1","content":[{"type":"text","text":"你好"}],"metadata":{"usage":{"promptTokens":12,"completionTokens":2,"totalTokens":14,"cachedTokens":4}},"timestamp":"2026-07-22 11:49:59.141"},"isLast":true,"messageId":"message-1"}',
    ].join('\n');

    const result = parseStreamResponse(input);
    const answer = summarizeStreamAnswer(result.events);

    expect(result.errors).toEqual([]);
    expect(answer.deltaText).toBe('你好');
    expect(answer.finalText).toBe('你好');
    expect(answer.isComplete).toBe(true);
    expect(answer.messageId).toBe('message-1');
    expect(answer.finalEvent?.usage).toEqual({
      promptTokens: 12,
      completionTokens: 2,
      totalTokens: 14,
      cachedTokens: 4,
    });
  });

  it('normalizes AgentScope text events without merging tool argument deltas', () => {
    const input = [
      'data:{"type":"TEXT_MESSAGE_START","threadId":"thread-1","runId":"run-1","messageId":"text","role":"assistant"}',
      '',
      'data:{"type":"TEXT_MESSAGE_CONTENT","threadId":"thread-1","runId":"run-1","messageId":"text","delta":"你"}',
      '',
      'data:{"type":"TOOL_CALL_ARGS","threadId":"thread-1","runId":"run-1","toolCallId":"call-1","delta":"{\\"query\\":"}',
      '',
      'data:{"type":"TEXT_MESSAGE_CONTENT","threadId":"thread-1","runId":"run-1","messageId":"text","delta":"好"}',
      '',
      'data:{"type":"TEXT_MESSAGE_END","threadId":"thread-1","runId":"run-1","messageId":"text"}',
      '',
      'data:{"type":"CUSTOM","threadId":"thread-1","runId":"run-1","name":"agentscope.token_usage","value":{"cachedTokens":4,"inputTokens":12,"outputTokens":2}}',
      '',
      ':ping',
      '',
      'data:{"type":"RUN_FINISHED","threadId":"thread-1","runId":"run-1"}',
    ].join('\n');

    const result = parseStreamResponse(input);
    const answer = summarizeStreamAnswer(result.events);
    const usageEvent = result.events.find((event) => event.kind === 'usage');
    const toolArgsEvent = result.events.find((event) => event.type === 'TOOL_CALL_ARGS');

    expect(result.errors).toEqual([]);
    expect(result.ignoredCount).toBe(1);
    expect(answer.deltaEvents.length).toBe(2);
    expect(answer.deltaText).toBe('你好');
    expect(answer.finalText).toBe('你好');
    expect(answer.isComplete).toBe(true);
    expect(answer.messageId).toBe('text');
    expect(answer.runId).toBe('run-1');
    expect(toolArgsEvent?.kind).toBe('tool');
    expect(toolArgsEvent?.text).toBe('');
    expect(usageEvent?.usage).toEqual({
      promptTokens: 12,
      completionTokens: 2,
      totalTokens: 14,
      cachedTokens: 4,
    });
  });

  it('keeps only the latest answer channel when multiple messages are pasted', () => {
    const input = [
      '{"type":"TEXT_MESSAGE_CONTENT","runId":"run-1","messageId":"first","delta":"旧回答"}',
      '{"type":"TEXT_MESSAGE_END","runId":"run-1","messageId":"first"}',
      '{"type":"TEXT_MESSAGE_CONTENT","runId":"run-2","messageId":"second","delta":"新回答"}',
      '{"type":"TEXT_MESSAGE_END","runId":"run-2","messageId":"second"}',
    ].join('\n');

    const answer = summarizeStreamAnswer(parseStreamResponse(input).events);

    expect(answer.finalText).toBe('新回答');
    expect(answer.messageId).toBe('second');
    expect(answer.runId).toBe('run-2');
  });

  it('continues parsing valid events around malformed data and protocol markers', () => {
    const input = [
      'event: message',
      'data:{"type":"TEXT_MESSAGE_CONTENT","messageId":"text","delta":"有效"}',
      '',
      'data:{broken}',
      '',
      'data:[DONE]',
    ].join('\n');

    const result = parseStreamResponse(input);

    expect(result.events.length).toBe(1);
    expect(result.errors.length).toBe(1);
    expect(result.errors[0].lineNumber).toBe(4);
    expect(result.ignoredCount).toBe(2);
  });
});
