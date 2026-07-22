export interface StreamParseError {
  lineNumber: number;
  payload: string;
  message: string;
}

export interface StreamEvent {
  sequence: number;
  lineNumber: number;
  type: string;
  text: string;
  timestamp?: string;
  timestampMs?: number;
  messageId?: string;
  name?: string;
  role?: string;
  isLast: boolean;
  metadata?: Record<string, unknown>;
  raw: Record<string, unknown>;
}

export interface StreamParseResult {
  events: StreamEvent[];
  errors: StreamParseError[];
  ignoredCount: number;
}

interface PendingData {
  lineNumber: number;
  chunks: string[];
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

function toStreamEvent(raw: Record<string, unknown>, sequence: number, lineNumber: number): StreamEvent {
  const message = asRecord(raw['message']);
  const timestamp = asString(message?.['timestamp']);
  const timestampMs = timestamp ? parseTimestamp(timestamp) : undefined;
  const messageId = asString(raw['messageId']) ?? asString(message?.['id']);

  return {
    sequence,
    lineNumber,
    type: asString(raw['type']) ?? 'UNKNOWN',
    text: extractText(message?.['content']),
    timestamp,
    ...(timestampMs === undefined ? {} : { timestampMs }),
    ...(messageId ? { messageId } : {}),
    ...(asString(message?.['name']) ? { name: asString(message?.['name']) } : {}),
    ...(asString(message?.['role']) ? { role: asString(message?.['role']) } : {}),
    isLast: raw['isLast'] === true,
    ...(asRecord(message?.['metadata']) ? { metadata: asRecord(message?.['metadata']) } : {}),
    raw,
  };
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
