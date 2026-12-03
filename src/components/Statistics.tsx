import { useState } from "react";
import { ArrowLeft, Trash2 } from "lucide-react";
import { translate } from "../i18n";
import { formatNote } from "../game/notes";
import type { Language, SessionHistoryRecord } from "../types";

interface StatisticsProps {
  history: SessionHistoryRecord[];
  language: Language;
  onBack: () => void;
  onClear: () => void;
}

function formatTime(ms: number | null): string {
  return ms === null ? "—" : `${(ms / 1000).toFixed(2)}s`;
}

function localizedDate(timestamp: string, language: Language, short = false): string {
  const locale = language === "pt-BR" ? "pt-BR" : "en-US";
  return new Intl.DateTimeFormat(locale, short
    ? { month: "short", day: "numeric" }
    : { dateStyle: "medium", timeStyle: "short" }).format(new Date(timestamp));
}

export default function Statistics({ history, language, onBack, onClear }: StatisticsProps) {
  const [confirmClear, setConfirmClear] = useState(false);
  const t = (key: Parameters<typeof translate>[1]) => translate(language, key);
  const ascendingHistory = [...history].sort((a, b) => Date.parse(a.timestamp) - Date.parse(b.timestamp));
  const totalNotes = history.reduce((sum, session) => sum + session.totalNotes, 0);
  const bestSingle = history.length > 0
    ? Math.min(...history.map((session) => session.bestSingle))
    : null;

  const handleClear = () => {
    if (!confirmClear) {
      setConfirmClear(true);
      return;
    }
    onClear();
    setConfirmClear(false);
  };

  return (
    <section className="animate-in">
      <button className="mb-7 inline-flex items-center gap-2 text-sm text-neutral-500 transition hover:text-neutral-200" onClick={onBack}>
        <ArrowLeft size={16} /> {t("backToTrainer")}
      </button>

      <div className="mb-8">
        <p className="eyebrow">{t("statsEyebrow")}</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-[-0.04em] sm:text-[34px]">{t("statsTitle")}</h1>
      </div>

      <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <MetricCard label={t("lifetimeSessions")} value={String(history.length)} />
        <MetricCard label={t("totalNotes")} value={String(totalNotes)} />
        <MetricCard label={t("overallBest")} value={formatTime(bestSingle)} />
      </div>

      <section className="mb-4 rounded-2xl border border-neutral-800 bg-neutral-900/80 p-4 sm:p-6" aria-labelledby="mean-chart-title">
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 id="mean-chart-title" className="text-sm font-medium">{t("meanTrend")}</h2>
            <p className="mt-1 text-xs text-neutral-500">{t("secondsPerNote")}</p>
          </div>
          <span className="inline-flex items-center gap-2 text-xs text-neutral-400">
            <span className="h-0.5 w-4 rounded-full bg-teal-500" aria-hidden="true" />
            {t("setMean")}
          </span>
        </div>
        {ascendingHistory.length > 0
          ? <TrendChart sessions={ascendingHistory} language={language} description={t("chartDescription")} />
          : <p className="grid min-h-[180px] place-items-center text-center text-sm text-neutral-500">{t("noHistoryDescription")}</p>}
      </section>

      {history.length === 0 ? (
        <div className="rounded-2xl border border-neutral-800 bg-neutral-900/60 px-6 py-10 text-center">
          <h2 className="text-base font-medium">{t("noHistoryTitle")}</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-neutral-500">{t("noHistoryDescription")}</p>
        </div>
      ) : (
        <section className="overflow-hidden rounded-2xl border border-neutral-800 bg-neutral-900/80">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-800 px-5 py-4">
            <div>
              <h2 className="text-sm font-medium">{t("recentSessions")}</h2>
              <p className="mt-1 text-xs text-neutral-500">
                {history.length} {t(history.length === 1 ? "session" : "sessions")}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {confirmClear && (
                <button className="text-xs text-neutral-400 transition hover:text-neutral-100" onClick={() => setConfirmClear(false)}>
                  {t("cancel")}
                </button>
              )}
              <button
                type="button"
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs transition ${
                  confirmClear
                    ? "border-red-900 bg-red-950/40 text-red-300 hover:bg-red-950/70"
                    : "border-neutral-700 text-neutral-400 hover:border-neutral-600 hover:text-neutral-100"
                }`}
                onClick={handleClear}
              >
                <Trash2 size={14} /> {confirmClear ? t("confirmClearHistory") : t("clearHistory")}
              </button>
            </div>
          </div>
          <ol className="custom-scrollbar max-h-[620px] divide-y divide-neutral-800/70 overflow-y-auto">
            {history.map((session, index) => (
              <li key={session.id}>
                <details className="group">
                  <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-x-4 gap-y-2 px-5 py-4 transition hover:bg-neutral-800/30 [&::-webkit-details-marker]:hidden">
                    <span className="flex min-w-0 items-center gap-3">
                      <span className="w-6 shrink-0 text-right text-xs tabular-nums text-neutral-600">{history.length - index}.</span>
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-medium text-neutral-200">{localizedDate(session.timestamp, language)}</span>
                        <span className="mt-1 block text-xs text-neutral-500">
                          {session.clef === "treble" ? t("treble") : t("bass")} · {t("level")} {session.difficulty} · {session.totalNotes} {t(session.totalNotes === 1 ? "noteItem" : "notes")}
                        </span>
                      </span>
                    </span>
                    <span className="ml-auto flex items-center gap-4 text-xs tabular-nums">
                      <span className="text-neutral-500">{t("setMean")} <span className="ml-1 font-mono text-neutral-300">{formatTime(session.setMean)}</span></span>
                      <span className="hidden text-neutral-600 transition group-open:rotate-180 sm:block">⌄</span>
                    </span>
                  </summary>
                  <div className="border-t border-neutral-800/70 bg-neutral-950/30 px-5 py-4">
                    <div className="mb-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                      <SmallMetric label={t("overallBest")} value={formatTime(session.bestSingle)} />
                      <SmallMetric label={t("bestMean3")} value={formatTime(session.bestMeanOf3)} />
                      <SmallMetric label={t("bestMean5")} value={formatTime(session.bestMeanOf5)} />
                      <SmallMetric label={t("bestMean12")} value={formatTime(session.bestMeanOf12)} />
                    </div>
                    <p className="mb-2 text-xs font-medium text-neutral-400">{t("reviewAnswers")}</p>
                    {session.responses.length > 0 ? (
                      <ol className="custom-scrollbar max-h-52 divide-y divide-neutral-800/60 overflow-y-auto rounded-lg border border-neutral-800">
                        {session.responses.map((response, responseIndex) => (
                          <li key={`${session.id}-${responseIndex}`} className="flex items-center justify-between px-3 py-2 text-xs">
                            <span className="text-neutral-400">{responseIndex + 1}. <span className="ml-1 font-medium text-neutral-200">{formatNote(response.note)}</span></span>
                            <span className="font-mono tabular-nums text-neutral-500">{(response.elapsedMs / 1000).toFixed(3)}s</span>
                          </li>
                        ))}
                      </ol>
                    ) : <p className="text-xs text-neutral-500">{t("noResponses")}</p>}
                  </div>
                </details>
              </li>
            ))}
          </ol>
        </section>
      )}
    </section>
  );
}

function TrendChart({ sessions, language, description }: {
  sessions: SessionHistoryRecord[];
  language: Language;
  description: string;
}) {
  const width = 720;
  const height = 250;
  const left = 54;
  const right = 18;
  const top = 14;
  const bottom = 38;
  const chartWidth = width - left - right;
  const chartHeight = height - top - bottom;
  const values = sessions.map((session) => session.setMean / 1000);
  const valueMin = Math.min(...values);
  const valueMax = Math.max(...values);
  const padding = Math.max((valueMax - valueMin) * 0.18, valueMax * 0.08, 0.05);
  const min = Math.max(0, valueMin - padding);
  const max = valueMax + padding;
  const range = max - min || 1;
  const points = values.map((value, index) => ({
    x: sessions.length === 1 ? left + chartWidth / 2 : left + (index / (sessions.length - 1)) * chartWidth,
    y: top + ((max - value) / range) * chartHeight,
  }));
  const path = points.map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`).join(" ");
  const xLabelIndexes = sessions.length <= 5
    ? sessions.map((_, index) => index)
    : Array.from(new Set([0, Math.round((sessions.length - 1) / 4), Math.round((sessions.length - 1) / 2), Math.round(((sessions.length - 1) * 3) / 4), sessions.length - 1]));
  const locale = language === "pt-BR" ? "pt-BR" : "en-US";

  return (
    <div className="w-full overflow-x-auto">
      <svg
        className="min-w-[540px]"
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={description}
      >
        {[0, 1, 2, 3].map((tick) => {
          const y = top + (tick / 3) * chartHeight;
          const value = max - (tick / 3) * range;
          return (
            <g key={tick}>
              <line x1={left} x2={width - right} y1={y} y2={y} stroke="#262626" strokeWidth="1" />
              <text x={left - 10} y={y + 4} textAnchor="end" fill="#737373" fontSize="10">{value.toFixed(1)}s</text>
            </g>
          );
        })}
        <path d={path} fill="none" stroke="#14b8a6" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        {points.map((point, index) => (
          <circle key={sessions[index].id} cx={point.x} cy={point.y} r="4" fill="#14b8a6" stroke="#0a0a0b" strokeWidth="2">
            <title>{`${localizedDate(sessions[index].timestamp, language)} · ${(values[index]).toFixed(2)}s`}</title>
          </circle>
        ))}
        {xLabelIndexes.map((index) => (
          <text
            key={sessions[index].id}
            x={points[index].x}
            y={height - 12}
            textAnchor={index === 0 ? "start" : index === sessions.length - 1 ? "end" : "middle"}
            fill="#737373"
            fontSize="10"
          >
            {new Intl.DateTimeFormat(locale, { month: "short", day: "numeric" }).format(new Date(sessions[index].timestamp))}
          </text>
        ))}
      </svg>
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

function SmallMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-neutral-800 bg-neutral-900/60 px-3 py-2">
      <p className="text-[10px] text-neutral-500">{label}</p>
      <p className="mt-1 font-mono text-xs tabular-nums text-neutral-300">{value}</p>
    </div>
  );
}
