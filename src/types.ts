export type CheckStatus = 'unverified' | 'active' | 'banned' | 'unregistered';

export type ActiveSheet = 'none' | 'contact' | 'support' | 'country' | 'history';

export type AppealType = 'mistaken' | 'temporary' | 'permanent';

export interface Country {
  code: string;
  iso: string;
  nameBn: string;
  nameEn: string;
  minDigits: number;
  maxDigits: number;
  example: string;
  flag: string;
}

export interface HistoryItem {
  id: string;
  e164: string;
  formatted: string;
  countryIso: string;
  countryCode: string;
  countryNameBn: string;
  nationalDigits: string;
  status: CheckStatus;
  note: string;
  checkedAt: number;
}

export interface ValidationResult {
  isEmpty: boolean;
  isValid: boolean;
  nationalDigits: string;
  e164Digits: string;
  e164: string;
  formatted: string;
  digitCount: number;
  messageBn: string;
  detailBn: string;
  waLink: string;
  waApiLink: string;
}
