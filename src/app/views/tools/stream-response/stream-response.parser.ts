export interface StreamParseError {
  lineNumber: number;
  payload: string;
  message: string;
}

export type StreamEventKind = 'answer' | 'tool' | 'usage' | 'lifecycle' | 'unknown';
export type StreamEventPhase = 'start' | 'delta' | 'snapshot' | 'end' | 'event';

export interface StreamTokenUsage {
  promptTokens?: number;
  completionTokens?: number;
  totalTokens?: number;
  cachedTokens?: number;
  answerWordCount?: number;
}

export interface StreamEvent {
  sequence: number;
  lineNumber: number;
  type: string;
  kind: StreamEventKind;
  phase: StreamEventPhase;
  text: string;
  timestamp?: string;
  timestampMs?: number;
  messageId?: string;
  runId?: string;
  toolCallId?: string;
  name?: string;
  role?: string;
  isLast: boolean;
  metadata?: Record<string, unknown>;
  usage?: StreamTokenUsage;
  raw: Record<string, unknown>;
}

export interface StreamParseResult {
  events: StreamEvent[];
  errors: StreamParseError[];
  ignoredCount: number;
}

export interface StreamAnswerSummary {
  events: StreamEvent[];
  deltaEvents: StreamEvent[];
  deltaText: string;
  finalText: string;
  isComplete: boolean;
  messageId?: string;
  runId?: string;
  finalEvent?: StreamEvent;
}

interface PendingData {
  lineNumber: number;
  chunks: string[];
}

interface NormalizedEventData {
  kind: StreamEventKind;
  phase: StreamEventPhase;
  text: string;
  isLast: boolean;
  usage?: StreamTokenUsage;
}

export function parseStreamResponse(input: string): StreamParseResult {
  const events: StreamEvent[] = [];
  const errors: StreamParseError[] = [];
  let ignoredCount = 0;
  let pendingData: PendingData | undefined;

  const parsePayload = (payload: string, lineNumber: number): void => {
    const normalizedPayload = payload.trim();

    if (!normalizedPayload || normalizedPayload === '[DONE]') {
      ignoredCount += 1;
      return;
    }

    try {
      const parsed: unknown = JSON.parse(normalizedPayload);
      const raw = asRecord(parsed);

      if (!raw) {
        errors.push({ lineNumber, payload: normalizedPayload, message: '事件内容不是 JSON 对象' });
        return;
      }

      events.push(toStreamEvent(raw, events.length + 1, lineNumber));
    } catch (error: unknown) {
      errors.push({
        lineNumber,
        payload: normalizedPayload,
        message: error instanceof Error ? error.message : 'JSON 解析失败',
      });
    }
  };

  const flushPendingData = (): void => {
    if (!pendingData) return;
    parsePayload(pendingData.chunks.join('\n'), pendingData.lineNumber);
    pendingData = undefined;
  };

  const lines = input.replace(/^\uFEFF/, '').split(/\r?\n/);

  lines.forEach((line, index) => {
    const lineNumber = index + 1;
    const trimmedLine = line.trim();

    if (!trimmedLine) {
      flushPendingData();
      return;
    }

    if (trimmedLine.startsWith('data:')) {
      const chunk = trimmedLine.slice(5).trimStart();
      pendingData ??= { lineNumber, chunks: [] };
      pendingData.chunks.push(chunk);
      return;
    }

    if (trimmedLine.startsWith(':') || trimmedLine.startsWith('event:') || trimmedLine.startsWith('id:') || trimmedLine.startsWith('retry:')) {
      ignoredCount += 1;
      return;
    }

    flushPendingData();
    parsePayload(trimmedLine, lineNumber);
  });

  flushPendingData();

  return { events, errors, ignoredCount };
}

export function summarizeStreamAnswer(events: StreamEvent[]): StreamAnswerSummary {
  const answerEvents = events.filter((event) => event.kind === 'answer');
  const targetEvent = answerEvents.at(-1);

  if (!targetEvent) {
    return {
      events: [],
      deltaEvents: [],
      deltaText: '',
      finalText: '',
      isComplete: false,
    };
  }

  const targetEvents = answerEvents.filter((event) => belongsToSameAnswer(event, targetEvent));
  const deltaEvents = targetEvents.filter((event) => event.phase === 'delta' && event.text);
  const deltaText = deltaEvents.map((event) => event.text).join('');
  const snapshot = [...targetEvents].reverse().find((event) => event.phase === 'snapshot' && event.text);
  const finalEvent = snapshot ?? deltaEvents.at(-1);
  const isComplete = targetEvents.some((event) => event.phase === 'end' || event.phase === 'snapshot');

  return {
    events: targetEvents,
    deltaEvents,
    deltaText,
    finalText: snapshot?.text ?? deltaText,
    isComplete,
    ...(targetEvent.messageId ? { messageId: targetEvent.messageId } : {}),
    ...(targetEvent.runId ? { runId: targetEvent.runId } : {}),
    ...(finalEvent ? { finalEvent } : {}),
  };
}

function toStreamEvent(raw: Record<string, unknown>, sequence: number, lineNumber: number): StreamEvent {
  const type = asString(raw['type']) ?? 'UNKNOWN';
  const message = asRecord(raw['message']);
  const metadata = asRecord(message?.['metadata']);
  const timestamp = asString(message?.['timestamp']) ?? asString(raw['timestamp']);
  const timestampMs = timestamp ? parseTimestamp(timestamp) : undefined;
  const messageId = asString(raw['messageId']) ?? asString(message?.['id']);
  const normalized = normalizeEvent(raw, message, metadata, type);

  return {
    sequence,
    lineNumber,
    type,
    kind: normalized.kind,
    phase: normalized.phase,
    text: normalized.text,
    ...(timestamp ? { timestamp } : {}),
    ...(timestampMs === undefined ? {} : { timestampMs }),
    ...(messageId ? { messageId } : {}),
    ...(asString(raw['runId']) ? { runId: asString(raw['runId']) } : {}),
    ...(asString(raw['toolCallId']) ? { toolCallId: asString(raw['toolCallId']) } : {}),
    ...(asString(message?.['name']) ? { name: asString(message?.['name']) } : {}),
    ...((asString(message?.['role']) ?? asString(raw['role'])) ? { role: asString(message?.['role']) ?? asString(raw['role']) } : {}),
    isLast: normalized.isLast,
    ...(metadata ? { metadata } : {}),
    ...(normalized.usage ? { usage: normalized.usage } : {}),
    raw,
  };
}

function normalizeEvent(
  raw: Record<string, unknown>,
  message: Record<string, unknown> | undefined,
  metadata: Record<string, unknown> | undefined,
  type: string,
): NormalizedEventData {
  const messageText = extractText(message?.['content']);
  const usage = normalizeTokenUsage(asRecord(metadata?.['usage']));

  switch (type) {
    case 'REASONING':
      return { kind: 'answer', phase: 'delta', text: messageText, isLast: raw['isLast'] === true, ...(usage ? { usage } : {}) };
    case 'AGENT_RESULT':
      return { kind: 'answer', phase: 'snapshot', text: messageText, isLast: true, ...(usage ? { usage } : {}) };
    case 'TEXT_MESSAGE_START':
      return { kind: 'answer', phase: 'start', text: '', isLast: false };
    case 'TEXT_MESSAGE_CONTENT':
      return { kind: 'answer', phase: 'delta', text: asText(raw['delta']), isLast: false };
    case 'TEXT_MESSAGE_END':
      return { kind: 'answer', phase: 'end', text: '', isLast: true };
    case 'TOOL_CALL_START':
      return { kind: 'tool', phase: 'start', text: '', isLast: false };
    case 'TOOL_CALL_ARGS':
      return { kind: 'tool', phase: 'delta', text: '', isLast: false };
    case 'TOOL_CALL_RESULT':
      return { kind: 'tool', phase: 'snapshot', text: '', isLast: false };
    case 'TOOL_CALL_END':
      return { kind: 'tool', phase: 'end', text: '', isLast: false };
    case 'RUN_STARTED':
      return { kind: 'lifecycle', phase: 'start', text: '', isLast: false };
    case 'RUN_FINISHED':
    case 'RUN_ERROR':
      return { kind: 'lifecycle', phase: 'end', text: '', isLast: true };
    case 'CUSTOM': {
      const customUsage = asString(raw['name']) === 'agentscope.token_usage' ? normalizeTokenUsage(asRecord(raw['value'])) : undefined;
      return customUsage
        ? { kind: 'usage', phase: 'snapshot', text: '', isLast: false, usage: customUsage }
        : { kind: 'unknown', phase: 'event', text: '', isLast: false };
    }
    default:
      if (messageText) {
        return {
          kind: 'answer',
          phase: raw['isLast'] === true ? 'snapshot' : 'delta',
          text: messageText,
          isLast: raw['isLast'] === true,
          ...(usage ? { usage } : {}),
        };
      }
      return { kind: 'unknown', phase: 'event', text: '', isLast: raw['isLast'] === true };
  }
}

function normalizeTokenUsage(usage: Record<string, unknown> | undefined): StreamTokenUsage | undefined {
  if (!usage) return undefined;

  const promptTokens = asNumber(usage['promptTokens']) ?? asNumber(usage['inputTokens']);
  const completionTokens = asNumber(usage['completionTokens']) ?? asNumber(usage['outputTokens']);
  const explicitTotal = asNumber(usage['totalTokens']);
  const totalTokens = explicitTotal ?? (promptTokens !== undefined && completionTokens !== undefined ? promptTokens + completionTokens : undefined);
  const cachedTokens = asNumber(usage['cachedTokens']);
  const answerWordCount = asNumber(usage['answerWordCount']);

  if ([promptTokens, completionTokens, totalTokens, cachedTokens, answerWordCount].every((value) => value === undefined)) return undefined;

  return {
    ...(promptTokens === undefined ? {} : { promptTokens }),
    ...(completionTokens === undefined ? {} : { completionTokens }),
    ...(totalTokens === undefined ? {} : { totalTokens }),
    ...(cachedTokens === undefined ? {} : { cachedTokens }),
    ...(answerWordCount === undefined ? {} : { answerWordCount }),
  };
}

function belongsToSameAnswer(event: StreamEvent, target: StreamEvent): boolean {
  if (target.runId && event.runId !== target.runId) return false;
  if (target.messageId && event.messageId !== target.messageId) return false;
  return true;
}

function extractText(content: unknown): string {
  if (typeof content === 'string') return content;
  if (!Array.isArray(content)) return '';

  return content
    .map((part: unknown) => {
      if (typeof part === 'string') return part;
      return asString(asRecord(part)?.['text']) ?? '';
    })
    .join('');
}

function parseTimestamp(timestamp: string): number | undefined {
  const normalized = timestamp.includes('T') ? timestamp : timestamp.replace(' ', 'T');
  const value = Date.parse(normalized);
  return Number.isNaN(value) ? undefined : value;
}

function asRecord(value: unknown): Record<string, unknown> | undefined {
  return typeof value === 'object' && value !== null && !Array.isArray(value) ? (value as Record<string, unknown>) : undefined;
}

function asString(value: unknown): string | undefined {
  return typeof value === 'string' && value.length > 0 ? value : undefined;
}

function asText(value: unknown): string {
  return typeof value === 'string' ? value : '';
}

function asNumber(value: unknown): number | undefined {
  return typeof value === 'number' && Number.isFinite(value) ? value : undefined;
}
