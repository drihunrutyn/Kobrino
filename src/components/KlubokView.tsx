import React, {useEffect, useState} from 'react';
import {Download, Sparkles, CheckCircle2, ArrowRight, RotateCcw} from 'lucide-react';
import {
  AR_HEROES,
  LAB_VERSES,
  ONOMASTICON_WORDS,
  RouteId,
  SKAZKOTEKA_ITEMS,
} from '../data/museumData';
import {JourneyState, ProgressSummary} from '../lib/journeyState';
import {renderPostcardDataUrl} from '../lib/postcardCanvas';

interface KlubokViewProps {
  state: JourneyState;
  progress: ProgressSummary;
  onChangeVisitorName: (name: string) => void;
  onResetJourney: () => void;
  onNavigate: (route: RouteId) => void;
}

export const KlubokView: React.FC<KlubokViewProps> = ({
  state,
  progress,
  onChangeVisitorName,
  onResetJourney,
  onNavigate,
}) => {
  const solvedList = LAB_VERSES.filter((v) => state.solvedVerses.includes(v.id));
  const unlockedHeroes = AR_HEROES.filter((h) => state.unlockedHeroes.includes(h.id));

  const [selectedQuoteId, setSelectedQuoteId] = useState<string>(
    solvedList[0]?.id || LAB_VERSES[0].id
  );
  const [selectedArtId, setSelectedArtId] = useState<string>(
    unlockedHeroes[0]?.id || 'arina'
  );
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [rendering, setRendering] = useState<boolean>(false);

  const activeVerse = LAB_VERSES.find((v) => v.id === selectedQuoteId) || LAB_VERSES[0];
  const activeHero = AR_HEROES.find((h) => h.id === selectedArtId);

  const quoteText = `${activeVerse.beforeBlank} ${activeVerse.correctWord} ${activeVerse.afterBlank}`;
  const artworkSrc = activeHero ? activeHero.image : './art/arina-storyteller.jpg';
  const heroLabel = activeHero ? activeHero.name : 'Арина Родионовна';

  const collectedWordNames = ONOMASTICON_WORDS.filter((w) =>
    state.collectedWords.includes(w.id)
  ).map((w) => w.word);

  useEffect(() => {
    let cancelled = false;
    setRendering(true);
    void renderPostcardDataUrl({
      visitorName: state.visitorName,
      quote: quoteText,
      heroName: heroLabel,
      artworkSrc,
      wordsSummary: collectedWordNames,
      threadsDone: progress.threadsDone,
      threadsTotal: progress.threadsTotal,
    }).then((url) => {
      if (!cancelled) {
        setPreviewUrl(url);
        setRendering(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [
    state.visitorName,
    quoteText,
    heroLabel,
    artworkSrc,
    progress.threadsDone,
    progress.threadsTotal,
    collectedWordNames.join(','),
  ]);

  const handleDownload = () => {
    if (!previewUrl) return;
    const link = document.createElement('a');
    link.href = previewUrl;
    link.download = 'kod-ariny-otkrytka-kobrino.png';
    link.click();
  };

  const handleReset = () => {
    if (window.confirm('Стереть прогресс и начать новый клубок?')) {
      onResetJourney();
      setSelectedQuoteId(LAB_VERSES[0].id);
      setSelectedArtId('arina');
    }
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Шапка */}
      <div className="flex flex-col gap-3 border-b border-[#E7B764]/15 pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-ui text-xs uppercase tracking-[0.2em] text-[#E7B764]">
            Сквозная механика · Финальное полотно
          </p>
          <h1 className="font-display text-3xl text-[#FAF2E3] sm:text-4xl">
            Клубок и памятная открытка
          </h1>
          <p className="mt-1 font-book text-sm text-[#D8CBB6]">
            Каждая услышанная история, разгаданная строка и герой вплетают нить в общий узор.
          </p>
        </div>
        <div className="font-ui text-xs text-[#E7B764]">
          Сплетено: {progress.percent}% ({progress.threadsDone}/{progress.threadsTotal} нитей)
        </div>
      </div>

      {/* Визуальная карта сплетённого клубка */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="izba-frame flex flex-col justify-between rounded-xl bg-[#19130F] p-6 lg:col-span-5">
          <div className="space-y-5">
            <div className="relative overflow-hidden rounded-lg border border-[#E7B764]/25">
              <img
                src="./art/klubok-thread.jpg"
                alt="Золотой клубок Арины"
                className="h-52 w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#19130F] via-transparent to-transparent" />
              <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between">
                <span className="font-display text-xl text-[#FAF2E3]">Нити вашего пути</span>
                <span className="rounded bg-[#14100D]/85 px-2.5 py-0.5 font-ui text-xs text-[#E7B764]">
                  {progress.klubokReady ? 'Узор готов' : 'Собирается нить'}
                </span>
              </div>
            </div>

            {/* Три шкалы нитей */}
            <div className="space-y-3">
              <div className="rounded-lg border border-[#E7B764]/15 bg-[#14100D]/70 p-3.5">
                <div className="flex items-center justify-between text-xs font-ui">
                  <span className="text-[#EDE2CF]">I. Сказкотека (истории избы)</span>
                  <span className="text-[#E7B764]">
                    {progress.storiesDone} / {SKAZKOTEKA_ITEMS.length}
                  </span>
                </div>
                <div className="mt-2 flex gap-1.5">
                  {SKAZKOTEKA_ITEMS.map((item) => (
                    <div
                      key={item.id}
                      className={`h-1.5 flex-1 rounded-full ${
                        state.heardStories.includes(item.id) ? 'bg-[#E7B764]' : 'bg-[#2B2018]'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <div className="rounded-lg border border-[#E7B764]/15 bg-[#14100D]/70 p-3.5">
                <div className="flex items-center justify-between text-xs font-ui">
                  <span className="text-[#EDE2CF]">II. Лаборатория слова</span>
                  <span className="text-[#E7B764]">
                    {progress.versesDone} / {LAB_VERSES.length}
                  </span>
                </div>
                <div className="mt-2 flex gap-1.5">
                  {LAB_VERSES.map((v) => (
                    <div
                      key={v.id}
                      className={`h-1.5 flex-1 rounded-full ${
                        state.solvedVerses.includes(v.id) ? 'bg-[#C44A2D]' : 'bg-[#2B2018]'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <div className="rounded-lg border border-[#E7B764]/15 bg-[#14100D]/70 p-3.5">
                <div className="flex items-center justify-between text-xs font-ui">
                  <span className="text-[#EDE2CF]">III. AR-герои Лукоморья</span>
                  <span className="text-[#E7B764]">
                    {progress.heroesDone} / {AR_HEROES.length}
                  </span>
                </div>
                <div className="mt-2 flex gap-1.5">
                  {AR_HEROES.map((h) => (
                    <div
                      key={h.id}
                      className={`h-1.5 flex-1 rounded-full ${
                        state.unlockedHeroes.includes(h.id) ? 'bg-[#4E8367]' : 'bg-[#2B2018]'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>

          {!progress.klubokReady && (
            <div className="mt-5 rounded-lg border border-[#E7B764]/20 bg-[#221912] p-4">
              <div className="flex items-center gap-1.5 font-ui text-xs text-[#E7B764]">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Чтобы завершить полный узор</span>
              </div>
              <p className="mt-1 font-book text-xs leading-relaxed text-[#D8CBB6]">
                Откройте хотя бы по одному шагу в Сказкотеке, Лаборатории слова и AR-квесте — но
                открытку можно настроить уже сейчас.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {progress.storiesDone === 0 && (
                  <button
                    type="button"
                    onClick={() => onNavigate('skazkoteka')}
                    className="inline-flex items-center gap-1 rounded border border-[#E7B764]/40 px-2.5 py-1 font-ui text-[11px] text-[#F3D28C]"
                  >
                    <span>В Сказкотеку</span>
                    <ArrowRight className="h-3 w-3" />
                  </button>
                )}
                {progress.versesDone === 0 && (
                  <button
                    type="button"
                    onClick={() => onNavigate('lab')}
                    className="inline-flex items-center gap-1 rounded border border-[#E7B764]/40 px-2.5 py-1 font-ui text-[11px] text-[#F3D28C]"
                  >
                    <span>В Лабораторию</span>
                    <ArrowRight className="h-3 w-3" />
                  </button>
                )}
                {progress.heroesDone === 0 && (
                  <button
                    type="button"
                    onClick={() => onNavigate('ar')}
                    className="inline-flex items-center gap-1 rounded border border-[#E7B764]/40 px-2.5 py-1 font-ui text-[11px] text-[#F3D28C]"
                  >
                    <span>В AR-квест</span>
                    <ArrowRight className="h-3 w-3" />
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Конструктор и предпросмотр открытки */}
        <div className="izba-frame grid gap-6 rounded-xl bg-[#1A140F] p-6 lg:col-span-7 md:grid-cols-12">
          <div className="space-y-4 md:col-span-6">
            <div className="flex items-center gap-2 font-ui text-xs uppercase tracking-[0.15em] text-[#E7B764]">
              <CheckCircle2 className="h-4 w-4" />
              <span>Настройка памятной открытки</span>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="visitor-name"
                className="block font-ui text-xs text-[#D8CBB6]"
              >
                Имя гостя (необязательно)
              </label>
              <input
                id="visitor-name"
                type="text"
                value={state.visitorName}
                onChange={(e) => onChangeVisitorName(e.target.value)}
                placeholder="Например: Анна из Гатчины"
                maxLength={48}
                className="w-full rounded border border-[#E7B764]/30 bg-[#14100D] px-3 py-2 font-book text-sm text-[#FAF2E3] placeholder:text-[#8A7B64] focus:border-[#E7B764] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="verse-select"
                className="block font-ui text-xs text-[#D8CBB6]"
              >
                Строка на открытке
              </label>
              <select
                id="verse-select"
                value={selectedQuoteId}
                onChange={(e) => setSelectedQuoteId(e.target.value)}
                className="w-full rounded border border-[#E7B764]/30 bg-[#14100D] px-3 py-2 font-book text-sm text-[#FAF2E3] focus:border-[#E7B764] focus:outline-none"
              >
                {LAB_VERSES.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.title} ({v.correctWord})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="art-select"
                className="block font-ui text-xs text-[#D8CBB6]"
              >
                Портрет на полотне
              </label>
              <select
                id="art-select"
                value={selectedArtId}
                onChange={(e) => setSelectedArtId(e.target.value)}
                className="w-full rounded border border-[#E7B764]/30 bg-[#14100D] px-3 py-2 font-book text-sm text-[#FAF2E3] focus:border-[#E7B764] focus:outline-none"
              >
                <option value="arina">Арина Родионовна с золотым клубком</option>
                {AR_HEROES.map((h) => (
                  <option key={h.id} value={h.id}>
                    {h.name}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={handleDownload}
              disabled={!previewUrl || rendering}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-md bg-[#E7B764] px-4 py-3 font-ui text-sm font-medium text-[#14100D] transition-colors hover:bg-[#F3D28C] disabled:opacity-50"
            >
              <Download className="h-4 w-4" />
              <span>Скачать открытку (PNG)</span>
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="flex w-full items-center justify-center gap-2 rounded-md border border-[#E7B764]/30 px-4 py-2 font-ui text-xs text-[#D8CBB6] transition-colors hover:border-[#E7B764]/70 hover:text-[#FAF2E3]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Начать новый клубок</span>
            </button>

            <p className="font-ui text-[11px] leading-relaxed text-[#B3A48D]">
              Открытка формируется локально в браузере в высоком разрешении (1080×1440) и работает
              даже офлайн в музее.
            </p>
          </div>

          <div className="flex items-center justify-center md:col-span-6">
            {previewUrl ? (
              <img
                src={previewUrl}
                alt="Предпросмотр памятной открытки Код Арины"
                className="max-h-[430px] w-auto rounded-lg border border-[#E7B764]/30 shadow-2xl"
              />
            ) : (
              <div className="flex h-80 w-full items-center justify-center rounded-lg border border-[#E7B764]/20 bg-[#14100D] font-ui text-xs text-[#B3A48D]">
                Плетение открытки…
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
