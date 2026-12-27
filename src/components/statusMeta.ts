import { CheckCircle2, HelpCircle, ShieldAlert, UserX } from 'lucide-react';
import type { CheckStatus } from '../types';

export const STATUS_CONFIG: Record<
  CheckStatus,
  {
    labelBn: string;
    shortBn: string;
    descriptionBn: string;
    textClass: string;
    borderClass: string;
    bgClass: string;
    Icon: typeof CheckCircle2;
  }
> = {
  active: {
    labelBn: 'সক্রিয় (Active)',
    shortBn: 'সক্রিয়',
    descriptionBn: 'হোয়াটসঅ্যাপে নম্বরটি চালু রয়েছে ও ব্যানড নয়।',
    textClass: 'text-emerald-400',
    borderClass: 'border-emerald-500/40',
    bgClass: 'bg-emerald-500/10',
    Icon: CheckCircle2,
  },
  banned: {
    labelBn: 'ব্যানড (Banned)',
    shortBn: 'ব্যানড',
    descriptionBn: 'হোয়াটসঅ্যাপ ব্যবহার থেকে নম্বরটি সাময়িক বা স্থায়ীভাবে বন্ধ।',
    textClass: 'text-rose-400',
    borderClass: 'border-rose-500/45',
    bgClass: 'bg-rose-500/12',
    Icon: ShieldAlert,
  },
  unregistered: {
    labelBn: 'অনিবন্ধিত (Not on WhatsApp)',
    shortBn: 'অনিবন্ধিত',
    descriptionBn: 'এই নম্বরে কোনো হোয়াটসঅ্যাপ অ্যাকাউন্ট পাওয়া যায়নি।',
    textClass: 'text-amber-400',
    borderClass: 'border-amber-500/40',
    bgClass: 'bg-amber-500/10',
    Icon: UserX,
  },
  unverified: {
    labelBn: 'যাচাই বাকি (Unverified)',
    shortBn: 'যাচাই বাকি',
    descriptionBn: 'সরাসরি হোয়াটসঅ্যাপে খুলে দেখে নিচের স্ট্যাটাস নির্বাচন করুন।',
    textClass: 'text-zinc-300',
    borderClass: 'border-[#2B3240]',
    bgClass: 'bg-[#181C23]',
    Icon: HelpCircle,
  },
};

export const STATUS_OPTIONS: CheckStatus[] = ['active', 'banned', 'unregistered', 'unverified'];
