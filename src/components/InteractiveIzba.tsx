import React, {useState} from 'react';
import {
  ArrowRight,
  Eye,
  MapPin,
  Phone,
  Navigation,
  QrCode,
} from 'lucide-react';
import {IZBA_HOTSPOTS, IzbaHotspot, MUSEUM_INFO, RouteId} from '../data/museumData';
import {JourneyState, ProgressSummary, VisitMode} from '../lib/journeyState';
import {ArtImage} from './ArtImage';
import {HOTSPOT_MOTIF, MotifCandle, MotifSpindle, MotifYarn} from './motifs';
import {LaceFrame, OrnamentDivider, RevealBlock, StitchButton} from './ornaments';
import {ThreadSpine} from './ThreadSpine';

interface InteractiveIzbaProps {
  state: JourneyState;
  progress: ProgressSummary;
  onSetMode: (mode: VisitMode) => void;
  onNavigate: (route: RouteId, itemId?: string) => void;
}

export const InteractiveIzba: React.FC<InteractiveIzbaProps> = ({
  state,
  progress,
  onSetMode,
  onNavigate,
}) => {
  const [scene, setScene] = useState<'izba' | 'yard'>('izba');
  const [activeHotspot, setActiveHotspot] = useState<IzbaHotspot>(IZBA_HOTSPOTS[0]);

  const visibleHotspots = IZBA_HOTSPOTS.filter((h) => h.scene === scene);
  const bgImage =
    scene === 'izba' ? './art/izba-sacred-bg-1280.webp' : './art/yard-oak-well-1280.webp';

  const handleSceneSwitch = (next: 'izba' | 'yard') => {
    setScene(next);
    const first = IZBA_HOTSPOTS.find((h) => h.scene === next);
    if (first) setActiveHotspot(first);
  };

  return (
    <div className="space-y-10 pb-12">
      {/* Сакральный вход: заголовок и режим посещения */}
      <section className="relative pt-2 space-y-5">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl space-y-4">
            <p className="font-ritual text-[11px] text-[#E7B764]">
              Д. Кобрино · Изба конца XVIII века · Цифровая среда музея
            </p>
            <h1 className="font-display text-4xl leading-[1.06] tracking-tight text-[#FAF2E3] sm:text-5xl lg:text-[3.4rem]">
              Тёплая тишина избы, где{' '}
              <span className="font-folk text-[#E7B764]">сказка излучает свет</span>
            </h1>
            <p className="font-ui text-xs uppercase tracking-[0.16em] text-[#E7B764]">
              {MUSEUM_INFO.usp}
            </p>
            <p className="dropcap font-book text-base leading-relaxed text-[#D8CBB6] sm:text-lg">
              Арина Родионовна не просто рассказывала истории — она сплетала русскую речь так же
              терпеливо, как крутила веретено в зимних сумерках. Слово и язык здесь — главные
              экспонаты: коснитесь предметов в избе, чтобы распутать нить.
            </p>
          </div>

          {/* Переключатель сценария пребывания */}
          <div className="izba-frame inline-flex flex-col gap-2 rounded-lg bg-[#1D1611]/90 p-3 sm:min-w-[290px]">
            <div className="flex items-center justify-between text-xs font-ui text-[#B3A48D]">
              <span className="flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-[#E7B764]" />
                Сценарий прогулки
              </span>
              <span className="text-[#E7B764]">
                Нитей: {progress.threadsDone}/{progress.threadsTotal}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-1.5 rounded bg-[#14100D] p-1">
              <button
                type="button"
                onClick={() => onSetMode('izba')}
                className={`rounded px-3 py-1.5 text-xs font-ui transition-colors ${
                  state.visitMode === 'izba'
                    ? 'bg-[#E7B764] font-medium text-[#14100D]'
                    : 'text-[#D8CBB6] hover:text-[#FAF2E3]'
                }`}
              >
                В музее (по QR)
              </button>
              <button
                type="button"
                onClick={() => onSetMode('remote')}
                className={`rounded px-3 py-1.5 text-xs font-ui transition-colors ${
                  state.visitMode === 'remote'
                    ? 'bg-[#E7B764] font-medium text-[#14100D]'
                    : 'text-[#D8CBB6] hover:text-[#FAF2E3]'
                }`}
              >
                Смотрю дома
              </button>
            </div>
          </div>
        </div>

        {/* Контекстная полоса режима визита */}
        {state.visitMode === 'remote' ? (
          <div className="flex flex-col gap-3 rounded-lg border border-[#E7B764]/20 bg-[#1B140F]/90 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="font-book text-xs leading-relaxed text-[#D8CBB6] sm:text-sm">
              Как добраться: «Ласточка» с Балтийского вокзала до Гатчины-Варшавской или Сиверской,
              далее автобус до Кобрино.
            </p>
            <div className="flex shrink-0 flex-wrap items-center gap-2">
              <a
                href={MUSEUM_INFO.phoneHref}
                className="inline-flex items-center gap-1.5 rounded bg-[#E7B764] px-3 py-1.5 font-ui text-xs font-medium text-[#14100D] transition-colors hover:bg-[#F3D28C]"
              >
                <Phone className="h-3.5 w-3.5" />
                <span>Записаться</span>
              </a>
              <a
                href="https://yandex.ru/maps/?text=%D0%9A%D0%BE%D0%B1%D1%80%D0%B8%D0%BD%D0%BE%20%D0%B4%D0%BE%D0%BC%D0%B8%D0%BA%20%D0%BD%D1%8F%D0%BD%D0%B8%20%D0%9F%D1%83%D1%88%D0%BA%D0%B8%D0%BD%D0%B0"
                target="_blank"
                rel="noopener"
                className="inline-flex items-center gap-1.5 rounded border border-[#E7B764]/40 px-3 py-1.5 font-ui text-xs text-[#F3D28C] transition-colors hover:border-[#E7B764]"
              >
                <Navigation className="h-3.5 w-3.5" />
                <span>Яндекс.Карты</span>
              </a>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-2.5 rounded-lg border border-[#E7B764]/20 bg-[#1B140F]/90 px-4 py-2.5 font-book text-xs text-[#D8CBB6] sm:text-sm">
            <QrCode className="h-4 w-4 shrink-0 text-[#E7B764]" />
            <span>
              Найдите в избе табличку с QR у предмета и наведите камеру телефона — откроется его
              история.
            </span>
          </div>
        )}
      </section>

      {/* Интерактивная панорама избы / двора Кобрино */}
      <section className="izba-frame relative overflow-hidden rounded-xl bg-[#1A130F]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E7B764]/15 bg-[#18120E]/95 px-4 py-3 sm:gap-3 sm:px-6">
          <div className="flex w-full items-center gap-2 sm:w-auto">
            <button
              type="button"
              onClick={() => handleSceneSwitch('izba')}
              className={`flex-1 whitespace-nowrap rounded px-3 py-1.5 font-ui text-xs transition-colors sm:flex-none sm:text-sm ${
                scene === 'izba'
                  ? 'border border-[#E7B764]/60 bg-[#E7B764]/15 text-[#F3D28C]'
                  : 'border border-transparent text-[#B3A48D] hover:text-[#EDE2CF]'
              }`}
            >
              <span className="sm:hidden">В избе (5 точек)</span>
              <span className="hidden sm:inline">Внутри избы (5 точек)</span>
            </button>
            <button
              type="button"
              onClick={() => handleSceneSwitch('yard')}
              className={`flex-1 whitespace-nowrap rounded px-3 py-1.5 font-ui text-xs transition-colors sm:flex-none sm:text-sm ${
                scene === 'yard'
                  ? 'border border-[#E7B764]/60 bg-[#E7B764]/15 text-[#F3D28C]'
                  : 'border border-transparent text-[#B3A48D] hover:text-[#EDE2CF]'
              }`}
            >
              <span className="sm:hidden">Двор и дуб (2)</span>
              <span className="hidden sm:inline">Двор: дуб и колодец (2 точки)</span>
            </button>
          </div>
          <span className="font-ui text-xs text-[#B3A48D]">
            Нажмите на светящуюся точку на картине, чтобы открыть историю
          </span>
        </div>

        <div className="grid lg:grid-cols-12">
          {/* Живое полотно избы с точками */}
          <div className="relative aspect-[16/10] w-full overflow-hidden lg:col-span-8 lg:aspect-auto lg:min-h-[430px]">
            <ArtImage
              src={bgImage}
              alt={scene === 'izba' ? 'Интерьер избы в Кобрино' : 'Двор музея с дубом и колодцем'}
              eager
              sizes="(max-width: 1024px) 100vw, 66vw"
              className="h-full w-full object-cover transition-opacity duration-500"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#14100D]/80 via-transparent to-[#14100D]/30" />

            {visibleHotspots.map((spot) => {
              const isSelected = activeHotspot.id === spot.id;
              const MotifIcon = HOTSPOT_MOTIF[spot.id] || MotifSpindle;
              return (
                <button
                  key={spot.id}
                  type="button"
                  onClick={() => setActiveHotspot(spot)}
                  style={{left: `${spot.x}%`, top: `${spot.y}%`}}
                  className="group absolute -translate-x-1/2 -translate-y-1/2 focus:outline-none"
                  aria-label={spot.label}
                >
                  <span
                    className={`beacon-ring absolute -inset-3 rounded-full border ${
                      isSelected ? 'border-[#F3D28C]' : 'border-[#E7B764]/70'
                    }`}
                  />
                  <span
                    className={`beacon-core relative flex h-8 w-8 items-center justify-center rounded-full border transition-transform group-hover:scale-110 ${
                      isSelected
                        ? 'border-[#FAF2E3] bg-[#C44A2D] text-[#FAF2E3] shadow-[0_0_22px_rgba(231,183,100,0.85)]'
                        : 'border-[#E7B764] bg-[#14100D]/85 text-[#E7B764] shadow-[0_0_16px_rgba(231,183,100,0.55)]'
                    }`}
                  >
                    <MotifIcon size={17} />
                  </span>
                  <span className="beacon-label mt-1.5 hidden whitespace-nowrap rounded bg-[#14100D]/90 px-2 py-0.5 font-ui text-[11px] text-[#EDE2CF] shadow sm:block">
                    {spot.label}
                  </span>
                </button>
              );
            })}

            <div className="beacon-label pointer-events-none absolute bottom-2.5 left-3 rounded bg-[#14100D]/85 px-2.5 py-1 font-ui text-[11px] text-[#F3D28C] sm:hidden">
              {activeHotspot.label}
            </div>
          </div>

          {/* Боковая выписка выбранной точки */}
          <div className="flex flex-col justify-between border-t border-[#E7B764]/15 bg-[#19130F] p-5 lg:col-span-4 lg:border-t-0 lg:border-l">
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs font-ui uppercase tracking-[0.14em] text-[#E7B764]">
                <span>{activeHotspot.sublabel}</span>
              </div>

              <div className="overflow-hidden rounded-lg border border-[#E7B764]/20 bg-[#14100D]">
                <ArtImage
                  src={activeHotspot.previewImage}
                  alt={activeHotspot.label}
                  eager
                  sizes="(max-width: 1024px) 100vw, 320px"
                  className="h-44 w-full object-cover"
                />
              </div>

              <h2 className="font-display text-2xl text-[#FAF2E3]">{activeHotspot.label}</h2>
              <blockquote className="border-l-2 border-[#E7B764]/50 pl-3 font-poem text-lg italic text-[#E7B764]">
                {activeHotspot.quote}
              </blockquote>
            </div>

            <div className="mt-6 space-y-2.5 pt-4 border-t border-[#E7B764]/10">
              <StitchButton
                onClick={() => onNavigate(activeHotspot.targetRoute, activeHotspot.targetItemId)}
                className="w-full"
              >
                <span>Войти в этот раздел</span>
                <ArrowRight className="h-4 w-4" />
              </StitchButton>
              <p className="text-center font-ui text-[11px] text-[#B3A48D]">
                {state.visitMode === 'izba'
                  ? 'В избе найдите табличку с этим предметом'
                  : 'Дистанционный доступ открыт без QR-метки'}
              </p>
            </div>
          </div>
        </div>
      </section>

      <OrnamentDivider label="Нить-код" />

      {/* Интерактивный центр: светящийся клубок и лучи ко всем разделам */}
      <RevealBlock>
        <ThreadSpine
          progressPercent={progress.percent}
          unlockedHeroes={state.unlockedHeroes}
          storiesDone={progress.storiesDone}
          storiesTotal={progress.storiesTotal}
          versesDone={progress.versesDone}
          versesTotal={progress.versesTotal}
          onNavigate={onNavigate}
        />
      </RevealBlock>

      {/* Сакральная триада: Веретено, Арина, Клубок */}
      <RevealBlock className="space-y-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E7B764]/15 pb-3">
          <div>
            <p className="font-ritual text-[11px] text-[#E7B764]">
              Архитектура маршрута
            </p>
            <h2 className="font-display text-3xl text-[#FAF2E3]">Три модуля — одна золотая нить</h2>
          </div>
          <span className="font-poem text-lg italic text-[#B3A48D]">
            Погружение → Понимание → Исследование
          </span>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {/* Карточка 1: Сказкотека */}
          <article className="izba-frame group flex flex-col overflow-hidden rounded-xl bg-[#1C1510]">
            <div className="relative h-56 overflow-hidden">
              <ArtImage
                src="./art/vereteno-glow-1280.webp"
                alt="Светящееся веретено"
                eager
                sizes="(max-width: 768px) 100vw, 320px"
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1C1510] via-transparent to-transparent" />
              <span className="absolute top-3 left-3 rounded border border-[#E7B764]/25 bg-[#14100D]/85 px-2.5 py-1 font-folk text-xs text-[#E7B764]">
                I · Сказкотека
              </span>
            </div>
            <div className="flex flex-1 flex-col justify-between p-5">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-2xl text-[#FAF2E3]">Слушать у печи и прялки</h3>
                  <MotifSpindle size={20} className="shrink-0 text-[#E7B764]" />
                </div>
                <p className="font-book text-sm leading-relaxed text-[#D8CBB6]">
                  Четыре звуковые картины избы с живым словарём старинных слов, подсвеченных прямо
                  в тексте — как в фольклорных книгах.
                </p>
              </div>
              <div className="mt-5 flex items-center justify-between border-t border-[#E7B764]/10 pt-3">
                <span className="font-ui text-xs text-[#B3A48D]">
                  Открыто: {progress.storiesDone} из {progress.storiesTotal}
                </span>
                <button
                  type="button"
                  onClick={() => onNavigate('skazkoteka')}
                  className="inline-flex items-center gap-1.5 font-ui text-sm font-medium text-[#E7B764] hover:text-[#F3D28C]"
                >
                  <span>Слушать</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </article>

          {/* Карточка 2: Лаборатория слова */}
          <article className="izba-frame group flex flex-col overflow-hidden rounded-xl bg-[#1C1510]">
            <div className="relative h-56 overflow-hidden">
              <ArtImage
                src="./art/arina-storyteller-1280.webp"
                alt="Арина с клубком"
                eager
                sizes="(max-width: 768px) 100vw, 320px"
                className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1C1510] via-transparent to-transparent" />
              <span className="absolute top-3 left-3 rounded border border-[#E7B764]/25 bg-[#14100D]/85 px-2.5 py-1 font-folk text-xs text-[#E7B764]">
                II · Лаборатория слова
              </span>
            </div>
            <div className="flex flex-1 flex-col justify-between p-5">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-2xl text-[#FAF2E3]">Исходный код строки</h3>
                  <MotifCandle size={20} className="shrink-0 text-[#E7B764]" />
                </div>
                <p className="font-book text-sm leading-relaxed text-[#D8CBB6]">
                  Разберите пушкинские стихи на народные говоры, откройте личный словарь старинных
                  слов и включите полноэкранный режим планшета для избы.
                </p>
              </div>
              <div className="mt-5 flex items-center justify-between border-t border-[#E7B764]/10 pt-3">
                <span className="font-ui text-xs text-[#B3A48D]">
                  Разобрано: {progress.versesDone} из {progress.versesTotal}
                </span>
                <button
                  type="button"
                  onClick={() => onNavigate('lab')}
                  className="inline-flex items-center gap-1.5 font-ui text-sm font-medium text-[#E7B764] hover:text-[#F3D28C]"
                >
                  <span>Открыть свиток</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </article>

          {/* Карточка 3: Квест и Клубок */}
          <article className="izba-frame group flex flex-col overflow-hidden rounded-xl bg-[#1C1510]">
            <div className="relative h-56 overflow-hidden">
              <ArtImage
                src="./art/klubok-thread-1280.webp"
                alt="Клубок с золотой нитью"
                eager
                sizes="(max-width: 768px) 100vw, 320px"
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1C1510] via-transparent to-transparent" />
              <span className="absolute top-3 left-3 rounded border border-[#E7B764]/25 bg-[#14100D]/85 px-2.5 py-1 font-folk text-xs text-[#E7B764]">
                III · Квест и Клубок
              </span>
            </div>
            <div className="flex flex-1 flex-col justify-between p-5">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-2xl text-[#FAF2E3]">Герои во дворе и открытка</h3>
                  <MotifYarn size={20} className="shrink-0 text-[#E7B764]" />
                </div>
                <p className="font-book text-sm leading-relaxed text-[#D8CBB6]">
                  Герои пушкинских сказок в живописной манере Серебряного века — в живой камере или
                  на картине двора. Сплетите свой клубок и скачайте памятную открытку.
                </p>
              </div>
              <div className="mt-5 flex items-center justify-between border-t border-[#E7B764]/10 pt-3">
                <span className="font-ui text-xs text-[#B3A48D]">
                  Героев: {progress.heroesDone} из {progress.heroesTotal}
                </span>
                <button
                  type="button"
                  onClick={() => onNavigate('ar')}
                  className="inline-flex items-center gap-1.5 font-ui text-sm font-medium text-[#E7B764] hover:text-[#F3D28C]"
                >
                  <span>Искать героев</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </article>
        </div>
      </RevealBlock>

      {/* Краткая подлинная справка о Кобрино */}
      <RevealBlock>
        <LaceFrame className="bg-[#18120E]/85 p-5 sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <p className="font-ritual text-[11px] text-[#E7B764]">
                Реальный памятник · {MUSEUM_INFO.address}
              </p>
              <p className="font-book text-sm text-[#D8CBB6]">
                {MUSEUM_INFO.izbaAge} {MUSEUM_INFO.authenticRelic}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('about')}
              className="inline-flex shrink-0 items-center gap-2 rounded border border-[#E7B764]/40 px-4 py-2 font-ui text-xs text-[#EDE2CF] transition-colors hover:border-[#E7B764] hover:text-[#F3D28C]"
            >
              <Eye className="h-4 w-4" />
              <span>О музее, фото и QR-таблички</span>
            </button>
          </div>
        </LaceFrame>
      </RevealBlock>
    </div>
  );
};
