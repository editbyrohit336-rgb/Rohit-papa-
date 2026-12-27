import { useState } from 'react';
import {
  ArrowLeft,
  Check,
  Copy,
  ExternalLink,
  Mail,
  RotateCcw,
  ShieldAlert,
} from 'lucide-react';
import { buildAppealEmail } from '../data/countries';
import type { AppealType, CheckStatus, Country, ValidationResult } from '../types';
import { STATUS_CONFIG, STATUS_OPTIONS } from './statusMeta';

interface StepResultViewProps {
  validation: ValidationResult;
  country: Country;
  currentStatus: CheckStatus;
  note: string;
  onStatusChange: (status: CheckStatus) => void;
  onNoteChange: (note: string) => void;
  onBack: () => void;
  onReset: () => void;
  onCopy: (text: string, label: string) => void;
}

const APPEAL_TABS: { id: AppealType; labelBn: string }[] = [
  { id: 'mistaken', labelBn: 'ভুলবশত ব্যান' },
  { id: 'temporary', labelBn: 'সাময়িক ব্যান' },
  { id: 'permanent', labelBn: 'স্থায়ী ব্যান' },
];

export function StepResultView({
  validation,
  country,
  currentStatus,
  note,
  onStatusChange,
  onNoteChange,
  onBack,
  onReset,
  onCopy,
}: StepResultViewProps) {
  const [appealType, setAppealType] = useState<AppealType>('mistaken');
  const [showAppealBox, setShowAppealBox] = useState(currentStatus === 'banned');

  const statusMeta = STATUS_CONFIG[currentStatus];
  const StatusIcon = statusMeta.Icon;

  const appeal = buildAppealEmail(validation.e164, appealType);
  const mailtoUrl = `mailto:support@support.whatsapp.com?subject=${encodeURIComponent(
    appeal.subject
  )}&body=${encodeURIComponent(appeal.body)}`;

  const handleSelectStatus = (next: CheckStatus) => {
    onStatusChange(next);
    if (next === 'banned') {
      setShowAppealBox(true);
    }
  };

  return (
    <div className="animate-panel-in space-y-5">
      {/* Top step bar inside panel */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl px-2.5 text-sm font-medium text-zinc-300 transition-colors hover:bg-[#1B2029] hover:text-white whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>পিছনে</span>
        </button>

        <span className="text-xs font-medium text-zinc-400">
          ধাপ ২ · যাচাই ও ফলাফল
        </span>
      </div>

      {/* Primary number card */}
      <section className="rounded-2xl border border-[#242933] bg-[#13161B] p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="text-xs text-zinc-400">
              {country.nameBn} · +{country.code} · {validation.digitCount} সংখ্যা
            </div>
            <div className="mt-1.5 break-all font-mono text-2xl font-semibold tracking-tight tabular-nums text-white sm:text-3xl">
              {validation.formatted}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onCopy(validation.e164, 'ফোন নম্বর কপি হয়েছে')}
            aria-label="ফোন নম্বর কপি করুন"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#2A303C] bg-[#1A1F28] text-zinc-200 transition-colors hover:border-zinc-500 hover:text-white"
          >
            <Copy className="h-4 w-4" />
          </button>
        </div>

        <div
          className={`mt-4 flex items-start gap-3 rounded-xl border px-3.5 py-3 ${statusMeta.borderClass} ${statusMeta.bgClass}`}
        >
          <StatusIcon className={`mt-0.5 h-5 w-5 shrink-0 ${statusMeta.textClass}`} />
          <div className="min-w-0">
            <div className={`text-sm font-semibold ${statusMeta.textClass}`}>
              {statusMeta.labelBn}
            </div>
            <p className="mt-0.5 text-xs leading-relaxed text-zinc-300">
              {statusMeta.descriptionBn}
            </p>
          </div>
        </div>

        {/* Real WhatsApp Direct Check */}
        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <a
            href={validation.waLink}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-rose-500 active:scale-[0.99] whitespace-nowrap"
          >
            <ExternalLink className="h-4 w-4 shrink-0" />
            <span>WhatsApp-এ যাচাই করুন</span>
          </a>

          <button
            type="button"
            onClick={() => onCopy(validation.waLink, 'wa.me লিংক কপি হয়েছে')}
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#2B3240] bg-[#181C23] px-4 text-sm font-medium text-zinc-100 transition-colors hover:border-zinc-500 hover:bg-[#1E232C] whitespace-nowrap"
          >
            <Copy className="h-4 w-4 shrink-0" />
            <span>চেক লিংক কপি করুন</span>
          </button>
        </div>

        <p className="mt-3 text-xs leading-relaxed text-zinc-400">
          গোপনীয়তা ও নিরাপত্তার কারণে ব্রাউজার সরাসরি মেটার সার্ভার থেকে ব্যান তথ্য পড়তে পারে না।
          উপরের বোতামে চাপ দিয়ে অফিসিয়াল WhatsApp-এ নম্বরটি খুলে নিশ্চিত হন।
        </p>
      </section>

      {/* Manual observed status selector */}
      <section className="rounded-2xl border border-[#242933] bg-[#13161B] p-5">
        <h3 className="text-sm font-semibold text-zinc-100">
          পর্যবেক্ষিত স্ট্যাটাস সংরক্ষণ করুন
        </h3>
        <p className="mt-0.5 text-xs text-zinc-400">
          WhatsApp-এ দেখার পর নিচ থেকে সঠিক অবস্থাটি নির্বাচন করলে হিস্ট্রিতে সেভ থাকবে।
        </p>

        <div className="mt-3.5 grid grid-cols-2 gap-2">
          {STATUS_OPTIONS.map((status) => {
            const meta = STATUS_CONFIG[status];
            const Icon = meta.Icon;
            const active = currentStatus === status;
            return (
              <button
                key={status}
                type="button"
                onClick={() => handleSelectStatus(status)}
                className={`flex min-h-[46px] items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-sm font-medium transition-colors ${
                  active
                    ? `${meta.borderClass} ${meta.bgClass} ${meta.textClass}`
                    : 'border-[#242933] bg-[#0B0D10] text-zinc-300 hover:border-[#343C4B] hover:text-white'
                }`}
              >
                <span className="flex min-w-0 items-center gap-2">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{meta.shortBn}</span>
                </span>
                {active && <Check className="h-4 w-4 shrink-0" />}
              </button>
            );
          })}
        </div>

        <div className="mt-4">
          <label htmlFor="status-note" className="block text-xs font-medium text-zinc-400">
            সংক্ষিপ্ত নোট (ঐচ্ছিক)
          </label>
          <input
            id="status-note"
            type="text"
            value={note}
            onChange={(e) => onNoteChange(e.target.value)}
            maxLength={120}
            placeholder="যেমন: আজ আপিল পাঠানো হয়েছে / রিভিউ চলছে"
            className="mt-1.5 h-11 w-full rounded-xl border border-[#242933] bg-[#0B0D10] px-3.5 text-sm text-zinc-100 placeholder:text-zinc-500 transition-colors focus:border-rose-500 focus:outline-none"
          />
        </div>
      </section>

      {/* Unban Appeal Generator */}
      <section className="rounded-2xl border border-[#242933] bg-[#13161B] p-5">
        <button
          type="button"
          onClick={() => setShowAppealBox((prev) => !prev)}
          className="flex min-h-[44px] w-full items-center justify-between gap-3 text-left"
        >
          <div className="flex items-center gap-2.5">
            <ShieldAlert className="h-5 w-5 shrink-0 text-rose-400" />
            <div>
              <div className="text-sm font-semibold text-zinc-100">
                আনব্যান আপিল টেমপ্লেট
              </div>
              <div className="text-xs text-zinc-400">
                নম্বর ব্যানড হলে অফিসিয়াল সাপোর্টে ইমেইল পাঠানোর ইংরেজি বার্তা
              </div>
            </div>
          </div>
          <span className="shrink-0 text-xs font-medium text-rose-400">
            {showAppealBox ? 'লুকান' : 'দেখুন'}
          </span>
        </button>

        {showAppealBox && (
          <div className="mt-4 border-t border-[#242933] pt-4">
            <div className="flex items-center gap-1 rounded-xl bg-[#0B0D10] p-1">
              {APPEAL_TABS.map((tab) => {
                const isActive = appealType === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setAppealType(tab.id)}
                    className={`min-h-[40px] flex-1 rounded-lg px-2 text-xs font-medium transition-colors whitespace-nowrap ${
                      isActive
                        ? 'bg-[#202631] text-white'
                        : 'text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    {tab.labelBn}
                  </button>
                );
              })}
            </div>

            <div className="mt-3 rounded-xl border border-[#242933] bg-[#0B0D10] p-3.5">
              <div className="text-xs font-medium text-zinc-400">
                Subject: <span className="text-zinc-200">{appeal.subject}</span>
              </div>
              <pre className="mt-2.5 whitespace-pre-wrap break-words font-mono text-xs leading-relaxed text-zinc-300">
                {appeal.body}
              </pre>
            </div>

            <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                onClick={() =>
                  onCopy(
                    `Subject: ${appeal.subject}\n\n${appeal.body}`,
                    'আপিল বার্তা কপি হয়েছে'
                  )
                }
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-[#2B3240] bg-[#181C23] px-4 text-sm font-medium text-zinc-100 transition-colors hover:border-zinc-500 whitespace-nowrap"
              >
                <Copy className="h-4 w-4 shrink-0" />
                <span>বার্তা কপি করুন</span>
              </button>

              <a
                href={mailtoUrl}
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#1F242D] px-4 text-sm font-semibold text-white ring-1 ring-inset ring-white/10 transition-colors hover:bg-[#272E3A] whitespace-nowrap"
              >
                <Mail className="h-4 w-4 shrink-0 text-rose-400" />
                <span>ইমেইল অ্যাপে খুলুন</span>
              </a>
            </div>
          </div>
        )}
      </section>

      {/* Secondary reset action */}
      <div className="flex justify-center pt-1">
        <button
          type="button"
          onClick={onReset}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 text-sm font-medium text-zinc-300 transition-colors hover:bg-[#161A22] hover:text-white whitespace-nowrap"
        >
          <RotateCcw className="h-4 w-4" />
          <span>নতুন নম্বর চেক করুন</span>
        </button>
      </div>
    </div>
  );
}
