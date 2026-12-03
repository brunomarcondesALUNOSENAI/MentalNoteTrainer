import type { Clef, Difficulty, Note } from "../types";

const LETTERS = ["C", "D", "E", "F", "G", "A", "B"] as const;

const NOTE_RANGES: Record<Clef, Record<Difficulty, { min: number; max: number }>> = {
  treble: {
    1: { min: 30, max: 38 }, // E4–F5, within the five staff lines.
    2: { min: 28, max: 40 }, // C4–A5, including the first ledger lines.
    3: { min: 26, max: 42 }, // A3–C6, no more than two ledger lines in either direction.
    4: { min: 21, max: 49 }, // C3–C7, extended ledger-line range.
  },
  bass: {
    1: { min: 18, max: 26 }, // G2–A3, within the five staff lines.
    2: { min: 16, max: 28 }, // E2–C4, including the first ledger lines.
    3: { min: 14, max: 30 }, // C2–E4, no more than two ledger lines in either direction.
    4: { min: 7, max: 35 }, // C1–C5, extended ledger-line range.
  },
};

function fromDiatonicIndex(index: number): Note {
  return {
    letter: LETTERS[index % LETTERS.length],
    octave: Math.floor(index / LETTERS.length),
  };
}

export function getNoteRange(clef: Clef, difficulty: Difficulty): { min: Note; max: Note } {
  const { min, max } = NOTE_RANGES[clef][difficulty];
  return { min: fromDiatonicIndex(min), max: fromDiatonicIndex(max) };
}

export function generateNotes(clef: Clef, difficulty: Difficulty, count: number): Note[] {
  if (!Number.isSafeInteger(count) || count < 1) {
    throw new RangeError("The number of problems must be a positive safe integer.");
  }

  const { min, max } = NOTE_RANGES[clef][difficulty];
  const rangeSize = max - min + 1;
  if (rangeSize < 2 && count > 1) {
    throw new RangeError("The selected note range must contain at least two distinct notes.");
  }

  const notes: Note[] = [];
  let previousIndex: number | null = null;
  for (let position = 0; position < count; position += 1) {
    const availableCount: number = rangeSize - (previousIndex === null ? 0 : 1);
    let noteIndex: number = min + secureRandomInt(availableCount);
    if (previousIndex !== null && noteIndex >= previousIndex) noteIndex += 1;
    notes.push(fromDiatonicIndex(noteIndex));
    previousIndex = noteIndex;
  }
  return notes;
}

function secureRandomInt(maxExclusive: number): number {
  if (!globalThis.crypto?.getRandomValues) {
    throw new Error("A cryptographically secure random number generator is required.");
  }
  const uint32Range = 0x1_0000_0000;
  const limit = Math.floor(uint32Range / maxExclusive) * maxExclusive;
  const values = new Uint32Array(1);
  do {
    globalThis.crypto.getRandomValues(values);
  } while (values[0] >= limit);
  return values[0] % maxExclusive;
}

export function formatNote(note: Note): string {
  return `${note.letter}${note.octave}`;
}

export function matchesNoteInput(key: string, note: Note, inputMode: "numeric" | "letters"): boolean {
  const normalizedKey = key.toUpperCase();
  if (inputMode === "numeric") {
    const keyToLetter: Record<string, string> = {
      "1": "C", "2": "D", "3": "E", "4": "F", "5": "G", "6": "A", "7": "B",
    };
    return keyToLetter[key] === note.letter;
  }
  return normalizedKey === note.letter;
}
