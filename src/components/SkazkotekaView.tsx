import React, {useEffect, useMemo, useState} from 'react';
import {
  Play,
  Pause,
  Volume2,
  BookMarked,
  CheckCircle2,
  Sparkles,
  ChevronRight,
} from 'lucide-react';
import {
  DialectWord,
  ONOMASTICON_WORDS,
  RouteId,
  SKAZKOTEKA_ITEMS,
  SkazkotekaStory,
} from '../data/museumData';
import {izbaAudio} from '../lib/audioEngine';
import {JourneyState} from '../lib/journeyState';

interface SkazkotekaViewProps {
  state: JourneyState;
  initialItemId?: string;
  onMarkHeard: (storyId: string) => void;
  onCollectWord: (wordId: string) => void;
  onNavigate: (route: RouteId) => void;
}

/**
 * Подсвечивает народные и устаревшие слова прямо внутри живого текста — приём из «Чёрной книги» (Morteshka).
 */
function renderHighlightedParagraph(
  text: string,
  wordIds: string[],
  collectedWords: string[],
  onSelectWord: (word: DialectWord) => void
): React.ReactNode {
  const words = wordIds
    .map((id) => ONOMASTICON_WORDS.find((w) => w.id === id))
    .filter((w): w is DialectWord => Boolean(w));

  if (words.length === 0) return text;

  const stems: Array<{stem: string; word: DialectWord}> = [];
  for (const w of words) {
    const base = w.word.split(' ')[0].toLowerCase();
    // берём корень 4-5 символов, чтобы ловить падежные формы (куделя -> кудели, веретено -> веретено)
    const root = base.length > 5 ? base.slice(0, base.length - 1) : base.slice(0, 4);
    stems.push({stem: root, word: w});
  }

  const tokens = text.split(/(\s+|[.,;:!?«»—–()]+)/);
  return tokens.map((tok, idx) => {
    const clean = tok.toLowerCase();
    const match = stems.find((s) => clean.length >= s.stem.length && clean.startsWith(s.stem));
    if (!match) return <React.Fragment key={idx}>{tok}</React.Fragment>;

    const already = collectedWords.includes(match.word.id);
    return (
      <button
        key={idx}
        type="button"
        onClick={() => onSelectWord(match.word)}
        className={`inline cursor-pointer border-b border-dotted px-0.5 transition-colors ${
          already
            ? 'border-[#E7B764]/80 text-[#F3D28C]'
            : 'border-[#E7B764] bg-[#E7B764]/12 text-[#F3D28C] hover:bg-[#E7B764]/25'
        }`}
        title={`Узнать слово «${match.word.word}»`}
      >
        {tok}
      </button>
    );
  });
}

export const SkazkotekaView: React.FC<SkazkotekaViewProps> = ({
  state,
  initialItemId,
  onMarkHeard,
  onCollectWord,
  onNavigate,
}) => {
  const startStory = useMemo(
    () => SKAZKOTEKA_ITEMS.find((s) => s.id === initialItemId || s.qrSlug === initialItemId) || SKAZKOTEKA_ITEMS[0],
    [initialItemId]
  );

  const [activeStory, setActiveStory] = useState<SkazkotekaStory>(startStory);
  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [selectedWord, setSelectedWord] = useState<DialectWord | null>(null);

  useEffect(() => {
    if (initialItemId) {
      const found = SKAZKOTEKA_ITEMS.find(
        (s) => s.id === initialItemId || s.qrSlug === initialItemId
      );
      if (found) setActiveStory(found);
    }
  }, [initialItemId]);

  useEffect(() => {
    return () => {
      izbaAudio.stop();
    };
  }, []);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setElapsedSec((prev) => {
        const next = prev + 1;
        if (next >= 8) {
          onMarkHeard(activeStory.id);
        }
        return next >= 45 ? 0 : next;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isPlaying, activeStory.id, onMarkHeard]);

  const handleSelectStory = (story: SkazkotekaStory) => {
    izbaAudio.stop();
    setIsPlaying(false);
    setElapsedSec(0);
    setActiveStory(story);
    const firstWord = ONOMASTICON_WORDS.find((w) => w.id === story.wordIds[0]) || null;
    setSelectedWord(firstWord);
  };

  const togglePlay = () => {
    if (isPlaying) {
      izbaAudio.stop();
      setIsPlaying(false);
    } else {
      izbaAudio.start(activeStory.soundMode);
      setIsPlaying(true);
      onMarkHeard(activeStory.id);
    }
  };

  const handleWordClick = (word: DialectWord) => {
    setSelectedWord(word);
    onCollectWord(word.id);
  };

  const isHeard = state.heardStories.includes(activeStory.id);
  const storyWords = activeStory.wordIds
    .map((id) => ONOMASTICON_WORDS.find((w) => w.id === id))
    .filter((w): w is DialectWord => Boolean(w));

  return (
    <div className="space-y-8 pb-12">
      {/* Заголовок модуля */}
      <div className="flex flex-col gap-3 border-b border-[#E7B764]/15 pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-ui text-xs uppercase tracking-[0.2em] text-[#E7B764]">
            Модуль I · Иммерсивный звук избы
          </p>
          <h1 className="font-display text-3xl text-[#FAF2E3] sm:text-4xl">Сказкотека</h1>
          <p className="mt-1 font-book text-sm text-[#D8CBB6]">
            Выберите предмет в избе, включите звуковую атмосферу и нажимайте на золотые слова в
            тексте — они пополнят ваш словарь.
          </p>
        </div>
        <div className="font-ui text-xs text-[#B3A48D]">
          Прослушано историй:{' '}
          <span className="text-[#E7B764]">
            {state.heardStories.length} / {SKAZKOTEKA_ITEMS.length}
          </span>
        </div>
      </div>

      {/* Выбор предмета */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {SKAZKOTEKA_ITEMS.map((item) => {
          const active = item.id === activeStory.id;
          const done = state.heardStories.includes(item.id);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectStory(item)}
              className={`flex flex-col justify-between rounded-lg border p-3.5 text-left transition-all ${
                active
                  ? 'border-[#E7B764] bg-[#241B14] shadow-[0_0_24px_rgba(231,183,100,0.12)]'
                  : 'border-[#E7B764]/15 bg-[#19130E] hover:border-[#E7B764]/45'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <span className="font-ui text-[11px] uppercase tracking-[0.12em] text-[#E7B764]">
                  QR · {item.qrSlug}
                </span>
                {done && <CheckCircle2 className="h-4 w-4 shrink-0 text-[#E7B764]" />}
              </div>
              <div className="mt-2">
                <div className="font-display text-lg leading-snug text-[#FAF2E3]">
                  {item.objectName}
                </div>
                <div className="mt-0.5 font-ui text-[11px] text-[#B3A48D]">{item.durationLabel}</div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Главный камерный экран Сказкотеки */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Левая колонка: Камерный плеер с картиной */}
        <div className="izba-frame flex flex-col justify-between rounded-xl bg-gradient-to-b from-[#16231C] via-[#15120F] to-[#14100D] p-6 lg:col-span-5">
          <div className="space-y-5 text-center">
            <p className="font-ui text-[11px] uppercase tracking-[0.2em] text-[#E7B764]">
              {activeStory.locationInIzba}
            </p>

            {/* Арочный медальон картины (прямая отсылка к промо-ролику в эстетике масла) */}
            <div className="relative mx-auto w-56 sm:w-64">
              <div
                className={`overflow-hidden rounded-t-full rounded-b-lg border-2 transition-all duration-700 ${
                  isPlaying
                    ? 'border-[#E7B764] shadow-[0_0_40px_rgba(231,183,100,0.28)]'
                    : 'border-[#E7B764]/45'
                }`}
              >
                <img
                  src={activeStory.artifactImage}
                  alt={activeStory.objectName}
                  className="aspect-[4/5] w-full object-cover"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <h2 className="font-display text-3xl text-[#FAF2E3]">{activeStory.title}</h2>
              <p className="font-poem text-lg italic text-[#E7B764]">{activeStory.epigraph}</p>
            </div>
          </div>

          {/* Живой аудио-плеер */}
          <div className="mt-6 space-y-4 border-t border-[#E7B764]/15 pt-5">
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={togglePlay}
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#E7B764] text-[#14100D] shadow-lg transition-transform hover:scale-105 hover:bg-[#F3D28C]"
                aria-label={isPlaying ? 'Поставить на паузу' : 'Включить звуковую картину'}
              >
                {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="ml-0.5 h-5 w-5" />}
              </button>
              <div className="flex-1 space-y-1.5">
                <div className="flex items-center justify-between font-ui text-xs text-[#D8CBB6]">
                  <span className="flex items-center gap-1.5">
                    <Volume2 className="h-3.5 w-3.5 text-[#E7B764]" />
                    {isPlaying ? 'Звучит атмосфера избы…' : 'Нажмите, чтобы оживить избу'}
                  </span>
                  <span className="tabular-nums text-[#E7B764]">
                    0:{String(elapsedSec).padStart(2, '0')} / 0:45
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#2C2119]">
                  <div
                    className="h-full bg-[#E7B764] transition-all duration-300"
                    style={{width: `${Math.min(100, (elapsedSec / 45) * 100)}%`}}
                  />
                </div>
              </div>
            </div>

            <p className="font-ui text-xs leading-relaxed text-[#B3A48D]">
              {activeStory.soundDescription}
            </p>

            {!isHeard && (
              <button
                type="button"
                onClick={() => onMarkHeard(activeStory.id)}
                className="w-full rounded border border-[#E7B764]/35 py-2 font-ui text-xs text-[#E7B764] transition-colors hover:bg-[#E7B764]/10"
              >
                Отметить историю как прослушанную (чтение без звука)
              </button>
            )}
          </div>
        </div>

        {/* Правая колонка: Текст с живой подсветкой диалектов + Выписка из словаря */}
        <div className="flex flex-col justify-between gap-6 lg:col-span-7">
          <div className="izba-frame rounded-xl bg-[#1B140F] p-6 sm:p-8">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-[#E7B764]/15 pb-3">
              <span className="font-ui text-xs uppercase tracking-[0.16em] text-[#E7B764]">
                Запись для чтения и титры
              </span>
              <span className="font-ui text-xs text-[#B3A48D]">
                Нажмите на подсвеченное слово для пояснения
              </span>
            </div>

            <div className="space-y-4 font-book text-base leading-[1.78] text-[#EDE2CF] sm:text-[1.06rem]">
              {activeStory.paragraphs.map((p, idx) => (
                <p key={idx} className={idx === 0 ? 'dropcap' : ''}>
                  {renderHighlightedParagraph(
                    p,
                    activeStory.wordIds,
                    state.collectedWords,
                    handleWordClick
                  )}
                </p>
              ))}
            </div>

            {/* От быта к строчке */}
            <div className="mt-6 rounded-lg border-l-2 border-[#C44A2D] bg-[#241A13] p-4">
              <div className="font-ui text-xs uppercase tracking-[0.14em] text-[#E7B764]">
                От предмета быта — к стиху
              </div>
              <p className="mt-1 font-book text-sm leading-relaxed text-[#D8CBB6]">
                {activeStory.fromLifeToVerse}
              </p>
            </div>
          </div>

          {/* Встроенный словарь главы (Ономастикон) */}
          <div className="izba-frame rounded-xl bg-[#19130F] p-5 sm:p-6">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-ui text-xs uppercase tracking-[0.15em] text-[#E7B764]">
                <BookMarked className="h-4 w-4" />
                <span>Словарик Арины к этой сцене</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {storyWords.map((w) => {
                  const active = selectedWord?.id === w.id;
                  const saved = state.collectedWords.includes(w.id);
                  return (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() => handleWordClick(w)}
                      className={`rounded border px-2.5 py-1 font-ui text-xs transition-colors ${
                        active
                          ? 'border-[#E7B764] bg-[#E7B764] font-medium text-[#14100D]'
                          : saved
                            ? 'border-[#E7B764]/45 bg-[#E7B764]/12 text-[#F3D28C]'
                            : 'border-[#E7B764]/25 text-[#D8CBB6] hover:border-[#E7B764]/60'
                      }`}
                    >
                      {w.word}
                    </button>
                  );
                })}
              </div>
            </div>

            {selectedWord ? (
              <div className="rounded-lg border border-[#E7B764]/20 bg-[#14100D]/80 p-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-display text-2xl text-[#FAF2E3]">{selectedWord.word}</h3>
                  <span className="font-ui text-xs italic text-[#B3A48D]">
                    {selectedWord.partOfSpeech}
                  </span>
                </div>
                <p className="mt-2 font-book text-sm leading-relaxed text-[#EDE2CF]">
                  {selectedWord.meaning}
                </p>
                <p className="mt-2 font-book text-xs leading-relaxed text-[#E7B764]">
                  В Кобрино: {selectedWord.kobrinoNote}
                </p>
              </div>
            ) : (
              <p className="font-book text-sm text-[#B3A48D]">
                Нажмите на любое слово в тексте или выберите кнопку выше, чтобы добавить его в свой
                словарь.
              </p>
            )}

            <div className="mt-4 flex items-center justify-between border-t border-[#E7B764]/10 pt-3">
              <span className="flex items-center gap-1.5 font-ui text-xs text-[#B3A48D]">
                <Sparkles className="h-3.5 w-3.5 text-[#E7B764]" />
                Открыто слов: {state.collectedWords.length} из {ONOMASTICON_WORDS.length}
              </span>
              <button
                type="button"
                onClick={() => onNavigate('lab')}
                className="inline-flex items-center gap-1 font-ui text-xs font-medium text-[#E7B764] hover:text-[#F3D28C]"
              >
                <span>К Лаборатории слова</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
