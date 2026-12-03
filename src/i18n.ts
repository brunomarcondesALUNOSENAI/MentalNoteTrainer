import type { Difficulty, Language } from "./types";

const translations = {
  en: {
    workspace: "Workspace", trainer: "Trainer", stats: "Stats", github: "GitHub", closeSettings: "Close settings",
    contactLogin: "Contact · Login (soon)", advanced: "Advanced settings",
    language: "Language", english: "English", portuguese: "Português (Brasil)",
    setupEyebrow: "Train your sight-reading", setupTitle: "Set up a session",
    setupDescription: "A few quiet minutes. One note at a time.",
    clef: "Clef", oneClef: "One clef per set", treble: "Treble clef", bass: "Bass clef",
    difficulty: "Difficulty", beginner: "Beginner", intermediate: "Intermediate", advancedLevel: "Advanced", expert: "Expert",
    withinStaff: "Notes within the staff", firstLedger: "First ledger lines", extendedRange: "Extended range",
    inputMode: "Input mode", chooseAnswer: "Choose how to answer", problems: "Number of problems",
    notesInSet: "Notes in this set", decreaseProblems: "Decrease number of problems", increaseProblems: "Increase number of problems",
    newSet: "New set", signedOut: "You are not signed in. Your progress is not saved between sessions.",
    problem: "Problem", time: "Time", abort: "Abort", nameNote: "Name the note",
    wrongAnswer: "Not quite — try again", numericHint: "Press 1–7 · C D E F G A B",
    lettersHint: "Press the note letter · C D E F G A B", level: "Level",
    noteImage: "{clef} clef staff showing {note}",
    completed: "Session complete", nicelyDone: "Nicely done.", setMean: "Set mean",
    bestTime: "Best time", noteByNote: "Note-by-note", notes: "notes",
    startOver: "New session",     practiceAgain: "Practice again", problemAnnouncement: "Problem {n} of {total}",
    showProblemNumber: "Show problem number", showTimer: "Show timer", timerDisplay: "Timer display",
    problemTime: "Problem time", elapsedTime: "Elapsed time", showAbortButton: "Show abort button",
    showKeypad: "Show keypad", inputDirection: "Answer input direction",
    leftToRight: "Left to right", rightToLeft: "Right to left", clearPreferences: "Clear saved preferences",
    preferencesCleared: "Preferences cleared. Defaults restored.", resetDefaults: "Restore defaults",
    savedLocally: "Preferences are saved on this device.",
    statsTitle: "Your statistics", statsEyebrow: "Your practice, over time", backToTrainer: "Back to trainer",
    lifetimeSessions: "Sessions completed", totalNotes: "Notes practiced", overallBest: "Best single time",
    meanTrend: "Set mean over time", secondsPerNote: "Average seconds per note", chartDescription: "Historical average response time for each completed session.",
    noHistoryTitle: "Your history starts here", noHistoryDescription: "Complete a training set to see your progress and session history.",
    recentSessions: "Recent sessions", clearHistory: "Clear history", confirmClearHistory: "Confirm clear history",
    cancel: "Cancel", reviewAnswers: "Review answers", noResponses: "No responses recorded.",
    bestMean3: "Best mean of 3", bestMean5: "Best average of 5", session: "session", sessions: "sessions",
    noteItem: "note",
    bestMean12: "Best average of 12", level4Hint: "Full extended range",
  },
  "pt-BR": {
    workspace: "Área de trabalho", trainer: "Treinador", stats: "Estatísticas", github: "GitHub", closeSettings: "Fechar configurações",
    contactLogin: "Contato · Login (em breve)", advanced: "Configurações avançadas",
    language: "Idioma", english: "English", portuguese: "Português (Brasil)",
    setupEyebrow: "Treine a leitura à primeira vista", setupTitle: "Configurar sessão",
    setupDescription: "Alguns minutos de foco. Uma nota por vez.",
    clef: "Clave", oneClef: "Uma clave por conjunto", treble: "Clave de Sol", bass: "Clave de Fá",
    difficulty: "Dificuldade", beginner: "Iniciante", intermediate: "Intermediário", advancedLevel: "Avançado", expert: "Especialista",
    withinStaff: "Notas dentro da pauta", firstLedger: "Primeiras linhas suplementares", extendedRange: "Extensão ampliada",
    inputMode: "Modo de resposta", chooseAnswer: "Escolha como responder", problems: "Número de problemas",
    notesInSet: "Notas neste conjunto", decreaseProblems: "Diminuir número de problemas", increaseProblems: "Aumentar número de problemas",
    newSet: "Novo conjunto", signedOut: "Você não está conectado. Seu progresso não é salvo entre sessões.",
    problem: "Problema", time: "Tempo", abort: "Encerrar", nameNote: "Identifique a nota",
    wrongAnswer: "Não foi dessa vez — tente novamente", numericHint: "Pressione 1–7 · C D E F G A B",
    lettersHint: "Pressione a letra da nota · C D E F G A B", level: "Nível",
    noteImage: "Pauta em {clef} mostrando {note}",
    completed: "Sessão concluída", nicelyDone: "Muito bem!", setMean: "Média do conjunto",
    bestTime: "Melhor tempo", noteByNote: "Nota por nota", notes: "notas",
    startOver: "Nova sessão", practiceAgain: "Praticar novamente", problemAnnouncement: "Problema {n} de {total}",
    showProblemNumber: "Mostrar número do problema", showTimer: "Mostrar cronômetro", timerDisplay: "Exibição do cronômetro",
    problemTime: "Tempo por problema", elapsedTime: "Tempo decorrido", showAbortButton: "Mostrar botão de encerramento",
    showKeypad: "Mostrar teclado", inputDirection: "Ordem das respostas",
    leftToRight: "Da esquerda para a direita", rightToLeft: "Da direita para a esquerda", clearPreferences: "Apagar preferências salvas",
    preferencesCleared: "Preferências apagadas. Configurações padrão restauradas.", resetDefaults: "Restaurar padrão",
    savedLocally: "As preferências ficam salvas neste dispositivo.",
    statsTitle: "Suas estatísticas", statsEyebrow: "Seu treino ao longo do tempo", backToTrainer: "Voltar ao treinador",
    lifetimeSessions: "Sessões concluídas", totalNotes: "Notas praticadas", overallBest: "Melhor tempo individual",
    meanTrend: "Média dos conjuntos ao longo do tempo", secondsPerNote: "Média de segundos por nota", chartDescription: "Tempo médio histórico de resposta em cada sessão concluída.",
    noHistoryTitle: "Seu histórico começa aqui", noHistoryDescription: "Conclua um conjunto para acompanhar seu progresso e ver o histórico das sessões.",
    recentSessions: "Sessões recentes", clearHistory: "Apagar histórico", confirmClearHistory: "Confirmar exclusão do histórico",
    cancel: "Cancelar", reviewAnswers: "Revisar respostas", noResponses: "Nenhuma resposta registrada.",
    bestMean3: "Melhor média de 3", bestMean5: "Melhor média de 5", session: "sessão", sessions: "sessões",
    noteItem: "nota",
    bestMean12: "Melhor média de 12", level4Hint: "Extensão completa",
  },
} as const;

export type TranslationKey = keyof typeof translations.en;

export function translate(language: Language, key: TranslationKey): string {
  return translations[language][key];
}

export function translateDifficulty(language: Language, level: Difficulty): string {
  const keys: Record<Difficulty, TranslationKey> = {
    1: "beginner",
    2: "intermediate",
    3: "advancedLevel",
    4: "expert",
  };
  return translate(language, keys[level]);
}
