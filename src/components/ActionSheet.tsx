import { useState } from 'react';
import {
  ChevronDown,
  Copy,
  ExternalLink,
  LifeBuoy,
  Mail,
  MessageSquare,
  Share2,
  X,
} from 'lucide-react';
import { AvatarDP } from './AvatarDP';
import { buildAppealEmail } from '../data/countries';

interface ActionSheetProps {
  mode: 'contact' | 'support' | null;
  currentPhoneE164: string;
  onClose: () => void;
  onCopy: (text: string, label: string) => void;
}

const FAQS = [
  {
    q: 'হোয়াটসঅ্যাপ নম্বর কেন ব্যান হয়?',
    a: 'অফিসিয়াল নয় এমন মড অ্যাপ ব্যবহার, অপরিচিত অনেক নম্বরে স্প্যাম মেসেজ পাঠানো, অতিরিক্ত গ্রুপে যুক্ত করা বা একাধিক রিপোর্টের কারণে নম্বর ব্যান হতে পারে।',
  },
  {
    q: 'সাময়িক আর স্থায়ী ব্যানের পার্থক্য কী?',
    a: 'সাময়িক ব্যানে অ্যাপে একটি কাউন্টডাউন টাইমার দেখায় এবং সময় শেষে চালু হয়। স্থায়ী ব্যানে "This account can no longer use WhatsApp" লেখা থাকে ও রিভিউ আপিল করতে হয়।',
  },
  {
    q: 'সঠিক নম্বর কি এখান থেকে সরাসরি চেক করা যায়?',
    a: 'হ্যাঁ। "WhatsApp-এ যাচাই করুন" বোতামে চাপলে অফিসিয়াল wa.me লিংকের মাধ্যমে নম্বরটি হোয়াটসঅ্যাপে খুলে যাবে।',
  },
  {
    q: 'আনব্যান হতে কত সময় লাগে?',
    a: 'অফিসিয়াল অ্যাপ থেকে রিভিউ রিকোয়েস্ট বা ইমেইল পাঠানোর পর সাধারণত ২৪ থেকে ৭২ ঘণ্টার মধ্যে হোয়াটসঅ্যাপ টিম উত্তর দেয়।',
  },
];

export function ActionSheet({
  mode,
  currentPhoneE164,
  onClose,
  onCopy,
}: ActionSheetProps) {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  if (!mode) return null;

  const isContact = mode === 'contact';
  const targetNumber = currentPhoneE164 || '+880XXXXXXXXXX';
  const sampleAppeal = buildAppealEmail(targetNumber, 'mistaken');
  const mailtoSupport = `mailto:support@support.whatsapp.com?subject=${encodeURIComponent(
    sampleAppeal.subject
  )}&body=${encodeURIComponent(sampleAppeal.body)}`;

  const handleShare = async () => {
    const shareUrl = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: '—͟͞͞𝐑 ᴏ ʜ - ا ᴛ »- 𝐏ᴀᴘᴀ',
          text: 'হোয়াটসঅ্যাপ নম্বর যাচাই ও ব্যান সাপোর্ট অ্যাপ',
          url: shareUrl,
        });
        return;
      } catch {
        // Fallback to copy if user cancelled or unsupported in iframe
      }
    }
    onCopy(shareUrl, 'অ্যাপ লিংক কপি হয়েছে');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={isContact ? 'কন্টাক্ট তথ্য' : 'সাপোর্ট ও সহায়িকা'}
    >
      <div
        className="animate-sheet-up flex max-h-[86vh] w-full flex-col overflow-hidden rounded-t-3xl border border-[#242933] bg-[#13161B] shadow-2xl sm:max-w-lg sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-center pt-3 sm:hidden" aria-hidden="true">
          <div className="h-1 w-10 rounded-full bg-zinc-700" />
        </div>

        <div className="flex items-center justify-between border-b border-[#242933] px-5 py-4">
          <div className="flex items-center gap-2.5">
            {isContact ? (
              <MessageSquare className="h-5 w-5 text-rose-400" />
            ) : (
              <LifeBuoy className="h-5 w-5 text-rose-400" />
            )}
            <h2 className="text-base font-semibold text-zinc-100">
              {isContact ? 'কন্টাক্ট' : 'সাপোর্ট ও সহায়িকা'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="বন্ধ করুন"
            className="flex h-11 w-11 items-center justify-center rounded-xl text-zinc-400 transition-colors hover:bg-[#1C212A] hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5 pb-safe">
          {isContact ? (
            <div className="space-y-4">
              <div className="flex items-center gap-3.5 rounded-2xl border border-[#242933] bg-[#0B0D10] p-4">
                <AvatarDP size="sm" />
                <div className="min-w-0">
                  <div className="truncate text-base font-semibold text-white">
                    —͟͞͞𝐑 ᴏ ʜ - ا ᴛ »- 𝐏ᴀᴘᴀ
                  </div>
                  <div className="mt-0.5 text-xs text-zinc-400">
                    হোয়াটসঅ্যাপ নম্বর যাচাই ও ব্যান সাপোর্ট টুল
                  </div>
                </div>
              </div>

              <div className="divide-y divide-[#242933] rounded-2xl border border-[#242933] bg-[#0B0D10]">
                <div className="flex items-center justify-between gap-3 p-4">
                  <div className="min-w-0">
                    <div className="text-xs text-zinc-400">অফিসিয়াল WhatsApp সাপোর্ট ইমেইল</div>
                    <div className="mt-0.5 truncate font-mono text-sm text-zinc-100">
                      support@support.whatsapp.com
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        onCopy('support@support.whatsapp.com', 'সাপোর্ট ইমেইল কপি হয়েছে')
                      }
                      aria-label="ইমেইল কপি করুন"
                      className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#242933] bg-[#161A22] text-zinc-200 transition-colors hover:text-white"
                    >
                      <Copy className="h-4 w-4" />
                    </button>
                    <a
                      href={mailtoSupport}
                      aria-label="ইমেইল পাঠান"
                      className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-600 text-white transition-colors hover:bg-rose-500"
                    >
                      <Mail className="h-4 w-4" />
                    </a>
                  </div>
                </div>

                <a
                  href="https://www.whatsapp.com/contact"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-[58px] items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-[#141820]"
                >
                  <div>
                    <div className="text-sm font-medium text-zinc-100">
                      WhatsApp ওয়েব কন্টাক্ট পেজ
                    </div>
                    <div className="text-xs text-zinc-400">
                      ব্রাউজার থেকে সরাসরি অফিসিয়াল ফর্ম পূরণ করুন
                    </div>
                  </div>
                  <ExternalLink className="h-4 w-4 shrink-0 text-zinc-400" />
                </a>

                <button
                  type="button"
                  onClick={handleShare}
                  className="flex min-h-[58px] w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-[#141820]"
                >
                  <div>
                    <div className="text-sm font-medium text-zinc-100">
                      অ্যাপটি শেয়ার করুন
                    </div>
                    <div className="text-xs text-zinc-400">
                      বন্ধুদের সাথে এই চেকার লিংক শেয়ার বা কপি করুন
                    </div>
                  </div>
                  <Share2 className="h-4 w-4 shrink-0 text-zinc-400" />
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="rounded-2xl border border-[#242933] bg-[#0B0D10] p-4">
                <div className="text-sm font-semibold text-zinc-100">
                  দ্রুত আনব্যান সহায়তা
                </div>
                <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                  {currentPhoneE164
                    ? `${currentPhoneE164} নম্বরের জন্য প্রস্তুতকৃত আপিল ইমেইল সরাসরি ওপেন করুন অথবা কপি করুন।`
                    : 'মূল স্ক্রিনে ফোন নম্বর লিখে এই বাটনে চাপলে স্বয়ংক্রিয়ভাবে নম্বরের জন্য আপিল বার্তা তৈরি হবে।'}
                </p>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      onCopy(
                        `Subject: ${sampleAppeal.subject}\n\n${sampleAppeal.body}`,
                        'আপিল টেমপ্লেট কপি হয়েছে'
                      )
                    }
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#2B3240] bg-[#161A22] px-3 text-xs font-medium text-zinc-100 transition-colors hover:border-zinc-500 whitespace-nowrap"
                  >
                    <Copy className="h-3.5 w-3.5 shrink-0" />
                    <span>আপিল কপি</span>
                  </button>
                  <a
                    href={mailtoSupport}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-rose-600 px-3 text-xs font-semibold text-white transition-colors hover:bg-rose-500 whitespace-nowrap"
                  >
                    <Mail className="h-3.5 w-3.5 shrink-0" />
                    <span>ইমেইল পাঠান</span>
                  </a>
                </div>
              </div>

              <div>
                <h3 className="mb-2 text-xs font-medium text-zinc-400">
                  সাধারণ প্রশ্নোত্তর
                </h3>
                <div className="divide-y divide-[#242933] overflow-hidden rounded-2xl border border-[#242933] bg-[#0B0D10]">
                  {FAQS.map((item, idx) => {
                    const isOpen = openFaq === idx;
                    return (
                      <div key={item.q}>
                        <button
                          type="button"
                          onClick={() => setOpenFaq(isOpen ? null : idx)}
                          className="flex min-h-[52px] w-full items-center justify-between gap-3 px-4 py-3 text-left text-sm font-medium text-zinc-100 transition-colors hover:bg-[#141820]"
                        >
                          <span>{item.q}</span>
                          <ChevronDown
                            className={`h-4 w-4 shrink-0 text-zinc-400 transition-transform ${
                              isOpen ? 'rotate-180 text-rose-400' : ''
                            }`}
                          />
                        </button>
                        {isOpen && (
                          <div className="px-4 pb-4 text-xs leading-relaxed text-zinc-400">
                            {item.a}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
