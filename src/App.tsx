import {lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {Volume2, VolumeX} from 'lucide-react';
import {
  AR_HEROES,
  LAB_VERSES,
  MUSEUM_INFO,
  RouteId,
  SKAZKOTEKA_ITEMS,
} from './data/museumData';
import {
  collectDialectWord,
  computeProgress,
  JourneyState,
  loadState,
  markStoryHeard,
  resetJourney,
  saveState,
  solveLabVerse,
  unlockArHero,
  VisitMode,
} from './lib/journeyState';
import {
  applyAtmosphereToDom,
  AtmosphereSettings,
  loadAtmosphere,
  saveAtmosphere,
} from './lib/atmosphere';
import {izbaAudio} from './lib/audioEngine';
import {track} from './lib/analytics';
import {SacredLogo} from './components/SacredLogo';
import {ArtImage} from './components/ArtImage';
import {ErrorBoundary} from './components/ErrorBoundary';
import {InteractiveIzba} from './components/InteractiveIzba';
import {AtmospherePanel} from './components/AtmospherePanel';

const AUDIO_PREFS_KEY = 'kod_ariny_audio_v1';

const EMBER_SEEDS = Array.from({length: 16}, (_, i) => ({
  left: `${8 + ((i * 37) % 84)}%`,
  drift: `${i % 2 === 0 ? 1 : -1}${10 + ((i * 13) % 24)}px`,
  duration: `${5.8 + (i % 5) * 1.15}s`,
  delay: `${(i * 0.55) % 6.5}s`,
}));

function loadInitialMuted(): boolean {
  try {
    const raw = window.localStorage.getItem(AUDIO_PREFS_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw) as {muted?: boolean};
    return Boolean(parsed.muted);
  } catch {
    return false;
  }
}

function persistMutedFlag(muted: boolean): void {
  try {
    const raw = window.localStorage.getItem(AUDIO_PREFS_KEY);
    const parsed = raw ? (JSON.parse(raw) as {volume?: number; muted?: boolean}) : {};
    window.localStorage.setItem(
      AUDIO_PREFS_KEY,
      JSON.stringify({
        volume: typeof parsed.volume === 'number' ? parsed.volume : 0.7,
        muted,
      })
    );
  } catch {
    // ignore storage errors
  }
}

const SkazkotekaView = lazy(() =>
  import('./components/SkazkotekaView').then((m) => ({default: m.SkazkotekaView}))
);
const LabView = lazy(() => import('./components/LabView').then((m) => ({default: m.LabView})));
const ArQuestView = lazy(() =>
  import('./components/ArQuestView').then((m) => ({default: m.ArQuestView}))
);
const KlubokView = lazy(() =>
  import('./components/KlubokView').then((m) => ({default: m.KlubokView}))
);
const AboutMuseumView = lazy(() =>
  import('./components/AboutMuseumView').then((m) => ({default: m.AboutMuseumView}))
);
const StatsView = lazy(() =>
  import('./components/StatsView').then((m) => ({default: m.StatsView}))
);

interface ParsedHash {
  route: RouteId;
  point?: string;
  hero?: string;
  tablet?: boolean;
}

function parseHash(): ParsedHash {
  const raw = window.location.hash || '#/';
  const cleaned = raw.replace(/^#\/?/, '');
  const [pathPart, queryPart] = cleaned.split('?');
  const params = new URLSearchParams(queryPart || '');

  const seg = (pathPart || '').toLowerCase();
  let route: RouteId = 'izba';
  if (seg === 'skazkoteka') route = 'skazkoteka';
  else if (seg === 'lab') route = 'lab';
  else if (seg === 'ar') route = 'ar';
  else if (seg === 'klubok') route = 'klubok';
  else if (seg === 'about') route = 'about';
  else if (seg === 'stats') route = 'stats';

  return {
    route,
    point: params.get('point') || undefined,
    hero: params.get('hero') || undefined,
    tablet: params.get('mode') === 'tablet',
  };
}

const NAV_ITEMS: Array<{id: RouteId; label: string}> = [
  {id: 'izba', label: 'Изба'},
  {id: 'skazkoteka', label: 'Сказкотека'},
  {id: 'lab', label: 'Лаборатория'},
  {id: 'ar', label: 'Квест'},
  {id: 'klubok', label: 'Клубок'},
  {id: 'about', label: 'О музее'},
];

const ROUTE_TITLES: Record<RouteId, string> = {
  izba: 'Изба — Код Арины',
  skazkoteka: 'Сказкотека — Код Арины',
  lab: 'Лаборатория слова — Код Арины',
  ar: 'Квест — Код Арины',
  klubok: 'Клубок — Код Арины',
  about: 'О музее — Код Арины',
  stats: 'Статистика пилота — Код Арины',
};

const ROUTE_LABELS: Record<RouteId, string> = {
  izba: 'Изба',
  skazkoteka: 'Сказкотека',
  lab: 'Лаборатория слова',
  ar: 'Квест',
  klubok: 'Клубок',
  about: 'О музее',
  stats: 'Статистика пилота',
};

export default function App() {
  const initialHash = useMemo(() => parseHash(), []);
  const [route, setRoute] = useState<RouteId>(initialHash.route);
  const [targetPoint, setTargetPoint] = useState<string | undefined>(initialHash.point);
  const [targetHero, setTargetHero] = useState<string | undefined>(initialHash.hero);
  const [tabletParam, setTabletParam] = useState<boolean>(Boolean(initialHash.tablet));
  const [state, setState] = useState<JourneyState>(() => loadState());
  const [atmosphere, setAtmosphere] = useState<AtmosphereSettings>(() => loadAtmosphere());
  const [globalMuted, setGlobalMuted] = useState<boolean>(() => loadInitialMuted());
  const [offlineReady, setOfflineReady] = useState(false);
  const mainRef = useRef<HTMLElement | null>(null);
  const isFirstRender = useRef(true);

  useEffect(() => {
    applyAtmosphereToDom(atmosphere);
    saveAtmosphere(atmosphere);
  }, [atmosphere]);

  useEffect(() => {
    izbaAudio.setMuted(globalMuted);
    persistMutedFlag(globalMuted);
  }, [globalMuted]);

  const handleToggleMute = useCallback(() => {
    setGlobalMuted((prev) => !prev);
  }, []);

  useEffect(() => {
    const syncFromLocation = () => {
      const parsed = parseHash();
      setRoute(parsed.route);
      setTargetPoint(parsed.point);
      setTargetHero(parsed.hero);
      setTabletParam(Boolean(parsed.tablet));
    };
    window.addEventListener('hashchange', syncFromLocation);
    window.addEventListener('popstate', syncFromLocation);
    return () => {
      window.removeEventListener('hashchange', syncFromLocation);
      window.removeEventListener('popstate', syncFromLocation);
    };
  }, []);

  useEffect(() => {
    const onOfflineReady = () => {
      setOfflineReady(true);
      track('offline_ready');
    };
    window.addEventListener('pwa-offline-ready', onOfflineReady);
    return () => window.removeEventListener('pwa-offline-ready', onOfflineReady);
  }, []);

  useEffect(() => {
    document.title = ROUTE_TITLES[route];
    track('route_view', {route});
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    mainRef.current?.focus({preventScroll: true});
  }, [route]);

  const commit = useCallback((updater: (prev: JourneyState) => JourneyState) => {
    setState((prev) => {
      const next = updater(prev);
      saveState(next);
      return next;
    });
  }, []);

  const navigate = useCallback(
    (nextRoute: RouteId, itemId?: string, tabletMode?: boolean) => {
      setRoute(nextRoute);
      if (nextRoute === 'skazkoteka') setTargetPoint(itemId);
      else if (nextRoute === 'lab') {
        setTargetPoint(itemId);
        setTabletParam(Boolean(tabletMode));
      } else {
        setTargetPoint(undefined);
        setTabletParam(false);
      }
      setTargetHero(nextRoute === 'ar' ? itemId : undefined);

      let hash = nextRoute === 'izba' ? '#/' : `#/${nextRoute}`;
      if (nextRoute === 'skazkoteka' && itemId) hash += `?point=${encodeURIComponent(itemId)}`;
      else if (nextRoute === 'lab' && tabletMode) hash += '?mode=tablet';
      else if (nextRoute === 'ar' && itemId) hash += `?hero=${encodeURIComponent(itemId)}`;

      if (window.location.hash !== hash) {
        window.history.pushState(null, '', hash);
      }
      window.scrollTo({top: 0, behavior: 'smooth'});
      commit((prev) => ({...prev, lastSection: nextRoute}));
    },
    [commit]
  );

  const progress = useMemo(
    () =>
      computeProgress(state, {
        stories: SKAZKOTEKA_ITEMS.length,
        verses: LAB_VERSES.length,
        heroes: AR_HEROES.length,
      }),
    [state]
  );

  const handleSetMode = useCallback(
    (visitMode: VisitMode) => {
      commit((prev) => ({...prev, visitMode}));
    },
    [commit]
  );

  const handleMarkHeard = useCallback(
    (storyId: string) => {
      commit((prev) => markStoryHeard(prev, storyId));
    },
    [commit]
  );

  const handleCollectWord = useCallback(
    (wordId: string) => {
      commit((prev) => collectDialectWord(prev, wordId));
    },
    [commit]
  );

  const handleSolveVerse = useCallback(
    (verseId: string, chosenWord: string, isCorrect: boolean, unlockedWordId?: string) => {
      commit((prev) => solveLabVerse(prev, verseId, chosenWord, isCorrect, unlockedWordId));
    },
    [commit]
  );

  const handleUnlockHero = useCallback(
    (heroId: string) => {
      commit((prev) => unlockArHero(prev, heroId));
    },
    [commit]
  );

  const handleVisitorName = useCallback(
    (visitorName: string) => {
      commit((prev) => ({...prev, visitorName}));
    },
    [commit]
  );

  const handleResetJourney = useCallback(() => {
    commit(() => resetJourney());
  }, [commit]);

  const activeSparks = atmosphere.motion
    ? EMBER_SEEDS.slice(0, Math.max(0, Math.min(16, atmosphere.particles)))
    : [];

  return (
    <div className="relative min-h-screen bg-[var(--bg-page)] text-[var(--ink-body)]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded focus:bg-[#E7B764] focus:px-4 focus:py-2 focus:font-ui focus:text-xs focus:font-medium focus:text-[#14100D]"
      >
        К содержимому
      </a>
      <div className="sr-only" aria-live="polite">
        Открыт раздел: {ROUTE_LABELS[route]}
      </div>

      {/* Сакральный фон кобринской избы на минимальной прозрачности */}
      <div aria-hidden="true" className="izba-bg-layer pointer-events-none fixed inset-0 z-0 opacity-[0.13]">
        <ArtImage
          src="./art/izba-sacred-bg-1280.webp"
          alt=""
          eager
          sizes="100vw"
          className="h-full w-full object-cover"
        />
      </div>
      <div
        aria-hidden="true"
        className="izba-bg-scrim pointer-events-none fixed inset-0 z-0 bg-gradient-to-b from-[#1B130C]/80 via-[#1B130C]/75 to-[#1B130C]"
      />

      {/* Плёночное зерно (SVG feTurbulence) */}
      {atmosphere.grain && <div aria-hidden="true" className="film-grain" />}

      {/* Небольшой поток тёплых искр от клубка (≤16 CSS-элементов) */}
      {activeSparks.map((s, idx) => (
        <span
          key={idx}
          aria-hidden="true"
          className="ember-spark"
          style={
            {
              left: s.left,
              '--ex': s.drift,
              '--ed': s.duration,
              '--edel': s.delay,
            } as React.CSSProperties
          }
        />
      ))}

      {/* Шапка цифровой среды */}
      <header className="sticky top-0 z-30 border-b border-[#E7B764]/15 bg-[#1B130C]/92 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:gap-4 sm:px-6">
          <button
            type="button"
            onClick={() => navigate('izba')}
            className="flex min-w-0 items-center gap-3 text-left focus:outline-none"
          >
            <SacredLogo size={40} />
            <div className="min-w-0">
              <div className="font-folk text-xl leading-none tracking-wide text-[#FAF2E3]">
                {MUSEUM_INFO.projectTitle}
              </div>
              <div className="mt-1 truncate font-ritual text-[10px] text-[#B3A48D]">
                <span className="sm:hidden">Кобрино · XVIII век</span>
                <span className="hidden sm:inline">Кобрино · Изба няни Пушкина</span>
              </div>
            </div>
          </button>

          {/* Десктоп-навигация */}
          <nav className="hidden items-center gap-1 md:flex" aria-label="Разделы сервиса">
            {NAV_ITEMS.map((item) => {
              const active = route === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`rounded px-3 py-1.5 font-ui text-xs transition-colors ${
                    active
                      ? 'bg-[#E7B764]/18 font-medium text-[#F3D28C] border border-[#E7B764]/45'
                      : 'border border-transparent text-[#D8CBB6] hover:text-[#FAF2E3]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Живой индикатор нити + постоянная кнопка звука + бейдж офлайн-готовности */}
          <div className="flex shrink-0 items-center gap-2">
            {offlineReady && (
              <span
                title="Приложение сохранено и работает без сети"
                className="hidden rounded border border-[#E7B764]/35 bg-[#1B140F] px-2 py-1 font-ui text-[10px] text-[#E7B764] sm:inline-block"
              >
                Офлайн готов
              </span>
            )}
            <button
              type="button"
              onClick={handleToggleMute}
              aria-label={globalMuted ? 'Включить звук избы' : 'Выключить звук избы'}
              title={globalMuted ? 'Включить звук' : 'Выключить звук'}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[#E7B764]/30 bg-[#1B140F] text-[#F3D28C] transition-colors hover:border-[#E7B764]"
            >
              {globalMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={() => navigate('klubok')}
              className="flex shrink-0 items-center gap-2 whitespace-nowrap rounded-md border border-[#E7B764]/30 bg-[#1B140F] px-3 py-1.5 font-ui text-xs text-[#F3D28C] transition-colors hover:border-[#E7B764]"
            >
              <span className="h-2 w-2 shrink-0 rounded-full bg-[#E7B764] shadow-[0_0_8px_#E7B764]" />
              <span>Нить: {progress.percent}%</span>
            </button>
          </div>
        </div>

        {/* Тонкая золотая нить прогресса по краю шапки */}
        <div className="h-[2px] w-full bg-[#241B14]">
          <div
            className="h-full bg-gradient-to-r from-[#C44A2D] via-[#E7B764] to-[#F3D28C] transition-all duration-500"
            style={{width: `${progress.percent}%`}}
          />
        </div>

        {/* Мобильная навигация в одну прокручиваемую строку */}
        <nav
          className="no-scrollbar flex gap-1.5 overflow-x-auto whitespace-nowrap border-t border-[#E7B764]/10 px-3 py-2 md:hidden"
          aria-label="Мобильная навигация"
        >
          {NAV_ITEMS.map((item) => {
            const active = route === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`shrink-0 rounded px-3 py-1.5 text-center font-ui text-[11px] transition-colors ${
                  active
                    ? 'bg-[#E7B764] font-medium text-[#14100D]'
                    : 'bg-[#1C1510] text-[#D8CBB6]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Основной контент */}
      <main
        id="main-content"
        ref={mainRef}
        tabIndex={-1}
        className="relative z-10 mx-auto max-w-6xl px-4 py-6 focus:outline-none sm:px-6 sm:py-8"
      >
        <ErrorBoundary>
          <Suspense
            fallback={<div className="p-10 font-ui text-sm text-[#B3A48D]">Разжигаем лучину…</div>}
          >
            {route === 'izba' && (
              <InteractiveIzba
                state={state}
                progress={progress}
                onSetMode={handleSetMode}
                onNavigate={navigate}
              />
            )}

            {route === 'skazkoteka' && (
              <SkazkotekaView
                state={state}
                initialItemId={targetPoint}
                globalMuted={globalMuted}
                onToggleGlobalMute={handleToggleMute}
                onMarkHeard={handleMarkHeard}
                onCollectWord={handleCollectWord}
                onNavigate={navigate}
              />
            )}

            {route === 'lab' && (
              <LabView
                state={state}
                initialVerseId={targetPoint}
                initialTabletMode={tabletParam}
                onSolveVerse={handleSolveVerse}
                onNavigate={navigate}
              />
            )}

            {route === 'ar' && (
              <ArQuestView
                state={state}
                initialHeroId={targetHero}
                onUnlockHero={handleUnlockHero}
                onNavigate={navigate}
              />
            )}

            {route === 'klubok' && (
              <KlubokView
                state={state}
                progress={progress}
                onChangeVisitorName={handleVisitorName}
                onResetJourney={handleResetJourney}
                onNavigate={navigate}
              />
            )}

            {route === 'about' && <AboutMuseumView onNavigate={navigate} />}

            {route === 'stats' && <StatsView />}
          </Suspense>
        </ErrorBoundary>
      </main>

      {/* Панель управления атмосферой избы (свеча/день, свечение, искры, зерно, движение) */}
      <AtmospherePanel
        settings={atmosphere}
        onChange={setAtmosphere}
        globalMuted={globalMuted}
        onToggleMute={handleToggleMute}
      />

      {/* Деликатный подвал избы */}
      <footer className="relative z-10 border-t border-[#E7B764]/15 bg-[#110D0B] py-6 pb-20 lg:pb-6">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 text-xs font-ui text-[#9D8E78] sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex flex-col gap-1">
            <span>
              {MUSEUM_INFO.title} ({MUSEUM_INFO.operator}) · {MUSEUM_INFO.address}
            </span>
            <span>
              {MUSEUM_INFO.hoursSummer} · {MUSEUM_INFO.hoursWinter}
            </span>
            <span>
              Телефон:{' '}
              <a
                href={MUSEUM_INFO.phoneHref}
                className="text-[#D8CBB6] underline decoration-[#E7B764]/40 underline-offset-2 hover:text-[#F3D28C]"
              >
                {MUSEUM_INFO.phone}
              </a>
            </span>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-4">
            <a
              href="#/stats"
              onClick={(e) => {
                e.preventDefault();
                navigate('stats');
              }}
              className="text-[#B3A48D] underline decoration-[#E7B764]/30 underline-offset-2 transition-colors hover:text-[#F3D28C]"
            >
              Статистика пилота
            </a>
            <a
              href="https://github.com/drihunrutyn/Kobrino"
              target="_blank"
              rel="noopener"
              className="text-[#D8CBB6] underline decoration-[#E7B764]/40 underline-offset-2 transition-colors hover:text-[#F3D28C]"
            >
              Исходный код на GitHub
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
