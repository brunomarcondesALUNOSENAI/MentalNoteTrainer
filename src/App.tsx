import { useCallback, useEffect, useReducer, useRef, useState } from "react";
import {
  ArrowLeft, BarChart3, Github, Menu, Music2, Settings2, X,
} from "lucide-react";
import Staff from "./components/Staff";
import Statistics from "./components/Statistics";
import { translate, translateDifficulty } from "./i18n";
import { appendHistory, bestMeanOfN, clearHistory, createHistoryRecord, loadHistory } from "./history";
import { formatNote, generateNotes, matchesNoteInput } from "./game/notes";
import { appReducer, initialState } from "./game/reducer";
import {
  clearPreferences, DEFAULT_PREFERENCES, loadPreferences, savePreferences,
} from "./preferences";
import type {
  AdvancedSettings, Clef, Difficulty, InputDirection, Language, Preferences, SessionHistoryRecord, TrainerSettings,
} from "./types";

function formatTime(ms: number | null, precision = 2): string {
  return ms === null ? "—" : `${(ms / 1000).toFixed(precision)}s`;
}

function App() {
  const [state, dispatch] = useReducer(appReducer, initialState);
  const [preferences, setPreferences] = useState<Preferences>(loadPreferences);
  const [history, setHistory] = useState<SessionHistoryRecord[]>(loadHistory);
  const [problemCountDraft, setProblemCountDraft] = useState<string | null>(null);
  const [now, setNow] = useState(() => performance.now());
  const [menuOpen, setMenuOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [wrongAnswer, setWrongAnswer] = useState(false);
  const [preferencesCleared, setPreferencesCleared] = useState(false);
  const skipPreferenceSave = useRef(false);
  const loggedSessionIds = useRef(new Set<string>());
  const { language, settings, advanced } = preferences;
  const t = (key: Parameters<typeof translate>[1]) => translate(language, key);

  useEffect(() => {
    if (skipPreferenceSave.current) {
      skipPreferenceSave.current = false;
      return;
    }
    savePreferences(preferences);
  }, [preferences]);

  const updateSetting = <K extends keyof TrainerSettings>(key: K, value: TrainerSettings[K]) => {
    setPreferences((current) => ({ ...current, settings: { ...current.settings, [key]: value } }));
  };

  const handleClearHistory = () => {
    clearHistory();
    setHistory([]);
  };

  const updateAdvanced = <K extends keyof AdvancedSettings>(key: K, value: AdvancedSettings[K]) => {
    setPreferences((current) => ({ ...current, advanced: { ...current.advanced, [key]: value } }));
  };

  const startSession = useCallback(() => {
    const timestamp = performance.now();
    dispatch({
      type: "START",
      session: {
        id: typeof crypto.randomUUID === "function"
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        settings,
        notes: generateNotes(settings.clef, settings.difficulty, settings.problemCount),
        answers: [],
        currentIndex: 0,
        noteStartedAt: timestamp,
        startedAt: timestamp,
      },
    });
    setNow(timestamp);
    setWrongAnswer(false);
  }, [settings]);

  useEffect(() => {
    if (state.screen !== "running") return;
    const timerId = window.setInterval(() => setNow(performance.now()), 50);
    return () => window.clearInterval(timerId);
  }, [state.screen]);

  useEffect(() => {
    if (state.screen !== "results" || state.session.answers.length !== state.session.notes.length) return;
    if (loggedSessionIds.current.has(state.session.id)) return;
    loggedSessionIds.current.add(state.session.id);
    setHistory(appendHistory(createHistoryRecord(state.session)));
  }, [state]);

  const submitAnswer = useCallback((key: string) => {
    if (state.screen !== "running") return;
    const { session } = state;
    const { inputMode } = session.settings;
    const accepted = inputMode === "numeric" ? /^[1-7]$/.test(key) : /^[cdefgab]$/i.test(key);
    if (!accepted) return;
    if (matchesNoteInput(key, session.notes[session.currentIndex], inputMode)) {
      dispatch({ type: "ANSWER", elapsedMs: performance.now() - session.noteStartedAt });
      setWrongAnswer(false);
      return;
    }
    setWrongAnswer(true);
    window.setTimeout(() => setWrongAnswer(false), 180);
  }, [state]);

  useEffect(() => {
    if (state.screen !== "running") return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.repeat || event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.target instanceof HTMLSelectElement || event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) return;
      const { inputMode } = state.session.settings;
      const accepted = inputMode === "numeric" ? /^[1-7]$/.test(event.key) : /^[cdefgab]$/i.test(event.key);
      if (!accepted) return;
      event.preventDefault();
      submitAnswer(event.key);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [state, submitAnswer]);

  const resetPreferences = () => {
    clearPreferences();
    setProblemCountDraft(null);
    skipPreferenceSave.current = true;
    setPreferences({
      language: DEFAULT_PREFERENCES.language,
      settings: { ...DEFAULT_PREFERENCES.settings },
      advanced: { ...DEFAULT_PREFERENCES.advanced },
    });
    setPreferencesCleared(true);
  };

  const updateProblemCountDraft = (value: string) => {
    setProblemCountDraft(value);
    const count = Number(value);
    if (Number.isSafeInteger(count) && count >= 1) updateSetting("problemCount", count);
  };

  const commitProblemCountDraft = () => {
    if (problemCountDraft === null) return;
    const count = Number(problemCountDraft);
    if (!Number.isSafeInteger(count) || count < 1) {
      setProblemCountDraft(null);
      return;
    }
    updateSetting("problemCount", count);
    setProblemCountDraft(null);
  };

  const adjustProblemCount = (adjustment: number) => {
    const draftCount = Number(problemCountDraft);
    const currentCount = Number.isSafeInteger(draftCount) && draftCount >= 1
      ? draftCount
      : settings.problemCount;
    setProblemCountDraft(null);
    updateSetting("problemCount", Math.max(1, currentCount + adjustment));
  };

  const panelClass = "rounded-2xl border border-neutral-800 bg-neutral-900/80";
  const selectClass = "min-w-0 flex-1 appearance-none rounded-lg border border-neutral-700 bg-neutral-800 px-3 py-2.5 pr-8 text-sm text-neutral-100 outline-none transition hover:border-neutral-600 focus:border-teal-600";
  const answerKeys = settings.inputMode === "numeric"
    ? ["1", "2", "3", "4", "5", "6", "7"]
    : ["C", "D", "E", "F", "G", "A", "B"];
  const parsedCountDraft = Number(problemCountDraft);
  const visibleProblemCount = Number.isSafeInteger(parsedCountDraft) && parsedCountDraft >= 1
    ? parsedCountDraft
    : settings.problemCount;

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100">
      <header className="relative flex h-[68px] items-center justify-between border-b border-neutral-800/80 px-4 sm:px-7">
        <div className="relative">
          <button
            type="button"
            className="icon-button"
            aria-label={t("workspace")}
            onClick={() => { setMenuOpen((open) => !open); setSettingsOpen(false); }}
          >
            {menuOpen ? <X size={19} /> : <Menu size={19} />}
          </button>
          {menuOpen && (
            <div className="popover left-0">
              <p className="popover-label">{t("workspace")}</p>
              <button className="popover-item" onClick={() => { dispatch({ type: "RESET" }); setMenuOpen(false); }}>
                <Music2 size={16} /> {t("trainer")}
              </button>
              <button className="popover-item" onClick={() => { dispatch({ type: "OPEN_STATS" }); setMenuOpen(false); setSettingsOpen(false); }}>
                <BarChart3 size={16} /> {t("stats")}
              </button>
              <div className="my-1 border-t border-neutral-800" />
              <a className="popover-item" href="https://github.com" target="_blank" rel="noreferrer"><Github size={16} /> {t("github")}</a>
              <span className="popover-item cursor-default text-neutral-500">{t("contactLogin")}</span>
            </div>
          )}
        </div>

        <div className="absolute left-1/2 flex -translate-x-1/2 items-center gap-2.5 whitespace-nowrap">
          <div className="grid h-8 w-8 place-items-center rounded-lg bg-teal-500/10 text-teal-500">
            <Music2 size={17} strokeWidth={2} />
          </div>
          <span className="text-sm font-semibold tracking-tight text-neutral-100 sm:text-[15px]">Mental Note Trainer</span>
        </div>

        <div className="relative">
          <button
            type="button"
            className={`icon-button ${settingsOpen ? "text-teal-500" : ""}`}
            aria-label={t("advanced")}
            aria-expanded={settingsOpen}
            onClick={() => { setSettingsOpen((open) => !open); setMenuOpen(false); }}
          >
            <Settings2 size={18} />
          </button>
          {settingsOpen && (
            <div className="settings-panel">
              <div className="mb-2 flex items-center justify-between px-3">
                <p className="popover-label !p-0">{t("advanced")}</p>
                <button className="icon-button !h-7 !w-7" aria-label={t("closeSettings")} onClick={() => setSettingsOpen(false)}><X size={16} /></button>
              </div>
              <SettingRow label={t("language")}>
                <Select value={language} onChange={(value) => setPreferences((current) => ({ ...current, language: value as Language }))} className={selectClass}>
                  <option value="en">{t("english")}</option>
                  <option value="pt-BR">{t("portuguese")}</option>
                </Select>
              </SettingRow>
              <div className="my-2 border-t border-neutral-800" />
              <SettingToggle label={t("showProblemNumber")} checked={advanced.showProblemNumber} onChange={(value) => updateAdvanced("showProblemNumber", value)} />
              <SettingToggle label={t("showTimer")} checked={advanced.showTimer} onChange={(value) => updateAdvanced("showTimer", value)} />
              <SettingRow label={t("timerDisplay")}>
                <Select value={advanced.timerMode} onChange={(value) => updateAdvanced("timerMode", value as AdvancedSettings["timerMode"])} className={selectClass}>
                  <option value="problem">{t("problemTime")}</option>
                  <option value="elapsed">{t("elapsedTime")}</option>
                </Select>
              </SettingRow>
              <SettingToggle label={t("showAbortButton")} checked={advanced.showAbortButton} onChange={(value) => updateAdvanced("showAbortButton", value)} />
              <SettingToggle label={t("showKeypad")} checked={advanced.showKeypad} onChange={(value) => updateAdvanced("showKeypad", value)} />
              <SettingRow label={t("inputDirection")}>
                <Select value={advanced.inputDirection} onChange={(value) => updateAdvanced("inputDirection", value as InputDirection)} className={selectClass}>
                  <option value="forward">{t("leftToRight")}</option>
                  <option value="reverse">{t("rightToLeft")}</option>
                </Select>
              </SettingRow>
              <p className="px-3 py-2 text-[11px] leading-5 text-neutral-500">{t("savedLocally")}</p>
              <button className="clear-preferences" onClick={resetPreferences}>{t("clearPreferences")}</button>
              {preferencesCleared && <p role="status" className="px-3 pt-2 text-xs text-teal-400">{t("preferencesCleared")}</p>}
            </div>
          )}
        </div>
      </header>

      <main className={`mx-auto w-full ${state.screen === "stats" ? "max-w-5xl" : "max-w-[720px]"} px-4 pb-14 pt-10 sm:px-6 sm:pt-14`}>
        {state.screen === "stats" && (
          <Statistics
            history={history}
            language={language}
            onBack={() => dispatch({ type: "CLOSE_STATS" })}
            onClear={handleClearHistory}
          />
        )}
        {state.screen === "setup" && (
          <section className="animate-in">
            <div className="mb-9 text-center">
              <p className="eyebrow">{t("setupEyebrow")}</p>
              <h1 className="mt-2 text-3xl font-semibold tracking-[-0.04em] sm:text-[34px]">{t("setupTitle")}</h1>
              <p className="mt-2 text-sm text-neutral-500">{t("setupDescription")}</p>
            </div>

            <div className={`${panelClass} divide-y divide-neutral-800 px-5 sm:px-7`}>
              <SettingRow label={t("clef")} hint={t("oneClef")}>
                <Select value={settings.clef} onChange={(value) => updateSetting("clef", value as Clef)} className={selectClass}>
                  <option value="treble">{t("treble")}</option>
                  <option value="bass">{t("bass")}</option>
                </Select>
              </SettingRow>
              <SettingRow label={t("difficulty")} hint={difficultyHint(language, settings.difficulty)}>
                <Select value={settings.difficulty} onChange={(value) => updateSetting("difficulty", Number(value) as Difficulty)} className={selectClass}>
                  <option value={1}>{t("level")} 1 · {translateDifficulty(language, 1)}</option>
                  <option value={2}>{t("level")} 2 · {translateDifficulty(language, 2)}</option>
                  <option value={3}>{t("level")} 3 · {translateDifficulty(language, 3)}</option>
                  <option value={4}>{t("level")} 4 · {translateDifficulty(language, 4)}</option>
                </Select>
              </SettingRow>
              <SettingRow label={t("inputMode")} hint={t("chooseAnswer")}>
                <div className="grid flex-1 grid-cols-2 gap-1 rounded-lg border border-neutral-700 bg-neutral-800 p-1">
                  <button className={`toggle-option ${settings.inputMode === "numeric" ? "toggle-option-active" : ""}`} onClick={() => updateSetting("inputMode", "numeric")}>1–7</button>
                  <button className={`toggle-option ${settings.inputMode === "letters" ? "toggle-option-active" : ""}`} onClick={() => updateSetting("inputMode", "letters")}>C–B</button>
                </div>
              </SettingRow>
              <SettingRow label={t("problems")} hint={t("notesInSet")}>
                <div className="flex flex-1 items-center justify-end gap-3">
                  <button className="stepper-button" aria-label={t("decreaseProblems")} disabled={visibleProblemCount <= 1} onClick={() => adjustProblemCount(-1)}>−</button>
                  <input
                    className="problem-count-input"
                    type="number"
                    min="1"
                    step="1"
                    aria-label={t("problems")}
                    value={problemCountDraft ?? String(settings.problemCount)}
                    onChange={(event) => updateProblemCountDraft(event.target.value)}
                    onBlur={commitProblemCountDraft}
                  />
                  <button className="stepper-button" aria-label={t("increaseProblems")} onClick={() => adjustProblemCount(1)}>+</button>
                </div>
              </SettingRow>
            </div>

            <button type="button" className="primary-button mt-5 w-full" onClick={startSession}>
              {t("newSet")} <span aria-hidden="true">→</span>
            </button>
            <p className="mt-5 text-center text-xs text-neutral-600">{t("signedOut")}</p>
          </section>
        )}

        {state.screen === "running" && (
          <section className="animate-in">
            <div className="mb-8 flex items-center justify-between gap-3">
              {advanced.showProblemNumber ? (
                <div>
                  <p className="eyebrow">{t("problem")}</p>
                  <p className="mt-1 text-lg font-medium tabular-nums">
                    {state.session.currentIndex + 1}<span className="mx-1.5 text-neutral-600">/</span>
                    <span className="text-neutral-400">{state.session.notes.length}</span>
                  </p>
                </div>
              ) : <div />}
              {advanced.showTimer && (
                <div className="text-center">
                  <p className="eyebrow">{advanced.timerMode === "problem" ? t("time") : t("elapsedTime")}</p>
                  <p className="mt-1 font-mono text-lg tabular-nums tracking-tight">
                    {formatTime(now - (advanced.timerMode === "problem" ? state.session.noteStartedAt : state.session.startedAt), 2)}
                  </p>
                </div>
              )}
              {advanced.showAbortButton
                ? <button className="abort-button" onClick={() => dispatch({ type: "ABORT" })}><X size={15} /> {t("abort")}</button>
                : <div />}
            </div>

            <div className={`${panelClass} px-4 pb-5 pt-4 sm:px-7`}>
              <div className="mb-1 flex items-center justify-between">
                <span className="text-xs font-medium text-neutral-500">{state.session.settings.clef === "treble" ? t("treble") : t("bass")}</span>
                <span className="text-xs text-neutral-600">{t("level")} {state.session.settings.difficulty}</span>
              </div>
              <Staff
                clef={state.session.settings.clef}
                note={state.session.notes[state.session.currentIndex]}
                ariaLabel={t("noteImage")
                  .replace("{clef}", state.session.settings.clef === "treble" ? t("treble") : t("bass"))
                  .replace("{note}", formatNote(state.session.notes[state.session.currentIndex]))}
              />
            </div>

            <div className={`mt-5 rounded-xl border px-4 py-4 text-center transition-colors ${wrongAnswer ? "border-red-900/80 bg-red-950/20" : "border-neutral-800 bg-neutral-900/50"}`}>
              <p className={`text-sm ${wrongAnswer ? "text-red-300" : "text-neutral-400"}`}>
                {wrongAnswer ? t("wrongAnswer") : t("nameNote")}
              </p>
              <p className="mt-2 text-xs text-neutral-600">
                {state.session.settings.inputMode === "numeric" ? t("numericHint") : t("lettersHint")}
              </p>
            </div>
            {advanced.showKeypad && (
              <div className="mt-4 grid grid-cols-7 gap-2" dir={advanced.inputDirection === "reverse" ? "rtl" : "ltr"} aria-label={t("showKeypad")}>
                {answerKeys.map((key) => (
                  <button
                    key={key}
                    type="button"
                    className="keypad-button"
                    aria-label={key}
                    onClick={() => submitAnswer(key)}
                  >{key}</button>
                ))}
              </div>
            )}
            <div className="mt-6 h-1 overflow-hidden rounded-full bg-neutral-800">
              <div className="h-full rounded-full bg-teal-500 transition-[width] duration-300" style={{ width: `${(state.session.currentIndex / state.session.notes.length) * 100}%` }} />
            </div>
          </section>
        )}

        {state.screen === "results" && (
          <section id="results" className="animate-in">
            <button className="mb-7 inline-flex items-center gap-2 text-sm text-neutral-500 transition hover:text-neutral-200" onClick={() => dispatch({ type: "RESET" })}>
              <ArrowLeft size={16} /> {t("startOver")}
            </button>
            <div className="mb-8 text-center">
              <p className="eyebrow">{t("completed")}</p>
              <h1 className="mt-2 text-3xl font-semibold tracking-[-0.04em]">{t("nicelyDone")}</h1>
            </div>

            <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-5 sm:grid-cols-3">
              <MetricCard label={t("setMean")} value={formatTime(average(state.session.answers.map((answer) => answer.elapsedMs)))} />
              <MetricCard label={t("bestTime")} value={formatTime(Math.min(...state.session.answers.map((answer) => answer.elapsedMs)))} />
              <MetricCard label={t("bestMean3")} value={formatTime(bestMeanOfN(state.session.answers, 3))} />
              <MetricCard label={t("bestMean5")} value={formatTime(bestMeanOfN(state.session.answers, 5))} />
              <MetricCard label={t("bestMean12")} value={formatTime(bestMeanOfN(state.session.answers, 12))} />
            </div>

            <div className={`${panelClass} overflow-hidden`}>
              <div className="flex items-center justify-between border-b border-neutral-800 px-5 py-4">
                <h2 className="text-sm font-medium">{t("noteByNote")}</h2>
                <span className="text-xs text-neutral-500">{state.session.answers.length} {t("notes")}</span>
              </div>
              <ol className="custom-scrollbar max-h-[420px] divide-y divide-neutral-800/70 overflow-y-auto">
                {state.session.answers.map((answer, index) => (
                  <li key={`${formatNote(answer.note)}-${index}`} className="flex items-center justify-between px-5 py-3.5 text-sm">
                    <span className="flex items-center gap-4">
                      <span className="w-5 text-right text-xs tabular-nums text-neutral-600">{index + 1}.</span>
                      <span className="font-medium">{formatNote(answer.note)}</span>
                    </span>
                    <span className="font-mono text-xs tabular-nums text-neutral-400">{formatTime(answer.elapsedMs, 3)}</span>
                  </li>
                ))}
              </ol>
            </div>
            <button type="button" className="primary-button mt-5 w-full" onClick={startSession}>
              {t("practiceAgain")} <span aria-hidden="true">→</span>
            </button>
          </section>
        )}
      </main>
      <div className="sr-only" aria-live="polite">
        {state.screen === "running"
          ? t("problemAnnouncement").replace("{n}", String(state.session.currentIndex + 1)).replace("{total}", String(state.session.notes.length))
          : ""}
      </div>
    </div>
  );
}

function average(values: number[]): number {
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function difficultyHint(language: Language, level: Difficulty): string {
  const key = level === 1 ? "withinStaff"
    : level === 2 ? "firstLedger"
      : level === 3 ? "extendedRange"
        : "level4Hint";
  return translate(language, key);
}

function SettingRow({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="flex min-h-[70px] flex-col justify-center gap-2 px-3 py-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0 flex-1 sm:min-w-[110px]">
        <p className="text-xs font-medium leading-5 text-neutral-200">{label}</p>
        {hint && <p className="mt-0.5 text-[11px] leading-4 text-neutral-500">{hint}</p>}
      </div>
      <div className="flex w-full items-center sm:w-[min(100%,210px)]">{children}</div>
    </div>
  );
}

function SettingToggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (value: boolean) => void }) {
  return (
    <div className="flex min-h-[44px] items-center justify-between gap-3 px-3">
      <span className="text-xs leading-5 text-neutral-200">{label}</span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        className={`switch-track ${checked ? "switch-track-on" : ""}`}
        onClick={() => onChange(!checked)}
      >
        <span className="switch-thumb" />
      </button>
    </div>
  );
}

function Select({ value, onChange, className, children }: {
  value: string | number;
  onChange: (value: string) => void;
  className: string;
  children: React.ReactNode;
}) {
  return (
    <div className="relative w-full">
      <select value={value} onChange={(event) => onChange(event.target.value)} className={className}>
        {children}
      </select>
      <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-neutral-500">⌄</span>
    </div>
  );
}

function MetricCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-neutral-800 bg-neutral-900/80 px-5 py-5">
      <p className="text-xs text-neutral-500">{label}</p>
      <p className="mt-2 font-mono text-2xl font-medium tracking-tight tabular-nums">{value}</p>
    </div>
  );
}

export default App;
