import React, {useMemo, useState} from 'react';
import {BarChart3, Download, Trash2} from 'lucide-react';
import {clearStats, readStats} from '../lib/analytics';

const EVENT_LABELS: Record<string, string> = {
  route_view: 'Просмотр раздела',
  story_play: 'Запуск истории в Сказкотеке',
  verse_solved: 'Верный ответ в Лаборатории',
  hero_unlocked: 'Открытый герой квеста',
  postcard_download: 'Скачивание открытки',
  postcard_share: 'Поделились открыткой',
  qr_svg_download: 'Скачивание QR-таблички (SVG)',
  qr_entry: 'Переход по QR-табличке',
  offline_ready: 'Готовность офлайн-режима',
};

export const StatsView: React.FC = () => {
  const [tick, setTick] = useState(0);
  const stats = useMemo(() => readStats(), [tick]);
  const countRows = Object.entries(stats.counts).sort((a, b) => b[1] - a[1]);

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(stats, null, 2)], {type: 'application/json'});
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'kod-ariny-stats.json';
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleClear = () => {
    if (window.confirm('Очистить локальную статистику событий пилота?')) {
      clearStats();
      setTick((t) => t + 1);
    }
  };

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col gap-4 border-b border-[#E7B764]/15 pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-ui text-xs uppercase tracking-[0.2em] text-[#E7B764]">
            Локальная телеметрия пилота
          </p>
          <h1 className="font-display text-3xl text-[#FAF2E3] sm:text-4xl">Статистика пилота</h1>
          <p className="mt-1 font-book text-sm text-[#D8CBB6]">
            События хранятся только в этом браузере (до 500 последних записей), без аккаунтов и
            передачи персональных данных.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 rounded bg-[#E7B764] px-3.5 py-2 font-ui text-xs font-medium text-[#14100D] transition-colors hover:bg-[#F3D28C]"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Экспорт JSON</span>
          </button>
          <button
            type="button"
            onClick={handleClear}
            className="inline-flex items-center gap-1.5 rounded border border-[#E7B764]/35 px-3.5 py-2 font-ui text-xs text-[#D8CBB6] transition-colors hover:border-[#C44A2D] hover:text-[#FAF2E3]"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Очистить</span>
          </button>
        </div>
      </div>

      {/* Сводка счётчиков */}
      <section className="izba-frame rounded-xl bg-[#19130F] p-5 sm:p-6">
        <div className="mb-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-ui text-xs uppercase tracking-[0.16em] text-[#E7B764]">
            <BarChart3 className="h-4 w-4" />
            <span>Сводка по событиям</span>
          </div>
          <span className="font-ui text-xs text-[#B3A48D]">Всего записей: {stats.total}</span>
        </div>

        {countRows.length === 0 ? (
          <p className="font-book text-sm text-[#B3A48D]">
            Пока нет зафиксированных событий. Пройдите по разделам избы, чтобы увидеть статистику.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left font-ui text-xs">
              <thead>
                <tr className="border-b border-[#E7B764]/20 text-[#B3A48D]">
                  <th className="py-2 pr-4 font-medium">Событие</th>
                  <th className="py-2 pr-4 font-medium">Код</th>
                  <th className="py-2 text-right font-medium">Количество</th>
                </tr>
              </thead>
              <tbody>
                {countRows.map(([event, count]) => (
                  <tr key={event} className="border-b border-[#E7B764]/10 text-[#EDE2CF]">
                    <td className="py-2.5 pr-4">{EVENT_LABELS[event] || event}</td>
                    <td className="py-2.5 pr-4 font-mono text-[11px] text-[#B3A48D]">{event}</td>
                    <td className="py-2.5 text-right tabular-nums text-[#E7B764]">{count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Последние события */}
      {stats.events.length > 0 && (
        <section className="izba-frame rounded-xl bg-[#18120E] p-5 sm:p-6">
          <h2 className="mb-4 font-display text-2xl text-[#FAF2E3]">Последние события</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left font-ui text-xs">
              <thead>
                <tr className="border-b border-[#E7B764]/20 text-[#B3A48D]">
                  <th className="py-2 pr-4 font-medium">Время</th>
                  <th className="py-2 pr-4 font-medium">Событие</th>
                  <th className="py-2 pr-4 font-medium">Параметры</th>
                  <th className="py-2 font-medium">UTM</th>
                </tr>
              </thead>
              <tbody>
                {[...stats.events]
                  .reverse()
                  .slice(0, 50)
                  .map((e, idx) => (
                    <tr key={`${e.t}-${idx}`} className="border-b border-[#E7B764]/10 text-[#D8CBB6]">
                      <td className="py-2 pr-4 whitespace-nowrap tabular-nums text-[#B3A48D]">
                        {new Date(e.t).toLocaleString('ru-RU')}
                      </td>
                      <td className="py-2 pr-4 font-mono text-[11px] text-[#F3D28C]">{e.event}</td>
                      <td className="py-2 pr-4 font-mono text-[11px]">
                        {e.params ? JSON.stringify(e.params) : '—'}
                      </td>
                      <td className="py-2 font-mono text-[11px]">
                        {e.utm ? JSON.stringify(e.utm) : '—'}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
};
