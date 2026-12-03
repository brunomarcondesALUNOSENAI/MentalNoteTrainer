import type {
  AdvancedSettings,
  Clef,
  Difficulty,
  InputDirection,
  InputMode,
  Language,
  Preferences,
  TimerMode,
  TrainerSettings,
} from "./types";

export const STORAGE_KEY = "mental-note-trainer.preferences";

export const DEFAULT_SETTINGS: TrainerSettings = {
  clef: "treble",
  difficulty: 1,
  inputMode: "numeric",
  problemCount: 10,
};

export const DEFAULT_ADVANCED: AdvancedSettings = {
  showProblemNumber: true,
  showTimer: true,
  timerMode: "problem",
  showAbortButton: true,
  showKeypad: false,
  inputDirection: "forward",
};

export const DEFAULT_PREFERENCES: Preferences = {
  language: "en",
  settings: DEFAULT_SETTINGS,
  advanced: DEFAULT_ADVANCED,
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function readTrainerSettings(value: unknown): TrainerSettings {
  if (!isRecord(value)) return DEFAULT_SETTINGS;
  const clef: Clef = value.clef === "bass" ? "bass" : "treble";
  const difficulty: Difficulty = value.difficulty === 2 || value.difficulty === 3 || value.difficulty === 4 ? value.difficulty : 1;
  const inputMode: InputMode = value.inputMode === "letters" ? "letters" : "numeric";
  const problemCount = typeof value.problemCount === "number" && Number.isSafeInteger(value.problemCount) && value.problemCount >= 1
    ? value.problemCount
    : DEFAULT_SETTINGS.problemCount;
  return { clef, difficulty, inputMode, problemCount };
}

function readAdvancedSettings(value: unknown): AdvancedSettings {
  if (!isRecord(value)) return DEFAULT_ADVANCED;
  const timerMode: TimerMode = value.timerMode === "elapsed" ? "elapsed" : "problem";
  const inputDirection: InputDirection = value.inputDirection === "reverse" ? "reverse" : "forward";
  return {
    showProblemNumber: typeof value.showProblemNumber === "boolean" ? value.showProblemNumber : DEFAULT_ADVANCED.showProblemNumber,
    showTimer: typeof value.showTimer === "boolean" ? value.showTimer : DEFAULT_ADVANCED.showTimer,
    timerMode,
    showAbortButton: typeof value.showAbortButton === "boolean" ? value.showAbortButton : DEFAULT_ADVANCED.showAbortButton,
    showKeypad: typeof value.showKeypad === "boolean" ? value.showKeypad : DEFAULT_ADVANCED.showKeypad,
    inputDirection,
  };
}

export function loadPreferences(): Preferences {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PREFERENCES;
    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed)) return DEFAULT_PREFERENCES;
    const language: Language = parsed.language === "pt-BR" ? "pt-BR" : "en";
    return {
      language,
      settings: readTrainerSettings(parsed.settings),
      advanced: readAdvancedSettings(parsed.advanced),
    };
  } catch (error) {
    console.error("Could not load Mental Note Trainer preferences.", error);
    return DEFAULT_PREFERENCES;
  }
}

export function savePreferences(preferences: Preferences): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences));
  } catch (error) {
    console.error("Could not save Mental Note Trainer preferences.", error);
  }
}

export function clearPreferences(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.error("Could not clear Mental Note Trainer preferences.", error);
  }
}
