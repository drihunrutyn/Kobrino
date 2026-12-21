import React, {useEffect, useMemo, useState} from 'react';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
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
import {matchDialectForms} from '../lib/highlight';
import {JourneyState} from '../lib/journeyState';
import {track} from '../lib/analytics';
import {ArtImage} from './ArtImage';
import {WaveformThreads} from './WaveformThreads';
import {HeroConstellation} from './HeroConstellation';
import {OrnamentDivider} from './ornaments';

const STORY_CONSTELLATION: Record<string, string> = {
  pryalka: 'squirrel',
  cradle: 'goldfish',
  torba: 'swan',
  winter: 'kot',
};

const AUDIO_PREFS_KEY = 'kod_ariny_audio_v1';

interface AudioPrefs {
  volume: number;
  muted: boolean;
}

function loadAudioPrefs(visitMode: JourneyState['visitMode']): AudioPrefs {
  const defaultVol = visitMode === 'izba' ? 0.35 : 0.7;
  try {
    const raw = window.localStorage.getItem(AUDIO_PREFS_KEY);
    if (!raw) return {volume: defaultVol, muted: false};
    const parsed = JSON.parse(raw) as Partial<AudioPrefs>;
    return {
      volume:
        typeof parsed.volume === 'number' && Number.isFinite(parsed.volume)
          ? Math.max(0, Math.min(1, parsed.volume))
          : defaultVol,
      muted: Boolean(parsed.muted),
    };
  } catch {
    return {volume: defaultVol, muted: false};
  }
}

function saveAudioPrefs(prefs: AudioPrefs): void {
  try {
    window.localStorage.setItem(AUDIO_PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // ignore storage errors
  }
}

interface SkazkotekaViewProps {
  state: JourneyState;
  initialItemId?: string;
  globalMuted?: boolean;
  onToggleGlobalMute?: () => void;
  onMarkHeard: (storyId: string) => void;
  onCollectWord: (wordId: string) => void;
  onNavigate: (route: RouteId) => void;
}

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

  const tokens = text.split(/(\s+|[.,;:!?«»—–()]+)/);
  const matches = matchDialectForms(tokens, words);
  return matches.map(({token: tok, word}, idx) => {
    if (!word) return <React.Fragment key={idx}>{tok}</React.Fragment>;

    const already = collectedWords.includes(word.id);
    return (
      <button
        key={idx}
        type="button"
        onClick={() => onSelectWord(word)}
        className={`inline cursor-pointer border-b border-dotted px-0.5 transition-colors ${
          already
            ? 'border-[#E7B764]/80 text-[#F3D28C]'
            : 'border-[#E7B764] bg-[#E7B764]/12 text-[#F3D28C] hover:bg-[#E7B764]/25'
        }`}
        title={`Узнать слово «${word.word}»`}
      >
        {tok}
      </button>
    );
  });
}

export const SkazkotekaView: React.FC<SkazkotekaViewProps> = ({
  state,
  initialItemId,
  globalMuted,
  onToggleGlobalMute,
  onMarkHeard,
  onCollectWord,
  onNavigate,
}) => {
  const startStory = useMemo(
    () =>
      SKAZKOTEKA_ITEMS.find((s) => s.id === initialItemId || s.qrSlug === initialItemId) ||
      SKAZKOTEKA_ITEMS[0],
    [initialItemId]
  );

  const [activeStory, setActiveStory] = useState<SkazkotekaStory>(startStory);
  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [selectedWord, setSelectedWord] = useState<DialectWord | null>(null);
  const [audioPrefs, setAudioPrefs] = useState<AudioPrefs>(() => loadAudioPrefs(state.visitMode));
  const [mediaView, setMediaView] = useState<'oil' | 'thread' | 'photo'>('oil');

  useEffect(() => {
    if (initialItemId) {
      const found = SKAZKOTEKA_ITEMS.find(
        (s) => s.id === initialItemId || s.qrSlug === initialItemId
      );
      if (found) setActiveStory(found);
    }
  }, [initialItemId]);

  const effectiveMuted = typeof globalMuted === 'boolean' ? globalMuted : audioPrefs.muted;

  useEffect(() => {
    izbaAudio.setVolume(audioPrefs.volume);
    izbaAudio.setMuted(effectiveMuted);
    saveAudioPrefs({volume: audioPrefs.volume, muted: effectiveMuted});
  }, [audioPrefs.volume, effectiveMuted]);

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
      izbaAudio.setVolume(audioPrefs.volume);
      izbaAudio.setMuted(effectiveMuted);
      izbaAudio.start(activeStory.soundMode);
      setIsPlaying(true);
      onMarkHeard(activeStory.id);
      track('story_play', {storyId: activeStory.id});
    }
  };

  const handleVolumeChange = (volume: number) => {
    setAudioPrefs({volume, muted: volume === 0});
    if (volume > 0 && effectiveMuted && onToggleGlobalMute) {
      onToggleGlobalMute();
    } else if (volume === 0 && !effectiveMuted && onToggleGlobalMute) {
      onToggleGlobalMute();
    }
  };

  const toggleMute = () => {
    if (onToggleGlobalMute) {
      onToggleGlobalMute();
    } else {
      setAudioPrefs((prev) => ({...prev, muted: !prev.muted}));
    }
  };

  const handleSwitchMedia = (next: 'oil' | 'thread' | 'photo') => {
    setMediaView(next);
    if (next === 'photo') {
      track('authentic_photo_view', {storyId: activeStory.id});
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
          <p className="font-ritual text-[11px] text-[#E7B764]">
            Модуль I · Иммерсивный звук избы
          </p>
          <h1 className="font-folk text-3xl text-[#FAF2E3] sm:text-4xl">Сказкотека</h1>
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
        <div
          className={`izba-frame flex flex-col justify-between rounded-xl bg-gradient-to-b from-[#16231C] via-[#15120F] to-[#14100D] p-6 lg:col-span-5 ${
            activeStory.id === 'winter' ? 'frost-vignette' : ''
          }`}
        >
          <div className="space-y-4 text-center">
            <p className="font-ritual text-[10px] text-[#E7B764]">
              {activeStory.locationInIzba}
            </p>

            {/* Переключатель Масло / Нить / Подлинное фото */}
            <div className="inline-flex rounded-md border border-[#E7B764]/25 bg-[#14100D]/80 p-0.5 font-ui text-[11px]">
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
                  onClick={() => handleSwitchMedia(tab.id)}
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

            {/* Арочный медальон картины / нити / подлинного фото */}
            <div className="relative mx-auto w-56 sm:w-64">
              <div
                className={`overflow-hidden rounded-t-full rounded-b-lg border-2 transition-all duration-700 ${
                  isPlaying
                    ? 'border-[#E7B764] shadow-[0_0_40px_rgba(231,183,100,0.28)]'
                    : 'border-[#E7B764]/45'
                }`}
              >
                {mediaView === 'thread' ? (
                  <HeroConstellation
                    heroId={STORY_CONSTELLATION[activeStory.id] || 'kot'}
                    heroName={activeStory.objectName}
                    unlocked={isHeard}
                  />
                ) : (
                  <ArtImage
                    src={mediaView === 'photo' ? activeStory.authenticPhoto : activeStory.artifactImage}
                    alt={
                      mediaView === 'photo'
                        ? `Подлинная экспозиция музея: ${activeStory.objectName}`
                        : activeStory.objectName
                    }
                    sizes="256px"
                    className="aspect-[4/5] w-full object-cover"
                  />
                )}
              </div>
              {mediaView === 'photo' && (
                <p className="mt-1.5 font-ui text-[10px] text-[#B3A48D]">
                  Подлинное фото интерьера музея в Кобрино
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <h2 className="font-display text-3xl text-[#FAF2E3]">{activeStory.title}</h2>
              <p className="font-poem text-lg italic text-[#E7B764]">{activeStory.epigraph}</p>
            </div>
          </div>

          {/* Живая волна нитей + клубок от анализатора звука */}
          <div className="mt-4">
            <WaveformThreads
              isPlaying={isPlaying}
              muted={effectiveMuted}
              progress={Math.min(1, elapsedSec / 45)}
            />
          </div>

          {/* Живой аудио-плеер */}
          <div className="mt-4 space-y-4 border-t border-[#E7B764]/15 pt-4">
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

            {/* Громкость и mute */}
            <div className="flex items-center gap-3 rounded-md border border-[#E7B764]/15 bg-[#14100D]/70 px-3 py-2">
              <button
                type="button"
                onClick={toggleMute}
                aria-label={effectiveMuted ? 'Включить звук' : 'Выключить звук'}
                className="text-[#E7B764] transition-colors hover:text-[#F3D28C]"
              >
                {effectiveMuted || audioPrefs.volume === 0 ? (
                  <VolumeX className="h-4 w-4" />
                ) : (
                  <Volume2 className="h-4 w-4" />
                )}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={effectiveMuted ? 0 : audioPrefs.volume}
                onChange={(e) => handleVolumeChange(Number(e.target.value))}
                aria-label="Громкость звука избы"
                className="h-1.5 flex-1 cursor-pointer accent-[#E7B764]"
              />
              <span className="w-9 text-right font-ui text-[11px] tabular-nums text-[#B3A48D]">
                {Math.round((effectiveMuted ? 0 : audioPrefs.volume) * 100)}%
              </span>
            </div>

            <p className="font-ui text-[11px] italic text-[#B3A48D]">
              В музее слушайте тихо или в наушниках.
            </p>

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

          {/* Встроенный словарь главы */}
          <OrnamentDivider />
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
