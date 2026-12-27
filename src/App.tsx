import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ClipboardPaste,
  LifeBuoy,
  MessageSquare,
  Phone,
  X,
} from 'lucide-react';
import { ActionSheet } from './components/ActionSheet';
import { AvatarDP } from './components/AvatarDP';
import { CountryPickerModal } from './components/CountryPickerModal';
import { HistoryList } from './components/HistoryList';
import { StepResultView } from './components/StepResultView';
import { STATUS_CONFIG } from './components/statusMeta';
import {
  COUNTRIES,
  parsePastedNumber,
  validatePhoneNumber,
} from './data/countries';
import type { CheckStatus, Country, HistoryItem } from './types';

const STORAGE_KEY = 'rohit_papa_wa_history_v1';
const APP_TITLE = '—͟͞͞𝐑 ᴏ ʜ - ا ᴛ »- 𝐏ᴀᴘᴀ';

function loadHistory(): HistoryItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [country, setCountry] = useState<Country>(COUNTRIES[0]);
  const [phoneInput, setPhoneInput] = useState('');
  const [step, setStep] = useState<1 | 2>(1);
  const [history, setHistory] = useState<HistoryItem[]>(() => loadHistory());
  const [activeNote, setActiveNote] = useState('');
  const [activeStatus, setActiveStatus] = useState<CheckStatus>('unverified');
  const [showCountryPicker, setShowCountryPicker] = useState(false);
  const [sheetMode, setSheetMode] = useState<'contact' | 'support' | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [inputShake, setInputShake] = useState(false);
  const toastTimerRef = useRef<number | null>(null);
  const phoneInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
    } catch {
      // Ignore storage quota errors
    }
  }, [history]);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 2400);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const validation = useMemo(
    () => validatePhoneNumber(phoneInput, country),
    [phoneInput, country]
  );

  // Check if this exact number already exists in saved history
  const matchedHistory = useMemo(() => {
    if (!validation.isValid) return null;
    return history.find((item) => item.e164 === validation.e164) ?? null;
  }, [history, validation.isValid, validation.e164]);

  const handlePhoneChange = (value: string) => {
    if (value.startsWith('+') || value.startsWith('00')) {
      const parsed = parsePastedNumber(value, country);
      setCountry(parsed.country);
      setPhoneInput(parsed.digits);
      return;
    }
    const digitsOnly = value.replace(/\D/g, '').slice(0, 15);
    setPhoneInput(digitsOnly);
  };

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (!text.trim()) {
        showToast('ক্লিপবোর্ড খালি রয়েছে');
        return;
      }
      const parsed = parsePastedNumber(text, country);
      setCountry(parsed.country);
      setPhoneInput(parsed.digits);
      showToast('নম্বর পেস্ট হয়েছে');
    } catch {
      phoneInputRef.current?.focus();
      showToast('ইনপুট বক্সে সরাসরি পেস্ট করুন');
    }
  };

  const handleCopy = useCallback(
    async (text: string, label: string) => {
      try {
        await navigator.clipboard.writeText(text);
        showToast(label);
      } catch {
        // Legacy fallback inside sandboxed iframes
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
        showToast(label);
      }
    },
    [showToast]
  );

  const upsertHistory = useCallback(
    (status: CheckStatus, noteText: string) => {
      if (!validation.isValid) return;
      const newEntry: HistoryItem = {
        id: validation.e164,
        e164: validation.e164,
        formatted: validation.formatted,
        countryIso: country.iso,
        countryCode: country.code,
        countryNameBn: country.nameBn,
        nationalDigits: validation.nationalDigits,
        status,
        note: noteText.trim(),
        checkedAt: Date.now(),
      };
      setHistory((prev) => [newEntry, ...prev.filter((i) => i.e164 !== newEntry.e164)].slice(0, 30));
    },
    [validation, country]
  );

  const handleNext = () => {
    if (!validation.isValid) {
      setInputShake(true);
      phoneInputRef.current?.focus();
      showToast(validation.messageBn);
      window.setTimeout(() => setInputShake(false), 320);
      return;
    }

    const existing = history.find((item) => item.e164 === validation.e164);
    const initialStatus: CheckStatus = existing?.status ?? 'unverified';
    const initialNote = existing?.note ?? '';
    setActiveStatus(initialStatus);
    setActiveNote(initialNote);
    upsertHistory(initialStatus, initialNote);
    setStep(2);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStatusChange = (nextStatus: CheckStatus) => {
    setActiveStatus(nextStatus);
    upsertHistory(nextStatus, activeNote);
    showToast(`স্ট্যাটাস সেভ হয়েছে: ${STATUS_CONFIG[nextStatus].shortBn}`);
  };

  const handleNoteChange = (nextNote: string) => {
    setActiveNote(nextNote);
    if (validation.isValid) {
      upsertHistory(activeStatus, nextNote);
    }
  };

  const handleSelectHistory = (item: HistoryItem) => {
    const foundCountry =
      COUNTRIES.find((c) => c.iso === item.countryIso) ??
      COUNTRIES.find((c) => c.code === item.countryCode) ??
      COUNTRIES[0];
    setCountry(foundCountry);
    setPhoneInput(item.nationalDigits);
    setActiveStatus(item.status);
    setActiveNote(item.note);
    setStep(2);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteHistory = (id: string) => {
    setHistory((prev) => prev.filter((item) => item.id !== id));
    showToast('নম্বরটি তালিকা থেকে মুছে ফেলা হয়েছে');
  };

  const handleClearAllHistory = () => {
    setHistory([]);
    showToast('সব হিস্ট্রি মুছে ফেলা হয়েছে');
  };

  const handleReset = () => {
    setPhoneInput('');
    setActiveNote('');
    setActiveStatus('unverified');
    setStep(1);
    window.setTimeout(() => phoneInputRef.current?.focus(), 60);
  };

  // Determine Step 1 live status visual block
  const stepOneStatus = useMemo(() => {
    if (validation.isEmpty) {
      return {
        label: 'অপেক্ষমান · নম্বর দিন',
        detail: validation.detailBn,
        textClass: 'text-zinc-300',
        borderClass: 'border-[#242933]',
        bgClass: 'bg-[#0F1217]',
        Icon: Phone,
      };
    }
    if (!validation.isValid) {
      return {
        label: validation.messageBn,
        detail: validation.detailBn,
        textClass: 'text-amber-400',
        borderClass: 'border-amber-500/35',
        bgClass: 'bg-amber-500/10',
        Icon: AlertCircle,
      };
    }
    if (matchedHistory && matchedHistory.status !== 'unverified') {
      const m = STATUS_CONFIG[matchedHistory.status];
      return {
        label: `পূর্বে সংরক্ষিত: ${m.labelBn}`,
        detail: matchedHistory.note
          ? `নোট: ${matchedHistory.note}`
          : 'পুনরায় যাচাই বা আপডেট করতে নিচের "নেক্সট" বোতামে চাপ দিন।',
        textClass: m.textClass,
        borderClass: m.borderClass,
        bgClass: m.bgClass,
        Icon: m.Icon,
      };
    }
    return {
      label: validation.messageBn,
      detail: validation.detailBn,
      textClass: 'text-emerald-400',
      borderClass: 'border-emerald-500/35',
      bgClass: 'bg-emerald-500/10',
      Icon: CheckCircle2,
    };
  }, [validation, matchedHistory]);

  const LiveStatusIcon = stepOneStatus.Icon;

  return (
    <div className="min-h-screen bg-[#0B0D10] text-[#F3F4F6]">
      {/* Subtle dark crimson atmospheric vignette behind upper canvas */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-[420px] bg-[radial-gradient(ellipse_65%_55%_at_50%_-10%,rgba(225,29,72,0.14),transparent_70%)]"
      />

      {/* Minimal Android-style top bar */}
      <header className="sticky top-0 z-30 border-b border-[#1E232C] bg-[#0B0D10]/90 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="truncate text-[15px] font-semibold tracking-wide text-white sm:text-base">
              {APP_TITLE}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setSheetMode('support')}
            className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl px-3 text-xs font-medium text-zinc-300 transition-colors hover:bg-[#171B22] hover:text-white whitespace-nowrap"
          >
            <LifeBuoy className="h-4 w-4 text-rose-400" />
            <span>সহায়তা</span>
          </button>
        </div>
      </header>

      {/* Main responsive workspace */}
      <main
        className={`relative z-10 mx-auto max-w-6xl px-4 pt-6 sm:px-6 lg:pt-10 ${
          step === 1 ? 'pb-28 lg:pb-12' : 'pb-12'
        }`}
      >
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start lg:gap-8">
          {/* Identity & Utility Column (Top hero on mobile, Sticky left column on desktop) */}
          <aside className="space-y-5 lg:sticky lg:top-24 lg:col-span-5">
            <section className="flex flex-col items-center rounded-3xl border border-[#242933] bg-[#13161B] px-5 py-6 text-center sm:px-6 lg:py-8">
              <AvatarDP size="lg" />

              <h1 className="mt-5 text-balance text-xl font-bold tracking-wide text-white sm:text-2xl">
                {APP_TITLE}
              </h1>
              <p className="mt-1.5 max-w-xs text-sm leading-relaxed text-zinc-400">
                হোয়াটসঅ্যাপ নম্বর যাচাই, ব্যান স্ট্যাটাস ট্র্যাকার ও দ্রুত আনব্যান সাপোর্ট অ্যাপ।
              </p>

              {/* Contact & Support Buttons (Explicitly requested on main screen) */}
              <div className="mt-5 grid w-full grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setSheetMode('contact')}
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-[#2B3240] bg-[#181C23] px-3 text-sm font-medium text-zinc-100 transition-colors hover:border-zinc-500 hover:bg-[#1F242E] active:scale-[0.98] whitespace-nowrap"
                >
                  <MessageSquare className="h-4 w-4 shrink-0 text-rose-400" />
                  <span>কন্টাক্ট</span>
                </button>

                <button
                  type="button"
                  onClick={() => setSheetMode('support')}
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-[#2B3240] bg-[#181C23] px-3 text-sm font-medium text-zinc-100 transition-colors hover:border-zinc-500 hover:bg-[#1F242E] active:scale-[0.98] whitespace-nowrap"
                >
                  <LifeBuoy className="h-4 w-4 shrink-0 text-rose-400" />
                  <span>সাপোর্ট</span>
                </button>
              </div>
            </section>

            {/* Desktop history list */}
            <div className="hidden lg:block">
              <HistoryList
                items={history}
                onSelect={handleSelectHistory}
                onDelete={handleDeleteHistory}
                onClearAll={handleClearAllHistory}
              />
            </div>
          </aside>

          {/* Main Interactive Checker Column */}
          <div className="lg:col-span-7">
            {step === 1 ? (
              <div className="animate-panel-in space-y-5">
                <section className="rounded-3xl border border-[#242933] bg-[#13161B] p-5 sm:p-6">
                  <div className="flex items-center justify-between gap-3">
                    <h2 className="text-lg font-semibold text-white">
                      নম্বর ব্যান চেক করুন
                    </h2>
                    <span className="text-xs font-medium text-zinc-400 whitespace-nowrap">
                      ধাপ ১ / ২
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-zinc-400">
                    দেশের কোডসহ মোবাইল নম্বর লিখুন অথবা ক্লিপবোর্ড থেকে পেস্ট করুন।
                  </p>

                  {/* Phone Number Input Group */}
                  <div className="mt-5">
                    <label
                      htmlFor="phone-input"
                      className="mb-2 block text-xs font-medium text-zinc-300"
                    >
                      ফোন নম্বর
                    </label>

                    <div
                      className={`flex items-center gap-2 transition-transform ${
                        inputShake ? 'translate-x-1' : 'translate-x-0'
                      }`}
                    >
                      {/* Country Code Selector */}
                      <button
                        type="button"
                        onClick={() => setShowCountryPicker(true)}
                        aria-label={`দেশ নির্বাচন করুন, বর্তমান ${country.nameBn} প্লাস ${country.code}`}
                        className="flex h-14 shrink-0 items-center gap-1.5 rounded-2xl border border-[#2A303C] bg-[#0B0D10] px-3 text-sm font-medium text-zinc-100 transition-colors hover:border-zinc-500 active:scale-[0.98]"
                      >
                        <span className="text-lg leading-none" aria-hidden="true">
                          {country.flag}
                        </span>
                        <span className="font-mono tabular-nums">+{country.code}</span>
                        <ChevronDown className="h-4 w-4 text-zinc-400" />
                      </button>

                      {/* Numeric Input */}
                      <div className="relative min-w-0 flex-1">
                        <input
                          ref={phoneInputRef}
                          id="phone-input"
                          type="tel"
                          inputMode="tel"
                          autoComplete="tel-national"
                          value={phoneInput}
                          onChange={(e) => handlePhoneChange(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleNext();
                          }}
                          placeholder={country.example}
                          className="h-14 w-full rounded-2xl border border-[#2A303C] bg-[#0B0D10] pl-4 pr-11 font-mono text-base font-medium tabular-nums text-white placeholder:text-zinc-600 transition-colors focus:border-rose-500 focus:outline-none sm:text-lg"
                        />
                        {phoneInput && (
                          <button
                            type="button"
                            onClick={() => {
                              setPhoneInput('');
                              phoneInputRef.current?.focus();
                            }}
                            aria-label="নম্বর মুছুন"
                            className="absolute right-1.5 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-xl text-zinc-400 transition-colors hover:bg-[#1A1F28] hover:text-white"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Quick utility row under input */}
                    <div className="mt-2.5 flex items-center justify-between gap-3">
                      <span className="text-xs text-zinc-400 tabular-nums">
                        {country.nameBn} · {validation.digitCount}/{country.maxDigits} সংখ্যা
                      </span>
                      <button
                        type="button"
                        onClick={handlePaste}
                        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-rose-400 transition-colors hover:bg-rose-500/10 whitespace-nowrap"
                      >
                        <ClipboardPaste className="h-3.5 w-3.5" />
                        <span>পেস্ট করুন</span>
                      </button>
                    </div>
                  </div>

                  {/* Status Display Panel (Explicitly requested on main screen) */}
                  <div className="mt-5">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-xs font-medium text-zinc-300">
                        স্ট্যাটাস
                      </span>
                      {!validation.isEmpty && (
                        <span className="font-mono text-xs tabular-nums text-zinc-400">
                          {validation.formatted}
                        </span>
                      )}
                    </div>

                    <div
                      role="status"
                      aria-live="polite"
                      className={`flex items-start gap-3 rounded-2xl border p-4 transition-colors ${stepOneStatus.borderClass} ${stepOneStatus.bgClass}`}
                    >
                      <LiveStatusIcon
                        className={`mt-0.5 h-5 w-5 shrink-0 ${stepOneStatus.textClass}`}
                      />
                      <div className="min-w-0">
                        <div className={`text-sm font-semibold ${stepOneStatus.textClass}`}>
                          {stepOneStatus.label}
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-zinc-300">
                          {stepOneStatus.detail}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Desktop inline primary "নেক্সট" button */}
                  <div className="mt-6 hidden lg:block">
                    <button
                      type="button"
                      onClick={handleNext}
                      className={`inline-flex h-13 w-full items-center justify-center gap-2 rounded-2xl px-6 text-base font-semibold transition-all active:scale-[0.99] ${
                        validation.isValid
                          ? 'bg-rose-600 text-white shadow-[0_8px_24px_-6px_rgba(225,29,72,0.5)] hover:bg-rose-500'
                          : 'bg-[#1F242E] text-zinc-300 hover:bg-[#272D39]'
                      }`}
                    >
                      <span>নেক্সট</span>
                      <ArrowRight className="h-5 w-5" />
                    </button>
                  </div>
                </section>

                {/* Mobile quick guide (concise, clean hairline rows) */}
                <section className="rounded-2xl border border-[#242933] bg-[#13161B] px-5 py-4">
                  <h3 className="text-sm font-semibold text-zinc-100">
                    কীভাবে যাচাই করবেন
                  </h3>
                  <ol className="mt-2.5 space-y-2 text-xs leading-relaxed text-zinc-400">
                    <li>১. দেশের কোড নির্বাচন করে সম্পূর্ণ ফোন নম্বর দিন।</li>
                    <li>২. নিচের "নেক্সট" বোতামে চাপ দিয়ে সরাসরি WhatsApp যাচাই লিংক খুলুন।</li>
                    <li>৩. নম্বর ব্যানড দেখালে একই পর্দা থেকে আনব্যান আপিল ইমেইল পাঠান।</li>
                  </ol>
                </section>

                {/* Mobile history list */}
                <div className="lg:hidden">
                  <HistoryList
                    items={history}
                    onSelect={handleSelectHistory}
                    onDelete={handleDeleteHistory}
                    onClearAll={handleClearAllHistory}
                  />
                </div>
              </div>
            ) : (
              <StepResultView
                validation={validation}
                country={country}
                currentStatus={activeStatus}
                note={activeNote}
                onStatusChange={handleStatusChange}
                onNoteChange={handleNoteChange}
                onBack={() => setStep(1)}
                onReset={handleReset}
                onCopy={handleCopy}
              />
            )}
          </div>
        </div>
      </main>

      {/* Mobile sticky thumb-zone bottom "নেক্সট" button (< 10% viewport height) */}
      {step === 1 && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[#1E232C] bg-[#0B0D10]/95 px-4 pt-3 pb-safe backdrop-blur-md lg:hidden">
          <button
            type="button"
            onClick={handleNext}
            className={`inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl px-6 text-base font-semibold transition-all active:scale-[0.98] ${
              validation.isValid
                ? 'bg-rose-600 text-white shadow-[0_8px_24px_-6px_rgba(225,29,72,0.5)]'
                : 'bg-[#1F242E] text-zinc-300'
            }`}
          >
            <span>নেক্সট</span>
            <ArrowRight className="h-5 w-5" />
          </button>
        </div>
      )}

      {/* Country Picker Modal / Bottom Sheet */}
      <CountryPickerModal
        isOpen={showCountryPicker}
        selected={country}
        onSelect={setCountry}
        onClose={() => setShowCountryPicker(false)}
      />

      {/* Contact / Support Bottom Sheet */}
      <ActionSheet
        mode={sheetMode}
        currentPhoneE164={validation.isValid ? validation.e164 : ''}
        onClose={() => setSheetMode(null)}
        onCopy={handleCopy}
      />

      {/* Transient Toast Banner */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed left-1/2 top-16 z-[60] -translate-x-1/2 rounded-xl border border-[#323947] bg-[#181C23] px-4 py-2.5 text-xs font-medium text-white shadow-xl"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
