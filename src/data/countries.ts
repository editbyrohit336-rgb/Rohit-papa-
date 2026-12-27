import type { Country, ValidationResult } from '../types';

export const COUNTRIES: Country[] = [
  {
    code: '880',
    iso: 'BD',
    nameBn: 'বাংলাদেশ',
    nameEn: 'Bangladesh',
    minDigits: 10,
    maxDigits: 10,
    example: '1712 345678',
    flag: '🇧🇩',
  },
  {
    code: '91',
    iso: 'IN',
    nameBn: 'ভারত',
    nameEn: 'India',
    minDigits: 10,
    maxDigits: 10,
    example: '98765 43210',
    flag: '🇮🇳',
  },
  {
    code: '92',
    iso: 'PK',
    nameBn: 'পাকিস্তান',
    nameEn: 'Pakistan',
    minDigits: 10,
    maxDigits: 10,
    example: '300 1234567',
    flag: '🇵🇰',
  },
  {
    code: '966',
    iso: 'SA',
    nameBn: 'সৌদি আরব',
    nameEn: 'Saudi Arabia',
    minDigits: 9,
    maxDigits: 9,
    example: '50 123 4567',
    flag: '🇸🇦',
  },
  {
    code: '971',
    iso: 'AE',
    nameBn: 'সংযুক্ত আরব আমিরাত',
    nameEn: 'UAE',
    minDigits: 9,
    maxDigits: 9,
    example: '50 123 4567',
    flag: '🇦🇪',
  },
  {
    code: '60',
    iso: 'MY',
    nameBn: 'মালয়েশিয়া',
    nameEn: 'Malaysia',
    minDigits: 9,
    maxDigits: 10,
    example: '12 345 6789',
    flag: '🇲🇾',
  },
  {
    code: '65',
    iso: 'SG',
    nameBn: 'সিঙ্গাপুর',
    nameEn: 'Singapore',
    minDigits: 8,
    maxDigits: 8,
    example: '8123 4567',
    flag: '🇸🇬',
  },
  {
    code: '974',
    iso: 'QA',
    nameBn: 'কাতার',
    nameEn: 'Qatar',
    minDigits: 8,
    maxDigits: 8,
    example: '5512 3456',
    flag: '🇶🇦',
  },
  {
    code: '968',
    iso: 'OM',
    nameBn: 'ওমান',
    nameEn: 'Oman',
    minDigits: 8,
    maxDigits: 8,
    example: '9123 4567',
    flag: '🇴🇲',
  },
  {
    code: '965',
    iso: 'KW',
    nameBn: 'কুয়েত',
    nameEn: 'Kuwait',
    minDigits: 8,
    maxDigits: 8,
    example: '5001 2345',
    flag: '🇰🇼',
  },
  {
    code: '973',
    iso: 'BH',
    nameBn: 'বাহরাইন',
    nameEn: 'Bahrain',
    minDigits: 8,
    maxDigits: 8,
    example: '3600 1234',
    flag: '🇧🇭',
  },
  {
    code: '44',
    iso: 'GB',
    nameBn: 'যুক্তরাজ্য',
    nameEn: 'United Kingdom',
    minDigits: 10,
    maxDigits: 10,
    example: '7700 900123',
    flag: '🇬🇧',
  },
  {
    code: '1',
    iso: 'US',
    nameBn: 'যুক্তরাষ্ট্র',
    nameEn: 'United States',
    minDigits: 10,
    maxDigits: 10,
    example: '415 555 0198',
    flag: '🇺🇸',
  },
  {
    code: '39',
    iso: 'IT',
    nameBn: 'ইতালি',
    nameEn: 'Italy',
    minDigits: 9,
    maxDigits: 10,
    example: '312 345 6789',
    flag: '🇮🇹',
  },
];

/**
 * Strips leading zeros or matching country code when users paste a full international number.
 */
export function parsePastedNumber(raw: string, currentCountry: Country): { country: Country; digits: string } {
  const cleaned = raw.trim();
  const digitsOnly = cleaned.replace(/\D/g, '');

  if (cleaned.startsWith('+') || cleaned.startsWith('00')) {
    const intl = cleaned.startsWith('00') ? digitsOnly.slice(2) : digitsOnly;
    // Match longest country code first
    const sorted = [...COUNTRIES].sort((a, b) => b.code.length - a.code.length);
    for (const c of sorted) {
      if (intl.startsWith(c.code)) {
        const rest = intl.slice(c.code.length).replace(/^0+/, '');
        return { country: c, digits: rest.slice(0, 15) };
      }
    }
  }

  let national = digitsOnly;
  if (national.startsWith(currentCountry.code) && national.length > currentCountry.maxDigits) {
    national = national.slice(currentCountry.code.length);
  }
  national = national.replace(/^0+/, '');

  return { country: currentCountry, digits: national.slice(0, 15) };
}

export function formatNationalDigits(digits: string, iso: string): string {
  if (!digits) return '';
  if (iso === 'BD' && digits.length >= 4) {
    return `${digits.slice(0, 4)} ${digits.slice(4, 10)}`.trim();
  }
  if ((iso === 'IN' || iso === 'GB') && digits.length >= 5) {
    return `${digits.slice(0, 5)} ${digits.slice(5, 10)}`.trim();
  }
  if (iso === 'US' && digits.length >= 6) {
    return `${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6, 10)}`.trim();
  }
  if (digits.length > 6) {
    return `${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6)}`.trim();
  }
  if (digits.length > 3) {
    return `${digits.slice(0, 3)} ${digits.slice(3)}`.trim();
  }
  return digits;
}

export function validatePhoneNumber(rawDigits: string, country: Country): ValidationResult {
  const nationalDigits = rawDigits.replace(/\D/g, '').replace(/^0+/, '');
  const e164Digits = `${country.code}${nationalDigits}`;
  const e164 = `+${e164Digits}`;
  const formattedNational = formatNationalDigits(nationalDigits, country.iso);
  const formatted = nationalDigits ? `+${country.code} ${formattedNational}` : `+${country.code}`;
  const digitCount = nationalDigits.length;

  const waLink = `https://wa.me/${e164Digits}`;
  const waApiLink = `https://api.whatsapp.com/send?phone=${e164Digits}`;

  if (digitCount === 0) {
    return {
      isEmpty: true,
      isValid: false,
      nationalDigits,
      e164Digits,
      e164,
      formatted,
      digitCount,
      messageBn: 'যাচাই করতে ফোন নম্বর লিখুন',
      detailBn: `${country.nameBn} (+${country.code}) এর জন্য ${country.minDigits === country.maxDigits ? `${country.minDigits}` : `${country.minDigits}-${country.maxDigits}`} সংখ্যার নম্বর দিন।`,
      waLink,
      waApiLink,
    };
  }

  if (digitCount < country.minDigits) {
    const remaining = country.minDigits - digitCount;
    return {
      isEmpty: false,
      isValid: false,
      nationalDigits,
      e164Digits,
      e164,
      formatted,
      digitCount,
      messageBn: 'নম্বরটি এখনো অসম্পূর্ণ',
      detailBn: `আরও ${remaining}টি সংখ্যা লিখুন (${digitCount}/${country.minDigits})।`,
      waLink,
      waApiLink,
    };
  }

  if (digitCount > country.maxDigits) {
    return {
      isEmpty: false,
      isValid: false,
      nationalDigits,
      e164Digits,
      e164,
      formatted,
      digitCount,
      messageBn: 'নম্বরে অতিরিক্ত সংখ্যা রয়েছে',
      detailBn: `${country.nameBn} (+${country.code}) নম্বরে সর্বোচ্চ ${country.maxDigits}টি সংখ্যা থাকে।`,
      waLink,
      waApiLink,
    };
  }

  // Country-specific sanity check for Bangladesh & India mobile prefixes
  if (country.iso === 'BD' && !nationalDigits.startsWith('1')) {
    return {
      isEmpty: false,
      isValid: false,
      nationalDigits,
      e164Digits,
      e164,
      formatted,
      digitCount,
      messageBn: 'বাংলাদেশের মোবাইল প্রিফিক্স সঠিক নয়',
      detailBn: 'বাংলাদেশের মোবাইল নম্বর সাধারণত 13–19 দিয়ে শুরু হয় (যেমন: 017..., 018..., 019...)।',
      waLink,
      waApiLink,
    };
  }

  if (country.iso === 'IN' && !/^[6-9]/.test(nationalDigits)) {
    return {
      isEmpty: false,
      isValid: false,
      nationalDigits,
      e164Digits,
      e164,
      formatted,
      digitCount,
      messageBn: 'ভারতের মোবাইল প্রিফিক্স সঠিক নয়',
      detailBn: 'ভারতের মোবাইল নম্বর সাধারণত 6, 7, 8 বা 9 দিয়ে শুরু হয়।',
      waLink,
      waApiLink,
    };
  }

  return {
    isEmpty: false,
    isValid: true,
    nationalDigits,
    e164Digits,
    e164,
    formatted,
    digitCount,
    messageBn: 'নম্বরের ফরম্যাট সঠিক ও প্রস্তুত',
    detailBn: 'হোয়াটসঅ্যাপে সরাসরি খুলে স্ট্যাটাস যাচাই করতে নিচের "নেক্সট" বোতামে চাপ দিন।',
    waLink,
    waApiLink,
  };
}

export function buildAppealEmail(e164: string, type: 'mistaken' | 'temporary' | 'permanent'): {
  subject: string;
  body: string;
} {
  if (type === 'temporary') {
    return {
      subject: `Request to review temporary ban for ${e164}`,
      body: `Hello WhatsApp Support Team,\n\nMy WhatsApp account (${e164}) has been temporarily banned. I always try to follow WhatsApp's Terms of Service and I am now using only the official WhatsApp application.\n\nCould you please review my account status and restore access as soon as possible?\n\nPhone Number: ${e164}\n\nThank you for your help.`,
    };
  }

  if (type === 'permanent') {
    return {
      subject: `Appeal for banned WhatsApp account ${e164}`,
      body: `Dear WhatsApp Support Team,\n\nMy phone number ${e164} is currently showing as banned from using WhatsApp. I rely on this number for important daily personal and work communication.\n\nIf any activity violated your Terms of Service unintentionally, I sincerely apologize and assure you that I will strictly follow all guidelines going forward. Please review my number and consider lifting the ban.\n\nPhone Number: ${e164}\n\nBest regards.`,
    };
  }

  return {
    subject: `My WhatsApp number ${e164} was banned by mistake`,
    body: `Hello WhatsApp Support Team,\n\nMy WhatsApp account with the number ${e164} appears to have been banned by mistake. I have not sent spam or violated your Terms of Service, and I use the official WhatsApp app.\n\nPlease review my account and unban my number so I can continue reaching my contacts.\n\nPhone Number: ${e164}\n\nThank you.`,
  };
}

export function getRelativeTimeBn(timestamp: number): string {
  const diffSec = Math.floor((Date.now() - timestamp) / 1000);
  if (diffSec < 60) return 'এইমাত্র';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} মিনিট আগে`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour} ঘণ্টা আগে`;
  const diffDay = Math.floor(diffHour / 24);
  if (diffDay < 30) return `${diffDay} দিন আগে`;
  return new Date(timestamp).toLocaleDateString('bn-BD');
}
