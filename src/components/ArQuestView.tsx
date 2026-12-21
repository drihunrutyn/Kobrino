import React, {useEffect, useMemo, useRef, useState} from 'react';
import {
  Camera,
  Eye,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  VideoOff,
  Compass,
} from 'lucide-react';
import {AR_HEROES, ArHero, RouteId} from '../data/museumData';
import {JourneyState} from '../lib/journeyState';
import {ArtImage} from './ArtImage';
import {HeroConstellation} from './HeroConstellation';
import {OrnamentDivider} from './ornaments';
import {track} from '../lib/analytics';

const HERO_AUTHENTIC_PHOTO: Record<string, string> = {
  kot: './museum/izba-windows-cradle-1280.webp',
  swan: './museum/shelf-pottery-window-1280.webp',
  rusalka: './museum/red-corner-rushnik-1280.webp',
  goldfish: './museum/window-chest-rubel-1280.webp',
  bogatyr: './museum/stove-sarafan-1280.webp',
  squirrel: './museum/stove-torba-cradle-1280.webp',
};

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

interface ArQuestViewProps {
  state: JourneyState;
  initialHeroId?: string;
  onUnlockHero: (heroId: string) => void;
  onNavigate: (route: RouteId) => void;
}

export const ArQuestView: React.FC<ArQuestViewProps> = ({
  state,
  initialHeroId,
  onUnlockHero,
  onNavigate,
}) => {
  const startHero = useMemo(
    () => AR_HEROES.find((h) => h.id === initialHeroId || h.qrSlug === initialHeroId) || AR_HEROES[0],
    [initialHeroId]
  );

  const [activeHero, setActiveHero] = useState<ArHero>(startHero);
  const [arMode, setArMode] = useState<'scene' | 'camera'>('scene');
  const [mediaView, setMediaView] = useState<'oil' | 'thread' | 'photo'>('oil');
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [selectedRiddleIdx, setSelectedRiddleIdx] = useState<number | null>(null);
  const [wrongAttempt, setWrongAttempt] = useState(false);
  const [tilt, setTilt] = useState<{x: number; y: number}>({x: 0, y: 0});

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    if (initialHeroId) {
      const found = AR_HEROES.find((h) => h.id === initialHeroId || h.qrSlug === initialHeroId);
      if (found) setActiveHero(found);
    }
  }, [initialHeroId]);

  const stopCamera = () => {
    if (streamRef.current) {
      for (const t of streamRef.current.getTracks()) {
        t.stop();
      }
      streamRef.current = null;
    }
  };

  useEffect(() => {
    return () => stopCamera();
  }, []);

  // Лёгкий параллакс по гироскопу в режиме камеры
  useEffect(() => {
    if (arMode !== 'camera') {
      setTilt({x: 0, y: 0});
      return;
    }
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      setTilt({x: 0, y: 0});
      return;
    }

    const onOrientation = (e: DeviceOrientationEvent) => {
      const gamma = typeof e.gamma === 'number' ? e.gamma : 0;
      const beta = typeof e.beta === 'number' ? e.beta : 45;
      setTilt({
        x: clamp(gamma, -12, 12),
        y: clamp(beta - 45, -12, 12),
      });
    };

    window.addEventListener('deviceorientation', onOrientation, {passive: true});
    return () => {
      window.removeEventListener('deviceorientation', onOrientation);
      setTilt({x: 0, y: 0});
    };
  }, [arMode]);

  const handleToggleCamera = async (mode: 'scene' | 'camera') => {
    if (mode === 'scene') {
      stopCamera();
      setCameraError(null);
      setArMode('scene');
      return;
    }

    setCameraError(null);
    // Запрос доступа к гироскопу на iOS 13+ внутри пользовательского клика
    try {
      const orientationCtor = DeviceOrientationEvent as unknown as {
        requestPermission?: () => Promise<string>;
      };
      if (typeof orientationCtor?.requestPermission === 'function') {
        await orientationCtor.requestPermission();
      }
    } catch {
      // Гироскоп необязателен
    }

    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setCameraError('Камера недоступна в этом браузере. Используйте просмотр на картине усадьбы.');
        setArMode('scene');
        return;
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {facingMode: 'environment'},
        audio: false,
      });
      streamRef.current = stream;
      setArMode('camera');
      window.setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          void videoRef.current.play().catch(() => undefined);
        }
      }, 60);
    } catch {
      setCameraError(
        'Доступ к камере отклонён или устройство без камеры — показан интерактивный режим на полотне Кобрино.'
      );
      setArMode('scene');
    }
  };

  const handleSelectHero = (hero: ArHero) => {
    setActiveHero(hero);
    setSelectedRiddleIdx(null);
    setWrongAttempt(false);
  };

  const handleAnswerRiddle = (idx: number) => {
    setSelectedRiddleIdx(idx);
    if (idx === activeHero.correctAnswerIndex) {
      setWrongAttempt(false);
      onUnlockHero(activeHero.id);
      track('hero_unlocked', {heroId: activeHero.id});
    } else {
      setWrongAttempt(true);
    }
  };

  const isUnlocked = state.unlockedHeroes.includes(activeHero.id);

  return (
    <div className="space-y-8 pb-12">
      {/* Шапка */}
      <div className="flex flex-col gap-3 border-b border-[#E7B764]/15 pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-ritual text-[11px] text-[#E7B764]">
            Модуль III · Сказочные образы во дворе
          </p>
          <h1 className="font-folk text-3xl text-[#FAF2E3] sm:text-4xl">
            Квест с камерой: герои Лукоморья
          </h1>
          <p className="mt-1 font-book text-sm text-[#D8CBB6]">
            Образ накладывается на живую камеру без маркеров. Полноценный AR по музейным табличкам —
            следующий этап проекта.
          </p>
        </div>
        <div className="font-ui text-xs text-[#B3A48D]">
          Открыто героев:{' '}
          <span className="text-[#E7B764]">
            {state.unlockedHeroes.length} / {AR_HEROES.length}
          </span>
        </div>
      </div>

      {/* Сетка героев */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {AR_HEROES.map((hero) => {
          const active = hero.id === activeHero.id;
          const unlocked = state.unlockedHeroes.includes(hero.id);
          return (
            <button
              key={hero.id}
              type="button"
              onClick={() => handleSelectHero(hero)}
              className={`group overflow-hidden rounded-lg border text-left transition-all ${
                active
                  ? 'border-[#E7B764] bg-[#241B14] shadow-[0_0_24px_rgba(231,183,100,0.16)]'
                  : 'border-[#E7B764]/15 bg-[#18120E] hover:border-[#E7B764]/45'
              }`}
            >
              <div className="relative aspect-[3/4] overflow-hidden">
                <ArtImage
                  src={hero.image}
                  alt={hero.name}
                  sizes="(max-width: 640px) 48vw, (max-width: 1024px) 32vw, 180px"
                  className={`h-full w-full object-cover transition-all duration-500 group-hover:scale-105 ${
                    unlocked ? 'opacity-100 saturate-100' : 'opacity-75 saturate-75'
                  }`}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#14100D] via-transparent to-transparent" />
                {unlocked && (
                  <span className="absolute top-2 right-2 rounded-full bg-[#14100D]/85 p-1 text-[#E7B764]">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  </span>
                )}
                <div className="absolute inset-x-2 bottom-2">
                  <div className="font-display text-sm leading-tight text-[#FAF2E3]">
                    {hero.name}
                  </div>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Интерактивный AR-видоискатель + загадка */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Видоискатель / Сцена двора */}
        <div className="izba-frame overflow-hidden rounded-xl bg-[#16120F] lg:col-span-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E7B764]/15 bg-[#1A1410] px-4 py-3">
            <span className="flex items-center gap-1.5 font-ui text-xs text-[#E7B764]">
              <Compass className="h-3.5 w-3.5" />
              {activeHero.spotInMuseum}
            </span>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => void handleToggleCamera('scene')}
                className={`inline-flex items-center gap-1 rounded px-2.5 py-1 font-ui text-xs transition-colors ${
                  arMode === 'scene'
                    ? 'bg-[#E7B764] font-medium text-[#14100D]'
                    : 'border border-[#E7B764]/25 text-[#D8CBB6]'
                }`}
              >
                <Eye className="h-3.5 w-3.5" />
                <span>На полотне</span>
              </button>
              <button
                type="button"
                onClick={() => void handleToggleCamera('camera')}
                className={`inline-flex items-center gap-1 rounded px-2.5 py-1 font-ui text-xs transition-colors ${
                  arMode === 'camera'
                    ? 'bg-[#E7B764] font-medium text-[#14100D]'
                    : 'border border-[#E7B764]/25 text-[#D8CBB6]'
                }`}
              >
                <Camera className="h-3.5 w-3.5" />
                <span>Камера (AR)</span>
              </button>
            </div>
          </div>

          {cameraError && (
            <div className="flex items-center gap-2 border-b border-[#C44A2D]/30 bg-[#C44A2D]/15 px-4 py-2 font-ui text-xs text-[#F3D28C]">
              <VideoOff className="h-4 w-4 shrink-0" />
              <span>{cameraError}</span>
            </div>
          )}

          {/* Переключатель Масло / Нить / Подлинное фото */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E7B764]/10 bg-[#17120E] px-4 py-2">
            <div className="inline-flex rounded-md border border-[#E7B764]/20 bg-[#14100D] p-0.5 font-ui text-[11px]">
              {(
                [
                  {id: 'oil', label: 'Масло'},
                  {id: 'thread', label: 'Нить'},
                  {id: 'photo', label: 'Подлинное фото'},
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setMediaView(tab.id);
                    if (tab.id === 'photo') {
                      track('authentic_photo_view', {heroId: activeHero.id});
                    }
                  }}
                  className={`rounded px-2.5 py-1 transition-colors ${
                    mediaView === tab.id
                      ? 'bg-[#E7B764] font-medium text-[#14100D]'
                      : 'text-[#D8CBB6] hover:text-[#FAF2E3]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            {mediaView === 'photo' && (
              <span className="font-ui text-[10px] text-[#B3A48D]">
                Подлинный интерьер музея
              </span>
            )}
          </div>

          {/* Зона наложения образа */}
          <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#121B16]">
            {arMode === 'camera' ? (
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="h-full w-full object-cover"
              />
            ) : (
              <ArtImage
                src={activeHero.backdropImage}
                alt="Фон двора Кобрино"
                sizes="(max-width: 1024px) 100vw, 560px"
                className="h-full w-full object-cover opacity-55 blur-[1px]"
              />
            )}

            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#14100D] via-[#14100D]/20 to-transparent" />

            {/* Проступающий портрет / созвездие нитей / подлинное фото */}
            <div className="absolute inset-0 flex items-center justify-center p-6">
              <div
                style={
                  arMode === 'camera'
                    ? {transform: `translate(${tilt.x}px, ${tilt.y}px)`}
                    : undefined
                }
                className={`relative w-64 overflow-hidden rounded-t-full rounded-b-xl border-2 transition-all duration-300 sm:w-72 ${
                  isUnlocked
                    ? 'shimmer-done border-[#E7B764] shadow-[0_0_50px_rgba(231,183,100,0.38)]'
                    : 'border-[#E7B764]/65 shadow-[0_0_32px_rgba(231,183,100,0.2)]'
                }`}
              >
                {mediaView === 'thread' ? (
                  <HeroConstellation
                    heroId={activeHero.id}
                    heroName={activeHero.name}
                    unlocked={isUnlocked}
                  />
                ) : (
                  <ArtImage
                    src={
                      mediaView === 'photo'
                        ? HERO_AUTHENTIC_PHOTO[activeHero.id] || './museum/izba-windows-cradle-1280.webp'
                        : activeHero.image
                    }
                    alt={
                      mediaView === 'photo'
                        ? `Подлинная экспозиция музея рядом с образом «${activeHero.name}»`
                        : activeHero.name
                    }
                    sizes="300px"
                    className={`aspect-[3/4] w-full object-cover transition-all duration-700 ${
                      isUnlocked ? 'opacity-100' : 'opacity-90'
                    }`}
                  />
                )}
                <div className="bg-[#14100D]/88 px-4 py-3 text-center backdrop-blur-sm">
                  <div className="font-display text-2xl text-[#FAF2E3]">{activeHero.name}</div>
                  <div className="font-ui text-[11px] uppercase tracking-[0.16em] text-[#E7B764]">
                    {activeHero.tale}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Карточка загадки и музейного факта */}
        <div className="flex flex-col justify-between gap-6 lg:col-span-6">
          <div className="izba-frame space-y-5 rounded-xl bg-[#1B140F] p-6 sm:p-7">
            <div className="space-y-2">
              <span className="font-ui text-xs uppercase tracking-[0.18em] text-[#E7B764]">
                Встреча у точки: QR · {activeHero.qrSlug}
              </span>
              <h2 className="font-display text-3xl text-[#FAF2E3]">{activeHero.name}</h2>
              <blockquote className="border-l-2 border-[#E7B764]/60 pl-3 font-poem text-xl italic text-[#F3D28C]">
                {activeHero.quote}
              </blockquote>
            </div>

            <div className="space-y-3 border-t border-[#E7B764]/15 pt-5">
              <div className="font-ui text-xs uppercase tracking-[0.14em] text-[#B3A48D]">
                Загадка героя для вплетения в клубок
              </div>
              <p className="font-book text-base leading-relaxed text-[#FAF2E3]">
                {activeHero.riddle}
              </p>

              <div className="space-y-2 pt-1">
                {activeHero.riddleOptions.map((opt, idx) => {
                  const chosen = selectedRiddleIdx === idx;
                  const right = idx === activeHero.correctAnswerIndex;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => handleAnswerRiddle(idx)}
                      className={`w-full rounded-lg border px-4 py-3 text-left font-book text-sm leading-snug transition-all ${
                        (isUnlocked && right) || (chosen && right)
                          ? 'shimmer-done border-[#E7B764] bg-[#192920] text-[#FAF2E3]'
                          : chosen && !right
                            ? 'shake-soft border-[#C44A2D] bg-[#C44A2D]/18 text-[#F3D28C]'
                            : 'border-[#E7B764]/20 bg-[#14100D]/70 text-[#EDE2CF] hover:border-[#E7B764]/55'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              {wrongAttempt && (
                <p className="font-book text-xs italic text-[#E7B764]">
                  Попробуйте другой вариант — прислушайтесь к фольклорной логике сказки.
                </p>
              )}
            </div>

            {isUnlocked && (
              <div className="shimmer-done rounded-lg border border-[#E7B764]/35 bg-[#192920]/70 p-4">
                <div className="flex items-center gap-1.5 font-ui text-xs uppercase tracking-[0.14em] text-[#E7B764]">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Образ открыт · Связь с Кобрино</span>
                </div>
                <p className="mt-1.5 font-book text-sm leading-relaxed text-[#EDE2CF]">
                  {activeHero.museumFact}
                </p>
              </div>
            )}
          </div>

          <OrnamentDivider />

          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#E7B764]/15 bg-[#19130F] px-5 py-4">
            <span className="font-ui text-xs text-[#D8CBB6]">
              Открыто {state.unlockedHeroes.length} из {AR_HEROES.length} героев
            </span>
            <button
              type="button"
              onClick={() => onNavigate('klubok')}
              className="inline-flex items-center gap-2 rounded bg-[#E7B764] px-4 py-2 font-ui text-xs font-medium text-[#14100D] transition-colors hover:bg-[#F3D28C]"
            >
              <span>Перейти к Клубку и открытке</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
