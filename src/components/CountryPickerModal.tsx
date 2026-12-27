import { useMemo, useState } from 'react';
import { Check, Search, X } from 'lucide-react';
import { COUNTRIES } from '../data/countries';
import type { Country } from '../types';

interface CountryPickerModalProps {
  isOpen: boolean;
  selected: Country;
  onSelect: (country: Country) => void;
  onClose: () => void;
}

export function CountryPickerModal({
  isOpen,
  selected,
  onSelect,
  onClose,
}: CountryPickerModalProps) {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return COUNTRIES;
    return COUNTRIES.filter(
      (c) =>
        c.nameBn.toLowerCase().includes(q) ||
        c.nameEn.toLowerCase().includes(q) ||
        c.code.includes(q.replace('+', '')) ||
        c.iso.toLowerCase().includes(q)
    );
  }, [query]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="দেশ ও ডায়াল কোড নির্বাচন করুন"
    >
      <div
        className="animate-sheet-up flex max-h-[82vh] w-full flex-col overflow-hidden rounded-t-3xl border border-[#242933] bg-[#13161B] shadow-2xl sm:max-w-md sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drag handle on mobile */}
        <div className="flex justify-center pt-3 sm:hidden" aria-hidden="true">
          <div className="h-1 w-10 rounded-full bg-zinc-700" />
        </div>

        <div className="flex items-center justify-between border-b border-[#242933] px-5 py-4">
          <h2 className="text-base font-semibold text-zinc-100">দেশ নির্বাচন করুন</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="বন্ধ করুন"
            className="flex h-11 w-11 items-center justify-center rounded-xl text-zinc-400 transition-colors hover:bg-[#1C212A] hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="border-b border-[#242933] px-5 py-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="দেশ বা কোড খুঁজুন (যেমন: 880, ভারত)"
              autoFocus
              className="h-11 w-full rounded-xl border border-[#242933] bg-[#0B0D10] pl-10 pr-4 text-sm text-zinc-100 placeholder:text-zinc-500 transition-colors focus:border-rose-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-2 py-2 pb-safe">
          {filtered.length === 0 ? (
            <div className="px-4 py-10 text-center text-sm text-zinc-400">
              কোনো দেশ পাওয়া যায়নি।
            </div>
          ) : (
            <ul className="space-y-0.5">
              {filtered.map((country) => {
                const isSelected = country.iso === selected.iso;
                return (
                  <li key={country.iso}>
                    <button
                      type="button"
                      onClick={() => {
                        onSelect(country);
                        setQuery('');
                        onClose();
                      }}
                      className={`flex min-h-[54px] w-full items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-left transition-colors ${
                        isSelected
                          ? 'bg-rose-600/15 text-white'
                          : 'text-zinc-200 hover:bg-[#1A1F28]'
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="text-xl leading-none" aria-hidden="true">
                          {country.flag}
                        </span>
                        <div className="min-w-0">
                          <div className="truncate text-sm font-medium">{country.nameBn}</div>
                          <div className="truncate text-xs text-zinc-400">{country.nameEn}</div>
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-2.5">
                        <span className="font-mono text-sm tabular-nums text-zinc-300">
                          +{country.code}
                        </span>
                        {isSelected && <Check className="h-4 w-4 text-rose-400" />}
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
