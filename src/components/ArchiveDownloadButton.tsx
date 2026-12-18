import React, {useEffect, useState} from 'react';
import {Check, Download, Loader2} from 'lucide-react';

const ARCHIVE_URL = './downloads/kod-ariny-github-runable.zip';
const ARCHIVE_NAME = 'kod-ariny-github-runable.zip';

interface ArchiveDownloadButtonProps {
  variant?: 'footer' | 'card';
  className?: string;
}

function formatMb(bytes: number): string {
  return `${(bytes / (1024 * 1024)).toFixed(1).replace('.', ',')} МБ`;
}

export const ArchiveDownloadButton: React.FC<ArchiveDownloadButtonProps> = ({
  variant = 'footer',
  className = '',
}) => {
  const [available, setAvailable] = useState<boolean>(false);
  const [sizeBytes, setSizeBytes] = useState<number>(0);
  const [status, setStatus] = useState<'idle' | 'downloading' | 'done' | 'error'>('idle');
  const [progressPct, setProgressPct] = useState<number | null>(null);
  const [errorMsg, setErrorMsg] = useState<string>('');

  useEffect(() => {
    let active = true;
    fetch(ARCHIVE_URL, {method: 'HEAD', cache: 'no-store'})
      .then((res) => {
        if (!active) return;
        const ct = (res.headers.get('content-type') || '').toLowerCase();
        const isZip =
          res.ok && !ct.includes('text/html') && (ct.includes('zip') || ct.includes('octet-stream'));
        if (isZip) {
          setAvailable(true);
          const len = Number(res.headers.get('content-length') || 0);
          if (Number.isFinite(len) && len > 0) setSizeBytes(len);
        } else {
          setAvailable(false);
        }
      })
      .catch(() => {
        if (active) setAvailable(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (!available) return null;

  const handleDownload = async () => {
    if (status === 'downloading') return;
    setStatus('downloading');
    setProgressPct(0);
    setErrorMsg('');

    try {
      const res = await fetch(ARCHIVE_URL, {cache: 'no-store'});
      const ct = (res.headers.get('content-type') || '').toLowerCase();
      if (!res.ok || ct.includes('text/html')) {
        throw new Error('Архив временно недоступен на сервере.');
      }

      const total = Number(res.headers.get('content-length') || sizeBytes || 0);
      let blob: Blob;

      if (res.body && total > 0) {
        const reader = res.body.getReader();
        const chunks: BlobPart[] = [];
        let received = 0;

        while (true) {
          const {done, value} = await reader.read();
          if (done) break;
          if (value) {
            chunks.push(value);
            received += value.length;
            setProgressPct(Math.min(100, Math.round((received / total) * 100)));
          }
        }
        blob = new Blob(chunks, {type: 'application/zip'});
      } else {
        blob = await res.blob();
        setProgressPct(100);
      }

      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = ARCHIVE_NAME;
      a.rel = 'noopener';
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(blobUrl), 60000);

      setStatus('done');
      window.setTimeout(() => {
        setStatus('idle');
        setProgressPct(null);
      }, 3500);
    } catch (err) {
      setStatus('error');
      setProgressPct(null);
      setErrorMsg(
        err instanceof Error ? err.message : 'Не удалось скачать архив. Попробуйте прямую ссылку.'
      );
    }
  };

  const sizeLabel = sizeBytes > 0 ? formatMb(sizeBytes) : 'ZIP';

  if (variant === 'card') {
    return (
      <section
        className={`izba-frame rounded-xl border-[#E7B764]/25 bg-[#19130F] p-5 sm:p-6 ${className}`}
        aria-label="Скачать исходный код проекта"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <p className="font-ui text-xs uppercase tracking-[0.18em] text-[#E7B764]">
              Открытый репозиторий
            </p>
            <h2 className="font-display text-2xl text-[#FAF2E3]">
              Архив проекта для GitHub и Runable
            </h2>
            <p className="font-book text-sm text-[#B3A48D]">
              Полный исходный код, 16 очищенных масляных иллюстраций, 7 фото музея Кобрино,
              инструкции, лицензия MIT и автодеплой на GitHub Pages.
            </p>
          </div>

          <div className="flex shrink-0 flex-col items-stretch gap-2 sm:items-end">
            <button
              type="button"
              onClick={() => void handleDownload()}
              disabled={status === 'downloading'}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#E7B764] px-4 py-2.5 font-ui text-xs font-medium text-[#14100D] transition-colors hover:bg-[#F3D28C] disabled:opacity-75"
            >
              {status === 'downloading' ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Загрузка{progressPct !== null ? `… ${progressPct}%` : '…'}</span>
                </>
              ) : status === 'done' ? (
                <>
                  <Check className="h-4 w-4" />
                  <span>Архив скачан</span>
                </>
              ) : (
                <>
                  <Download className="h-4 w-4" />
                  <span>Скачать ZIP ({sizeLabel})</span>
                </>
              )}
            </button>

            <a
              href={ARCHIVE_URL}
              download={ARCHIVE_NAME}
              className="text-center font-ui text-[11px] text-[#B3A48D] underline decoration-[#E7B764]/40 underline-offset-2 transition-colors hover:text-[#F3D28C]"
            >
              Прямая ссылка на {ARCHIVE_NAME}
            </a>
          </div>
        </div>

        {status === 'error' && (
          <p className="mt-3 font-ui text-xs text-[#E88A6F]" role="alert">
            {errorMsg}
          </p>
        )}
      </section>
    );
  }

  return (
    <div className={`inline-flex flex-wrap items-center gap-2 ${className}`}>
      <button
        type="button"
        onClick={() => void handleDownload()}
        disabled={status === 'downloading'}
        className="inline-flex items-center gap-1.5 rounded border border-[#E7B764]/35 bg-[#1B140F] px-2.5 py-1 font-ui text-[11px] text-[#F3D28C] transition-colors hover:border-[#E7B764] hover:bg-[#241B14] disabled:opacity-75"
      >
        {status === 'downloading' ? (
          <>
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            <span>{progressPct !== null ? `${progressPct}%` : 'Загрузка…'}</span>
          </>
        ) : status === 'done' ? (
          <>
            <Check className="h-3.5 w-3.5" />
            <span>Готово</span>
          </>
        ) : (
          <>
            <Download className="h-3.5 w-3.5" />
            <span>Скачать ZIP ({sizeLabel})</span>
          </>
        )}
      </button>
      <a
        href={ARCHIVE_URL}
        download={ARCHIVE_NAME}
        className="font-ui text-[11px] text-[#9D8E78] underline decoration-[#E7B764]/30 underline-offset-2 hover:text-[#EDE2CF]"
      >
        прямая ссылка
      </a>
      {status === 'error' && (
        <span className="font-ui text-[11px] text-[#E88A6F]" role="alert">
          {errorMsg}
        </span>
      )}
    </div>
  );
};
