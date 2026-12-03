export type Clef = "treble" | "bass";
export type Difficulty = 1 | 2 | 3 | 4;
export type InputMode = "numeric" | "letters";
export type Language = "en" | "pt-BR";
export type TimerMode = "problem" | "elapsed";
export type InputDirection = "forward" | "reverse";

export interface AdvancedSettings {
  showProblemNumber: boolean;
  showTimer: boolean;
  timerMode: TimerMode;
  showAbortButton: boolean;
  showKeypad: boolean;
  inputDirection: InputDirection;
}

export interface Preferences {
  language: Language;
  settings: TrainerSettings;
  advanced: AdvancedSettings;
}

export interface TrainerSettings {
  clef: Clef;
  difficulty: Difficulty;
  inputMode: InputMode;
  problemCount: number;
}

export interface Note {
  letter: "C" | "D" | "E" | "F" | "G" | "A" | "B";
  octave: number;
}

export interface AnswerRecord {
  note: Note;
  elapsedMs: number;
}

export interface TrainingSession {
  id: string;
  settings: TrainerSettings;
  notes: Note[];
  answers: AnswerRecord[];
  currentIndex: number;
  noteStartedAt: number;
  startedAt: number;
}

export interface SessionHistoryRecord {
  id: string;
  timestamp: string;
  clef: Clef;
  difficulty: Difficulty;
  totalNotes: number;
  setMean: number;
  bestSingle: number;
  bestMeanOf3: number | null;
  bestMeanOf5: number | null;
  bestMeanOf12: number | null;
  responses: AnswerRecord[];
}

export type AppBaseState =
  | { screen: "setup" }
  | { screen: "running"; session: TrainingSession }
  | { screen: "results"; session: TrainingSession };

export type AppState = AppBaseState | { screen: "stats"; previous: AppBaseState };

export type AppAction =
  | { type: "START"; session: TrainingSession }
  | { type: "ANSWER"; elapsedMs: number }
  | { type: "OPEN_STATS" }
  | { type: "CLOSE_STATS" }
  | { type: "ABORT" }
  | { type: "RESET" };
