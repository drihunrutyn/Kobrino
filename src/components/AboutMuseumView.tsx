import React, {useMemo, useState} from 'react';
import QRCode from 'qrcode';
import {
  MapPin,
  Clock,
  QrCode,
  ExternalLink,
  Copy,
  Check,
  Phone,
  Mail,
  Ticket,
  Navigation,
  Code2,
  Download,
} from 'lucide-react';
import {
  AR_HEROES,
  MUSEUM_INFO,
  RouteId,
  SKAZKOTEKA_ITEMS,
} from '../data/museumData';
import {SacredLogo} from './SacredLogo';
import {ArtImage} from './ArtImage';
import {plaqueUrl} from '../lib/links';
import {track} from '../lib/analytics';

interface AboutMuseumViewProps {
  onNavigate: (route: RouteId, itemId?: string, tabletMode?: boolean) => void;
}

const REAL_KOBRINO_PHOTOS = [
  {
    src: './museum/izba-windows-cradle-1280.webp',
    caption: 'Подлинная изба в д. Кобрино: два окна, сундук и подвесная люлька',
  },
  {
    src: './museum/stove-sarafan-1280.webp',
    caption: 'Белёная русская печь и красный сарафан на бревенчатой стене',
  },
  {
    src: './museum/red-corner-rushnik-1280.webp',
    caption: 'Красный угол с вышитым рушником и старинной лампадой',
  },
  {
    src: './museum/wooden-tools-1280.webp',
    caption: 'Крестьянский быт и резной деревянный инструмент у сруба',
  },
];

interface QrPlaque {
  slug: string;
  title: string;
  place: string;
  hash: string;
  route: RouteId;
  itemId?: string;
  tablet?: boolean;
}

export const AboutMuseumView: React.FC<AboutMuseumViewProps> = ({onNavigate}) => {
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);

  const qrPlaques = useMemo<QrPlaque[]>(() => {
    const storyPlaques: QrPlaque[] = SKAZKOTEKA_ITEMS.map((s) => ({
      slug: s.qrSlug.toUpperCase(),
      title: s.objectName,
      place: s.locationInIzba,
      hash: `#/skazkoteka?point=${s.qrSlug}`,
      route: 'skazkoteka',
      itemId: s.id,
    }));

    const labPlaque: QrPlaque = {
      slug: 'LAB-STOL',
      title: 'Стойка «Лаборатория слова»',
      place: 'Режим планшета в избе',
      hash: '#/lab?mode=tablet',
      route: 'lab',
      tablet: true,
    };

    const heroPlaques: QrPlaque[] = AR_HEROES.map((h) => ({
      slug: `AR-${h.qrSlug.toUpperCase()}`,
      title: h.name,
      place: h.spotInMuseum,
      hash: `#/ar?hero=${h.qrSlug}`,
      route: 'ar',
      itemId: h.id,
    }));

    return [...storyPlaques, labPlaque, ...heroPlaques];
  }, []);

  const handleCopy = (q: QrPlaque) => {
    const fullUrl = plaqueUrl(q.hash, q.slug);
    void navigator.clipboard?.writeText(fullUrl).catch(() => undefined);
    setCopiedSlug(q.slug);
    window.setTimeout(() => setCopiedSlug(null), 2000);
  };

  const handleDownloadSvg = async (q: QrPlaque) => {
    const fullUrl = plaqueUrl(q.hash, q.slug);
    const svg = await QRCode.toString(fullUrl, {
      type: 'svg',
      margin: 2,
      width: 512,
      color: {dark: '#211912', light: '#EFE5D2'},
    });
    const blob = new Blob([svg], {type: 'image/svg+xml;charset=utf-8'});
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${q.slug}.svg`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    track('qr_svg_download', {slug: q.slug});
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

          <div className="flex shrink-0 flex-col items-start gap-3 rounded-lg border border-[#E7B764]/20 bg-[#14100D] p-5 md:w-88">
            <div className="flex items-center gap-3">
              <SacredLogo size={46} />
              <div>
                <div className="font-display text-xl text-[#FAF2E3]">{MUSEUM_INFO.projectTitle}</div>
                <div className="font-ui text-xs text-[#E7B764]">{MUSEUM_INFO.operator}</div>
              </div>
            </div>
            <div className="w-full space-y-2.5 border-t border-[#E7B764]/15 pt-3 font-ui text-xs text-[#D8CBB6]">
              <div className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#E7B764]" />
                <span>{MUSEUM_INFO.address}</span>
              </div>
              <div className="flex items-start gap-2">
                <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#E7B764]" />
                <div className="space-y-1">
                  <div>{MUSEUM_INFO.hoursSummer}</div>
                  <div>{MUSEUM_INFO.hoursWinter}</div>
                  <div className="text-[11px] text-[#B3A48D]">{MUSEUM_INFO.hoursNote}</div>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Ticket className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#E7B764]" />
                <span>{MUSEUM_INFO.tickets}</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 shrink-0 text-[#E7B764]" />
                <a
                  href={`mailto:${MUSEUM_INFO.email}`}
                  className="text-[#EDE2CF] underline decoration-[#E7B764]/40 underline-offset-2 hover:text-[#F3D28C]"
                >
                  {MUSEUM_INFO.email}
                </a>
              </div>
              <div className="flex items-center gap-2">
                <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#E7B764]" />
                <a
                  href={MUSEUM_INFO.vk}
                  target="_blank"
                  rel="noopener"
                  className="text-[#EDE2CF] underline decoration-[#E7B764]/40 underline-offset-2 hover:text-[#F3D28C]"
                >
                  Сообщество ВКонтакте
                </a>
              </div>
            </div>
            <a
              href={MUSEUM_INFO.phoneHref}
              className="mt-1 flex w-full flex-col items-center justify-center gap-0.5 rounded-md bg-[#E7B764] px-4 py-2.5 text-center font-ui text-[#14100D] transition-colors hover:bg-[#F3D28C]"
            >
              <span className="inline-flex items-center gap-1.5 text-xs font-medium">
                <Phone className="h-3.5 w-3.5 shrink-0" />
                <span>Записаться на экскурсию</span>
              </span>
              <span className="whitespace-nowrap text-xs font-semibold tracking-wide">
                {MUSEUM_INFO.phone}
              </span>
            </a>
            <p className="border-t border-[#E7B764]/10 pt-2.5 font-ui text-[11px] leading-relaxed text-[#B3A48D]">
              {MUSEUM_INFO.credits}
            </p>
          </div>
        </div>
      </section>

      {/* Как добраться */}
      <section className="izba-frame rounded-xl bg-[#19130F] p-6 sm:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-2xl space-y-2">
            <p className="font-ui text-xs uppercase tracking-[0.18em] text-[#E7B764]">
              Дорога в Кобрино
            </p>
            <h2 className="font-display text-3xl text-[#FAF2E3]">Как добраться</h2>
            <p className="font-book text-sm leading-relaxed text-[#D8CBB6]">
              Из Санкт-Петербурга удобно доехать электричкой с Балтийского вокзала до станции
              «Суйда» или «Прибытково», либо до Гатчины и далее местным автобусом в сторону д.
              Кобрино. На автомобиле — по Киевскому шоссе (Р-23) до поворота на Кобрино;
              дорога от КАД занимает около часа.
            </p>
          </div>
          <a
            href="https://yandex.ru/maps/?text=%D0%9A%D0%BE%D0%B1%D1%80%D0%B8%D0%BD%D0%BE%20%D0%B4%D0%BE%D0%BC%D0%B8%D0%BA%20%D0%BD%D1%8F%D0%BD%D0%B8%20%D0%9F%D1%83%D1%88%D0%BA%D0%B8%D0%BD%D0%B0"
            target="_blank"
            rel="noopener"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-md border border-[#E7B764]/45 px-4 py-2.5 font-ui text-xs font-medium text-[#F3D28C] transition-colors hover:border-[#E7B764] hover:bg-[#E7B764]/10"
          >
            <Navigation className="h-3.5 w-3.5" />
            <span>Открыть в Яндекс.Картах</span>
          </a>
        </div>
      </section>

      {/* Открытый код */}
      <section className="rounded-xl border border-[#E7B764]/20 bg-[#18120E] p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2 font-ui text-xs uppercase tracking-[0.16em] text-[#E7B764]">
              <Code2 className="h-4 w-4" />
              <span>Открытый код</span>
            </div>
            <p className="font-book text-sm text-[#D8CBB6]">
              Проект открыт: код, дизайн-система и инструкции лежат в репозитории.
            </p>
          </div>
          <a
            href="https://github.com/drihunrutyn/Kobrino"
            target="_blank"
            rel="noopener"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-md border border-[#E7B764]/45 px-4 py-2 font-ui text-xs font-medium text-[#F3D28C] transition-colors hover:border-[#E7B764] hover:bg-[#E7B764]/10"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>Открыть репозиторий на GitHub</span>
          </a>
        </div>
      </section>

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
              <ArtImage
                src={photo.src}
                alt={photo.caption}
                sizes="(max-width: 640px) 100vw, 560px"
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
          {qrPlaques.map((q) => (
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

              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#E7B764]/10 pt-3">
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
                  onClick={() => handleCopy(q)}
                  className="inline-flex items-center gap-1 rounded border border-[#E7B764]/35 px-2.5 py-1.5 font-ui text-xs text-[#EDE2CF] hover:border-[#E7B764]"
                  title="Скопировать ссылку для QR-кода (с UTM)"
                  aria-label={`Скопировать ссылку для ${q.slug}`}
                >
                  {copiedSlug === q.slug ? (
                    <Check className="h-3.5 w-3.5 text-[#E7B764]" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => void handleDownloadSvg(q)}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded border border-[#E7B764]/30 px-2.5 py-1.5 font-ui text-xs text-[#EDE2CF] transition-colors hover:border-[#E7B764] hover:text-[#F3D28C]"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Скачать QR (SVG)</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
