import React, {useEffect, useMemo, useRef, useState} from 'react';
import {
  Maximize2,
  CheckCircle2,
  BookOpen,
  Sparkles,
  ArrowRight,
  ScrollText,
} from 'lucide-react';
import {
  LAB_VERSES,
  LabVerseChallenge,
  ONOMASTICON_WORDS,
  RouteId,
} from '../data/museumData';
import {JourneyState} from '../lib/journeyState';
import {ArtImage} from './ArtImage';
import {OrnamentDivider} from './ornaments';
import {track} from '../lib/analytics';

const KIOSK_IDLE_MS = 60_000;
const HOLD_EXIT_MS = 800;

interface LabViewProps {
  state: JourneyState;
  initialVerseId?: string;
  initialTabletMode?: boolean;
  onSolveVerse: (
    verseId: string,
    chosenWord: string,
    isCorrect: boolean,
    unlockedWordId?: string
  ) => void;
  onNavigate: (route: RouteId) => void;
}

export const LabView: React.FC<LabViewProps> = ({
  state,
  initialVerseId,
  initialTabletMode = false,
  onSolveVerse,
  onNavigate,
}) => {
  const startVerse = useMemo(
    () => LAB_VERSES.find((v) => v.id === initialVerseId) || LAB_VERSES[0],
    [initialVerseId]
  );

  const [activeVerse, setActiveVerse] = useState<LabVerseChallenge>(startVerse);
  const [subTab, setSubTab] = useState<'workshop' | 'lexicon'>('workshop');
  const [tabletMode, setTabletMode] = useState(initialTabletMode);

  // Локальное эфемерное состояние для режима планшета в избе (без записи в localStorage)
  const [kioskVerseChoices, setKioskVerseChoices] = useState<Record<string, string>>({});
  const [kioskSolvedVerses, setKioskSolvedVerses] = useState<string[]>([]);

  // Прогресс удержания кнопки выхода из режима планшета
  const [holdProgress, setHoldProgress] = useState(0);
  const holdStartRef = useRef<number | null>(null);
  const holdRafRef = useRef<number | null>(null);

  useEffect(() => {
    if (initialVerseId) {
      const found = LAB_VERSES.find((v) => v.id === initialVerseId);
      if (found) setActiveVerse(found);
    }
  }, [initialVerseId]);

  useEffect(() => {
    if (initialTabletMode) setTabletMode(true);
  }, [initialTabletMode]);

  const cancelHoldExit = () => {
    holdStartRef.current = null;
    if (holdRafRef.current !== null) {
      window.cancelAnimationFrame(holdRafRef.current);
      holdRafRef.current = null;
    }
    setHoldProgress(0);
  };

  const exitTabletMode = () => {
    cancelHoldExit();
    setKioskVerseChoices({});
    setKioskSolvedVerses([]);
    setTabletMode(false);
  };

  const startHoldExit = () => {
    cancelHoldExit();
    holdStartRef.current = performance.now();
    const tick = (now: number) => {
      if (holdStartRef.current === null) return;
      const elapsed = now - holdStartRef.current;
      const pct = Math.min(1, elapsed / HOLD_EXIT_MS);
      setHoldProgress(pct);
      if (pct >= 1) {
        exitTabletMode();
        return;
      }
      holdRafRef.current = window.requestAnimationFrame(tick);
    };
    holdRafRef.current = window.requestAnimationFrame(tick);
  };

  useEffect(() => {
    return () => cancelHoldExit();
  }, []);

  // Блокировка прокрутки фона в режиме планшета
  useEffect(() => {
    if (!tabletMode) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [tabletMode]);

  // Wake Lock API в режиме планшета
  useEffect(() => {
    if (!tabletMode) return;
    let sentinel: WakeLockSentinel | null = null;
    let disposed = false;

    const acquire = async () => {
      if (disposed || document.visibilityState !== 'visible') return;
      try {
        if ('wakeLock' in navigator && navigator.wakeLock?.request) {
          sentinel = await navigator.wakeLock.request('screen');
        }
      } catch {
        // Wake Lock может быть не поддержан или отклонён
      }
    };

    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        void acquire();
      }
    };

    void acquire();
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      disposed = true;
      document.removeEventListener('visibilitychange', onVisibility);
      if (sentinel) {
        void sentinel.release().catch(() => undefined);
        sentinel = null;
      }
    };
  }, [tabletMode]);

  // Автосброс после 60 с простоя в режиме планшета
  useEffect(() => {
    if (!tabletMode) return;
    let timer = window.setTimeout(() => {
      setKioskVerseChoices({});
      setKioskSolvedVerses([]);
      setActiveVerse(LAB_VERSES[0]);
    }, KIOSK_IDLE_MS);

    const resetIdle = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        setKioskVerseChoices({});
        setKioskSolvedVerses([]);
        setActiveVerse(LAB_VERSES[0]);
      }, KIOSK_IDLE_MS);
    };

    window.addEventListener('pointerdown', resetIdle, {passive: true});
    window.addEventListener('keydown', resetIdle);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('pointerdown', resetIdle);
      window.removeEventListener('keydown', resetIdle);
    };
  }, [tabletMode]);

  const activeChoices = tabletMode ? kioskVerseChoices : state.verseChoices;
  const activeSolved = tabletMode ? kioskSolvedVerses : state.solvedVerses;

  const chosenWord = activeChoices[activeVerse.id];
  const chosenOption = activeVerse.options.find((o) => o.word === chosenWord);
  const isSolved = activeSolved.includes(activeVerse.id);

  const handleChoose = (option: LabVerseChallenge['options'][number]) => {
    if (tabletMode) {
      setKioskVerseChoices((prev) => ({...prev, [activeVerse.id]: option.word}));
      if (option.isCorrect) {
        setKioskSolvedVerses((prev) =>
          prev.includes(activeVerse.id) ? prev : [...prev, activeVerse.id]
        );
      }
      return;
    }

    onSolveVerse(
      activeVerse.id,
      option.word,
      option.isCorrect,
      option.isCorrect ? activeVerse.dialectWordId : undefined
    );
    if (option.isCorrect) {
      track('verse_solved', {verseId: activeVerse.id});
    }
  };

  const enterTabletMode = () => {
    setKioskVerseChoices({});
    setKioskSolvedVerses([]);
    setActiveVerse(LAB_VERSES[0]);
    setTabletMode(true);
  };

  const ringRadius = 9;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - holdProgress);

  const paperContent = (
    <div
      className={`parchment-frame relative rounded-xl p-6 sm:p-10 ${
        tabletMode ? 'mx-auto max-w-4xl shadow-2xl' : ''
      }`}
    >
      {/* Шапка пергаментного листа (отсылка к планшету в промо-ролике) */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#8B6234]/25 pb-4">
        <div className="flex items-center gap-3">
          <span className="h-px w-8 bg-[#8B6234]/50" />
          <span className="font-ritual text-xs font-medium text-[#7A4B26]">
            Лаборатория слова
          </span>
          <span className="h-px w-8 bg-[#8B6234]/50" />
        </div>

        {!tabletMode && (
          <button
            type="button"
            onClick={enterTabletMode}
            className="inline-flex items-center gap-1.5 rounded border border-[#8B6234]/35 bg-[#E6D9C2]/70 px-3 py-1.5 font-ui text-xs font-medium text-[#3D2918] transition-colors hover:bg-[#DFCEB1]"
          >
            <Maximize2 className="h-3.5 w-3.5" />
            <span>Режим планшета в избе</span>
          </button>
        )}
      </div>

      {/* Переключатель строк */}
      <div className="mt-5 flex flex-wrap gap-2">
        {LAB_VERSES.map((v, idx) => {
          const active = v.id === activeVerse.id;
          const solved = activeSolved.includes(v.id);
          return (
            <button
              key={v.id}
              type="button"
              onClick={() => setActiveVerse(v)}
              className={`inline-flex items-center gap-1.5 rounded border px-3 py-1.5 font-ui text-xs transition-all ${
                active
                  ? 'border-[#211912] bg-[#211912] text-[#EFE5D2]'
                  : solved
                    ? 'border-[#9C422B]/50 bg-[#9C422B]/10 text-[#6F2D1C]'
                    : 'border-[#8B6234]/30 bg-white/40 text-[#4B3927] hover:border-[#8B6234]'
              }`}
            >
              <span>{idx + 1}.</span>
              <span>{v.title}</span>
              {solved && <CheckCircle2 className="h-3.5 w-3.5 text-[#9C422B]" />}
            </button>
          );
        })}
      </div>

      {/* Главная поэтическая строка */}
      <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:items-center">
        <div className="space-y-6 lg:col-span-7">
          <div className="font-ui text-xs uppercase tracking-[0.14em] text-[#6E5B45]">
            {activeVerse.sourcePoem}
          </div>

          <div className="font-poem text-3xl leading-[1.32] text-[#211912] sm:text-4xl">
            <span>{activeVerse.beforeBlank} </span>
            <span
              className={`inline-block min-w-[130px] border-b-2 px-2 text-center font-semibold transition-colors ${
                chosenOption
                  ? chosenOption.isCorrect
                    ? 'border-[#9C422B] text-[#9C422B]'
                    : 'border-[#6E5641] text-[#6E5641]'
                  : 'border-[#8B6234]/60 text-[#8B6234]'
              }`}
            >
              {chosenWord ? chosenWord : '________'}
            </span>
            <span> {activeVerse.afterBlank}</span>
          </div>

          {/* Кнопки вариантов слов */}
          <div className="grid gap-3 sm:grid-cols-3">
            {activeVerse.options.map((opt) => {
              const selected = chosenWord === opt.word;
              return (
                <button
                  key={opt.word}
                  type="button"
                  onClick={() => handleChoose(opt)}
                  className={`rounded-lg border px-4 py-3 text-center font-poem text-2xl transition-all ${
                    selected
                      ? opt.isCorrect
                        ? 'shimmer-done border-[#9C422B] bg-[#9C422B] text-[#FAF3E8] shadow-md'
                        : 'shake-soft border-[#3D2E22] bg-[#3D2E22] text-[#EFE5D2]'
                      : 'border-[#8B6234]/40 bg-[#FAF4E8]/75 text-[#211912] hover:border-[#9C422B] hover:bg-[#FAF4E8]'
                  }`}
                >
                  {opt.word}
                </button>
              );
            })}
          </div>

          {/* Отклик и этимология */}
          {chosenOption ? (
            <div
              className={`rounded-lg border p-4 ${
                chosenOption.isCorrect
                  ? 'shimmer-done border-[#9C422B]/40 bg-[#9C422B]/8 text-[#2D1A13]'
                  : 'shake-soft border-[#8B6234]/35 bg-[#E7DAC3]/70 text-[#33271D]'
              }`}
            >
              <p className="font-book text-sm font-medium leading-relaxed">{chosenOption.note}</p>
              {chosenOption.isCorrect && (
                <p className="mt-2 border-t border-[#9C422B]/20 pt-2 font-book text-sm leading-relaxed text-[#4C3427]">
                  {activeVerse.etymology}
                </p>
              )}
            </div>
          ) : (
            <p className="font-book text-sm italic text-[#6D5B47]">
              Выберите народное слово, которое звучит в пушкинской строке и хранит память кобринской
              речи.
            </p>
          )}
        </div>

        {/* Живая картина к строке */}
        <div className="lg:col-span-5">
          <div className="overflow-hidden rounded-lg border border-[#8B6234]/40 bg-[#1B140F] shadow-lg">
            <ArtImage
              src={activeVerse.linkedPainting}
              alt={activeVerse.title}
              sizes="(max-width: 1024px) 100vw, 400px"
              className={`aspect-[4/3] w-full object-cover transition-all duration-700 ${
                isSolved ? 'opacity-100 saturate-100' : 'opacity-80 saturate-75'
              }`}
            />
            <div className="border-t border-[#E7B764]/20 bg-[#18120E] px-4 py-2.5 text-xs font-ui text-[#D8CBB6]">
              {isSolved
                ? 'Нить строки вплетена в ваш клубок'
                : 'Подберите точное слово, чтобы оживить сцену'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  if (tabletMode) {
    return (
      <div className="fixed inset-0 z-50 overflow-y-auto bg-[#14100D]/96 p-4 backdrop-blur-sm sm:p-8">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3 pb-4 text-xs font-ui text-[#B3A48D]">
          <span>Экспозиционный режим планшета · Изба в Кобрино</span>
          <div className="flex items-center gap-4">
            <span>
              Разобрано строк: {kioskSolvedVerses.length} / {LAB_VERSES.length}
            </span>
            <button
              type="button"
              onPointerDown={startHoldExit}
              onPointerUp={cancelHoldExit}
              onPointerLeave={cancelHoldExit}
              onPointerCancel={cancelHoldExit}
              onContextMenu={(e) => e.preventDefault()}
              className="inline-flex select-none touch-none items-center gap-2 rounded border border-[#E7B764]/35 bg-[#1B140F] px-3 py-1.5 font-ui text-xs text-[#EDE2CF] transition-colors hover:border-[#E7B764]"
            >
              <svg className="h-5 w-5 -rotate-90" viewBox="0 0 24 24" aria-hidden="true">
                <circle
                  cx="12"
                  cy="12"
                  r={ringRadius}
                  fill="none"
                  stroke="rgba(231,183,100,0.25)"
                  strokeWidth="2.5"
                />
                <circle
                  cx="12"
                  cy="12"
                  r={ringRadius}
                  fill="none"
                  stroke="#E7B764"
                  strokeWidth="2.5"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringOffset}
                  strokeLinecap="round"
                />
              </svg>
              <span>Выйти (удерживать)</span>
            </button>
          </div>
        </div>
        {paperContent}
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-12">
      {/* Шапка модуля */}
      <div className="flex flex-col gap-4 border-b border-[#E7B764]/15 pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-ritual text-[11px] text-[#E7B764]">
            Модуль II · Понимание речи
          </p>
          <h1 className="font-folk text-3xl text-[#FAF2E3] sm:text-4xl">
            Лаборатория слова
          </h1>
          <p className="mt-1 font-book text-sm text-[#D8CBB6]">
            Сравните народные слова с книжными синонимами и соберите собственный словарь кобринской
            избы.
          </p>
        </div>

        {/* Переключатель: Конструктор / Словарь */}
        <div className="inline-flex rounded-lg border border-[#E7B764]/20 bg-[#1B140F] p-1">
          <button
            type="button"
            onClick={() => setSubTab('workshop')}
            className={`inline-flex items-center gap-1.5 rounded px-3 py-1.5 font-ui text-xs transition-colors ${
              subTab === 'workshop'
                ? 'bg-[#E7B764] font-medium text-[#14100D]'
                : 'text-[#D8CBB6] hover:text-[#FAF2E3]'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span>Конструктор строк</span>
          </button>
          <button
            type="button"
            onClick={() => setSubTab('lexicon')}
            className={`inline-flex items-center gap-1.5 rounded px-3 py-1.5 font-ui text-xs transition-colors ${
              subTab === 'lexicon'
                ? 'bg-[#E7B764] font-medium text-[#14100D]'
                : 'text-[#D8CBB6] hover:text-[#FAF2E3]'
            }`}
          >
            <ScrollText className="h-3.5 w-3.5" />
            <span>
              Словарь ({state.collectedWords.length}/{ONOMASTICON_WORDS.length})
            </span>
          </button>
        </div>
      </div>

      {subTab === 'workshop' ? (
        <>
          {paperContent}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#E7B764]/15 bg-[#19130F] px-5 py-4">
            <div className="flex items-center gap-2 font-ui text-xs text-[#D8CBB6]">
              <Sparkles className="h-4 w-4 text-[#E7B764]" />
              <span>
                Разобрано строк: {state.solvedVerses.length} из {LAB_VERSES.length} · Собрано слов:{' '}
                {state.collectedWords.length}
              </span>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('ar')}
              className="inline-flex items-center gap-2 rounded bg-[#E7B764] px-4 py-2 font-ui text-xs font-medium text-[#14100D] transition-colors hover:bg-[#F3D28C]"
            >
              <span>Выйти во двор к героям</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </>
      ) : (
        /* Полный фольклорный словарь старинных слов */
        <>
          <OrnamentDivider label="Словарь" />
          <div className="grid gap-4 md:grid-cols-2">
          {ONOMASTICON_WORDS.map((word) => {
            const collected = state.collectedWords.includes(word.id);
            return (
              <div
                key={word.id}
                className={`rounded-xl border p-5 transition-colors ${
                  collected
                    ? 'border-[#E7B764]/45 bg-[#1E1712]'
                    : 'border-[#E7B764]/15 bg-[#17120E]/80'
                }`}
              >
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="font-display text-2xl text-[#FAF2E3]">{word.word}</h3>
                  <span
                    className={`font-ui text-[11px] ${
                      collected ? 'text-[#E7B764]' : 'text-[#8A7C66]'
                    }`}
                  >
                    {collected ? 'В вашем словаре' : word.partOfSpeech}
                  </span>
                </div>
                <p className="mt-2 font-book text-sm leading-relaxed text-[#D8CBB6]">
                  {word.meaning}
                </p>
                <p className="mt-2 font-book text-xs leading-relaxed text-[#B3A48D]">
                  {word.kobrinoNote}
                </p>
                {word.pushkinLine && (
                  <p className="mt-2.5 border-t border-[#E7B764]/10 pt-2 font-poem text-base italic text-[#E7B764]">
                    {word.pushkinLine}
                  </p>
                )}
              </div>
            );
          })}
          </div>
        </>
      )}
    </div>
  );
};
