import type {
  AnswerRecord,
  Clef,
  Difficulty,
  Note,
  SessionHistoryRecord,
  TrainingSession,
} from "./types";

export const HISTORY_STORAGE_KEY = "mnot_history";

function isNote(value: unknown): value is Note {
  if (typeof value !== "object" || value === null) return false;
  const note = value as Record<string, unknown>;
  return ["C", "D", "E", "F", "G", "A", "B"].includes(String(note.letter))
    && typeof note.octave === "number"
    && Number.isInteger(note.octave);
}

function isAnswerRecord(value: unknown): value is AnswerRecord {
  if (typeof value !== "object" || value === null) return false;
  const answer = value as Record<string, unknown>;
  return isNote(answer.note)
    && typeof answer.elapsedMs === "number"
    && Number.isFinite(answer.elapsedMs)
    && answer.elapsedMs >= 0;
}

function isHistoryRecord(value: unknown): value is SessionHistoryRecord {
  if (typeof value !== "object" || value === null) return false;
  const record = value as Record<string, unknown>;
  const clef: Clef | null = record.clef === "treble" || record.clef === "bass" ? record.clef : null;
  const difficulty: Difficulty | null = record.difficulty === 1 || record.difficulty === 2 || record.difficulty === 3 || record.difficulty === 4
    ? record.difficulty
    : null;
  const nullableMetric = (metric: unknown) => metric === null || (typeof metric === "number" && Number.isFinite(metric) && metric >= 0);

  return typeof record.id === "string"
    && record.id.length > 0
    && typeof record.timestamp === "string"
    && Number.isFinite(Date.parse(record.timestamp))
    && clef !== null
    && difficulty !== null
    && typeof record.totalNotes === "number"
    && Number.isInteger(record.totalNotes)
    && Array.isArray(record.responses)
    && record.responses.length === record.totalNotes
    && record.responses.every(isAnswerRecord)
    && typeof record.setMean === "number"
    && Number.isFinite(record.setMean)
    && record.setMean >= 0
    && typeof record.bestSingle === "number"
    && Number.isFinite(record.bestSingle)
    && record.bestSingle >= 0
    && nullableMetric(record.bestMeanOf3)
    && nullableMetric(record.bestMeanOf5)
    && (record.bestMeanOf12 === undefined || nullableMetric(record.bestMeanOf12));
}

export function bestMeanOfN(responses: AnswerRecord[], size: number): number | null {
  if (!Number.isSafeInteger(size) || size < 1) {
    throw new RangeError("The rolling average size must be a positive safe integer.");
  }
  if (responses.length < size) return null;
  let windowTotal = responses.slice(0, size).reduce((sum, answer) => sum + answer.elapsedMs, 0);
  let best = windowTotal / size;
  for (let end = size; end < responses.length; end += 1) {
    windowTotal += responses[end].elapsedMs - responses[end - size].elapsedMs;
    best = Math.min(best, windowTotal / size);
  }
  return best;
}

export function createHistoryRecord(session: TrainingSession, timestamp = new Date().toISOString()): SessionHistoryRecord {
  const responses = session.answers.map((answer) => ({
    note: { ...answer.note },
    elapsedMs: answer.elapsedMs,
  }));
  const times = responses.map((answer) => answer.elapsedMs);
  return {
    id: session.id,
    timestamp,
    clef: session.settings.clef,
    difficulty: session.settings.difficulty,
    totalNotes: responses.length,
    setMean: times.reduce((sum, time) => sum + time, 0) / times.length,
    bestSingle: Math.min(...times),
    bestMeanOf3: bestMeanOfN(responses, 3),
    bestMeanOf5: bestMeanOfN(responses, 5),
    bestMeanOf12: bestMeanOfN(responses, 12),
    responses,
  };
}

export function loadHistory(): SessionHistoryRecord[] {
  try {
    const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      console.error("Stored session history has an invalid format.");
      return [];
    }
    const records = parsed.filter(isHistoryRecord).map((record) => ({
      ...record,
      bestMeanOf12: record.bestMeanOf12 ?? bestMeanOfN(record.responses, 12),
    }));
    if (records.length !== parsed.length) {
      console.warn(`Ignored ${parsed.length - records.length} invalid session history record(s).`);
    }
    return records.sort((a, b) => Date.parse(b.timestamp) - Date.parse(a.timestamp));
  } catch (error) {
    console.error("Could not load Mental Note Trainer session history.", error);
    return [];
  }
}

export function appendHistory(record: SessionHistoryRecord): SessionHistoryRecord[] {
  const history = loadHistory();
  if (history.some((saved) => saved.id === record.id)) return history;
  const updated = [record, ...history];
  try {
    window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(updated));
  } catch (error) {
    console.error("Could not save Mental Note Trainer session history.", error);
  }
  return updated;
}

export function clearHistory(): void {
  try {
    window.localStorage.removeItem(HISTORY_STORAGE_KEY);
  } catch (error) {
    console.error("Could not clear Mental Note Trainer session history.", error);
  }
}
