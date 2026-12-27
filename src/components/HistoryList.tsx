import { useMemo, useState } from 'react';
import { Clock, Trash2 } from 'lucide-react';
import { getRelativeTimeBn } from '../data/countries';
import type { CheckStatus, HistoryItem } from '../types';
import { STATUS_CONFIG } from './statusMeta';

interface HistoryListProps {
  items: HistoryItem[];
  onSelect: (item: HistoryItem) => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
}

type FilterTab = 'all' | 'active' | 'banned';

export function HistoryList({
  items,
  onSelect,
  onDelete,
  onClearAll,
}: HistoryListProps) {
  const [filter, setFilter] = useState<FilterTab>('all');

  const filtered = useMemo(() => {
    if (filter === 'all') return items;
    return items.filter((item) => item.status === filter);
  }, [items, filter]);

  const counts = useMemo(() => {
    return items.reduce(
      (acc, cur) => {
        if (cur.status === 'active') acc.active += 1;
        if (cur.status === 'banned') acc.banned += 1;
        return acc;
      },
      { active: 0, banned: 0 }
    );
  }, [items]);

  const filterLabel: Record<FilterTab, string> = {
    all: `সব (${items.length})`,
    active: `সক্রিয় (${counts.active})`,
    banned: `ব্যানড (${counts.banned})`,
  };

  return (
    <section className="rounded-2xl border border-[#242933] bg-[#13161B] p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Clock className="h-4 w-4 text-zinc-400" />
          <h2 className="text-sm font-semibold text-zinc-100">সাম্প্রতিক তালিকা</h2>
        </div>
        {items.length > 0 && (
          <button
            type="button"
            onClick={onClearAll}
            className="min-h-[36px] rounded-lg px-2 text-xs font-medium text-zinc-400 transition-colors hover:bg-[#1B2029] hover:text-rose-400 whitespace-nowrap"
          >
            সব মুছুন
          </button>
        )}
      </div>

      {items.length > 0 && (
        <div className="mt-3 flex items-center gap-1 rounded-xl bg-[#0B0D10] p-1">
          {(['all', 'active', 'banned'] as FilterTab[]).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`min-h-[36px] flex-1 rounded-lg px-2 text-xs font-medium transition-colors whitespace-nowrap tabular-nums ${
                filter === tab
                  ? 'bg-[#202631] text-white'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {filterLabel[tab]}
            </button>
          ))}
        </div>
      )}

      {items.length === 0 ? (
        <p className="mt-3 text-xs leading-relaxed text-zinc-400">
          এখনো কোনো নম্বর সংরক্ষিত নেই। নম্বর যাচাই করে "নেক্সট" চাপলে এখানে জমা হবে।
        </p>
      ) : filtered.length === 0 ? (
        <p className="mt-4 text-center text-xs text-zinc-400">
          এই ফিল্টারে কোনো নম্বর নেই।
        </p>
      ) : (
        <ul className="mt-3 divide-y divide-[#20252F]">
          {filtered.map((item) => {
            const meta = STATUS_CONFIG[item.status as CheckStatus] ?? STATUS_CONFIG.unverified;
            const StatusIcon = meta.Icon;
            return (
              <li key={item.id} className="flex items-center gap-2 py-2.5 first:pt-1 last:pb-0">
                <button
                  type="button"
                  onClick={() => onSelect(item)}
                  className="flex min-h-[48px] min-w-0 flex-1 items-center gap-3 rounded-xl px-1.5 text-left transition-colors hover:bg-[#1A1F28]"
                >
                  <StatusIcon className={`h-4 w-4 shrink-0 ${meta.textClass}`} />
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-mono text-sm font-medium tabular-nums text-zinc-100">
                      {item.formatted}
                    </div>
                    <div className="mt-0.5 flex items-center gap-1.5 truncate text-xs text-zinc-400">
                      <span className={meta.textClass}>{meta.shortBn}</span>
                      <span aria-hidden="true">·</span>
                      <span>{getRelativeTimeBn(item.checkedAt)}</span>
                      {item.note && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="truncate text-zinc-500">{item.note}</span>
                        </>
                      )}
                    </div>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(item.id)}
                  aria-label={`${item.formatted} মুছে ফেলুন`}
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-zinc-500 transition-colors hover:bg-[#1C212A] hover:text-rose-400"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
