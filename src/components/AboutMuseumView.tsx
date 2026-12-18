import React, {useState} from 'react';
import {MapPin, Clock, QrCode, ExternalLink, Copy, Check} from 'lucide-react';
import {MUSEUM_INFO, RouteId} from '../data/museumData';
import {SacredLogo} from './SacredLogo';
import {ArchiveDownloadButton} from './ArchiveDownloadButton';

interface AboutMuseumViewProps {
  onNavigate: (route: RouteId, itemId?: string, tabletMode?: boolean) => void;
}

const REAL_KOBRINO_PHOTOS = [
  {
    src: './museum/izba-windows-cradle.jpg',
    caption: 'Подлинная изба в д. Кобрино: два окна, сундук и подвесная люлька',
  },
  {
    src: './museum/stove-sarafan.jpg',
    caption: 'Белёная русская печь и красный сарафан на бревенчатой стене',
  },
  {
    src: './museum/red-corner-rushnik.jpg',
    caption: 'Красный угол с вышитым рушником и старинной лампадой',
  },
  {
    src: './museum/wooden-tools.jpg',
    caption: 'Крестьянский быт и резной деревянный инструмент у сруба',
  },
];

const QR_PLAQUES: Array<{
  slug: string;
  title: string;
  place: string;
  hash: string;
  route: RouteId;
  itemId?: string;
  tablet?: boolean;
}> = [
  {
    slug: 'PRYALKA-01',
    title: 'Прялка с куделью',
    place: 'Сундук у правого окна избы',
    hash: '#/skazkoteka?point=pryalka',
    route: 'skazkoteka',
    itemId: 'pryalka',
  },
  {
    slug: 'PECH-02',
    title: 'Русская печь и зыбка',
    place: 'Устье белёной печи',
    hash: '#/skazkoteka?point=pech',
    route: 'skazkoteka',
    itemId: 'cradle',
  },
  {
    slug: 'TORBA-03',
    title: 'Красный угол и торба Арины',
    place: 'Божница и сундук',
    hash: '#/skazkoteka?point=torba',
    route: 'skazkoteka',
    itemId: 'torba',
  },
  {
    slug: 'LAB-STOL',
    title: 'Стойка «Лаборатория слова»',
    place: 'Режим планшета в избе',
    hash: '#/lab?mode=tablet',
    route: 'lab',
    tablet: true,
  },
  {
    slug: 'AR-KOT',
    title: 'Кот Учёный у дуба',
    place: 'Крыльцо и двор музея',
    hash: '#/ar?hero=kot',
    route: 'ar',
    itemId: 'kot',
  },
  {
    slug: 'AR-RUSALKA',
    title: 'Русалка у колодца',
    place: 'Колодец во дворе усадьбы',
    hash: '#/ar?hero=rusalka',
    route: 'ar',
    itemId: 'rusalka',
  },
];

export const AboutMuseumView: React.FC<AboutMuseumViewProps> = ({onNavigate}) => {
  const [copiedHash, setCopiedHash] = useState<string | null>(null);

  const handleCopy = (hash: string) => {
    const fullUrl = `${window.location.origin}${window.location.pathname}${hash}`;
    void navigator.clipboard?.writeText(fullUrl).catch(() => undefined);
    setCopiedHash(hash);
    window.setTimeout(() => setCopiedHash(null), 2000);
  };

  return (
    <div className="space-y-10 pb-12">
      {/* Справка о музее и концепции */}
      <section className="izba-frame rounded-xl bg-[#19130F] p-6 sm:p-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
          <div className="max-w-2xl space-y-4">
            <p className="font-ui text-xs uppercase tracking-[0.2em] text-[#E7B764]">
              О месте и цифровой среде
            </p>
            <h1 className="font-display text-3xl text-[#FAF2E3] sm:text-4xl">
              {MUSEUM_INFO.title}
            </h1>
            <p className="dropcap font-book text-base leading-relaxed text-[#D8CBB6]">
              {MUSEUM_INFO.izbaAge} {MUSEUM_INFO.founded} {MUSEUM_INFO.authenticRelic}
            </p>
            <p className="font-book text-sm leading-relaxed text-[#B3A48D]">
              Проект «Код Арины» создан как бережная цифровая оболочка вокруг подлинного памятника:
              не экраны вместо брёвен, а тихий голос избы, живое слово и нить сказки, которые
              работают прямо на смартфоне гостя (в том числе офлайн при слабой деревенской связи).
            </p>
          </div>

          <div className="flex shrink-0 flex-col items-start gap-3 rounded-lg border border-[#E7B764]/20 bg-[#14100D] p-5 md:w-80">
            <div className="flex items-center gap-3">
              <SacredLogo size={46} />
              <div>
                <div className="font-display text-xl text-[#FAF2E3]">{MUSEUM_INFO.projectTitle}</div>
                <div className="font-ui text-xs text-[#E7B764]">Цифровая лаборатория</div>
              </div>
            </div>
            <div className="space-y-2 border-t border-[#E7B764]/15 pt-3 font-ui text-xs text-[#D8CBB6]">
              <div className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#E7B764]" />
                <span>{MUSEUM_INFO.address}</span>
              </div>
              <div className="flex items-start gap-2">
                <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#E7B764]" />
                <span>{MUSEUM_INFO.hoursWinter}</span>
              </div>
            </div>
            <p className="border-t border-[#E7B764]/10 pt-2.5 font-ui text-[11px] leading-relaxed text-[#B3A48D]">
              {MUSEUM_INFO.credits}
            </p>
          </div>
        </div>
      </section>

      <ArchiveDownloadButton variant="card" />

      {/* Подлинные фотографии музея в Кобрино */}
      <section className="space-y-4">
        <div>
          <p className="font-ui text-xs uppercase tracking-[0.18em] text-[#E7B764]">
            Подлинный интерьер
          </p>
          <h2 className="font-display text-3xl text-[#FAF2E3]">Фотографии избы в Кобрино</h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {REAL_KOBRINO_PHOTOS.map((photo) => (
            <figure
              key={photo.src}
              className="izba-frame overflow-hidden rounded-xl bg-[#18120E]"
            >
              <img
                src={photo.src}
                alt={photo.caption}
                className="h-56 w-full object-cover"
              />
              <figcaption className="px-4 py-3 font-book text-xs text-[#D8CBB6]">
                {photo.caption}
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* Точки входа по QR для тестирования в зале и дворе */}
      <section className="space-y-4">
        <div>
          <p className="font-ui text-xs uppercase tracking-[0.18em] text-[#E7B764]">
            Инфраструктура музея
          </p>
          <h2 className="font-display text-3xl text-[#FAF2E3]">
            Прямые QR-ссылки для табличек в избе и дворе
          </h2>
          <p className="mt-1 font-book text-sm text-[#B3A48D]">
            Каждая табличка ведёт посетителя прямо к нужному экспонату, стойке планшета или герою
            во дворе.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {QR_PLAQUES.map((q) => (
            <div
              key={q.slug}
              className="flex flex-col justify-between rounded-xl border border-[#E7B764]/20 bg-[#18120E] p-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 font-ui text-[11px] uppercase tracking-[0.14em] text-[#E7B764]">
                    <QrCode className="h-3.5 w-3.5" />
                    {q.slug}
                  </span>
                </div>
                <h3 className="font-display text-xl text-[#FAF2E3]">{q.title}</h3>
                <p className="font-ui text-xs text-[#B3A48D]">{q.place}</p>
              </div>

              <div className="mt-4 flex items-center gap-2 border-t border-[#E7B764]/10 pt-3">
                <button
                  type="button"
                  onClick={() => onNavigate(q.route, q.itemId, q.tablet)}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded bg-[#E7B764] px-3 py-1.5 font-ui text-xs font-medium text-[#14100D] hover:bg-[#F3D28C]"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>Открыть точку</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleCopy(q.hash)}
                  className="inline-flex items-center gap-1 rounded border border-[#E7B764]/35 px-2.5 py-1.5 font-ui text-xs text-[#EDE2CF] hover:border-[#E7B764]"
                  title="Скопировать ссылку для QR-кода"
                >
                  {copiedHash === q.hash ? (
                    <Check className="h-3.5 w-3.5 text-[#E7B764]" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
