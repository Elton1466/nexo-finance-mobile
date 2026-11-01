export function formatCurrency(
  value: number,
  showSign = false,
  type?: 'expense' | 'income',
): string {
  const safeValue = Number.isFinite(value) ? Math.abs(value) : 0;
  const [intPart, decPart] = safeValue.toFixed(2).split('.');
  const formattedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const formatted = `R$ ${formattedInt},${decPart}`;
  if (showSign) {
    const resolvedType = type ?? (value < 0 ? 'expense' : 'income');
    return `${resolvedType === 'expense' ? '-' : '+'}${formatted}`;
  }
  return value < 0 && !type ? `-${formatted}` : formatted;
}

export function formatCurrencyInput(rawText: string): string {
  if (!rawText) return '';
  const digits = rawText.replace(/\D/g, '');
  if (!digits) return '';
  const [intPart, decPart] = (parseInt(digits, 10) / 100).toFixed(2).split('.');
  return `${intPart.replace(/\B(?=(\d{3})+(?!\d))/g, '.')},${decPart}`;
}

export function numberToCurrencyInput(value: number): string {
  if (!Number.isFinite(value)) return '0,00';
  const [intPart, decPart] = Math.abs(value).toFixed(2).split('.');
  return `${intPart.replace(/\B(?=(\d{3})+(?!\d))/g, '.')},${decPart}`;
}

export function parseCurrencyInput(maskedText: string | number): number {
  if (typeof maskedText === 'number') return Number.isFinite(maskedText) ? maskedText : 0;
  if (!maskedText || typeof maskedText !== 'string') return 0;
  const trimmed = maskedText.trim();
  if (!trimmed) return 0;
  if (/^\d+$/.test(trimmed)) {
    const val = parseFloat(trimmed);
    return Number.isFinite(val) ? val : 0;
  }
  const digits = trimmed.replace(/\D/g, '');
  return digits ? parseInt(digits, 10) / 100 : 0;
}

export function amountToCentsDigits(amount: number): string {
  return Number.isFinite(amount) && amount > 0 ? String(Math.round(amount * 100)) : '';
}

export const formatCentsInput = formatCurrencyInput;
export const parseCentsDigits = parseCurrencyInput;

export const MONTH_NAMES_PT_BR = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
] as const;

export const WEEK_DAYS_SHORT_PT_BR = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'] as const;

export type PeriodFilterType = 'month' | 'quarter' | 'semester' | 'year' | 'all';

export function isValidDate(value: unknown): value is Date {
  return value instanceof Date && !Number.isNaN(value.getTime());
}

export function toDate(value: Date | string | number): Date {
  if (value instanceof Date) return value;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? new Date() : parsed;
}

export function extractYearMonth(dateStr?: string | null): { year: number; month: number; yearMonth: string } | null {
  if (!dateStr || typeof dateStr !== 'string') return null;
  const clean = dateStr.trim().split('T')[0].split(' ')[0];
  const isoMatch = clean.match(/^(\d{4})-(\d{1,2})/);
  if (isoMatch) {
    const year = parseInt(isoMatch[1], 10);
    const month = parseInt(isoMatch[2], 10);
    if (year >= 1900 && year <= 2100 && month >= 1 && month <= 12) {
      return { year, month, yearMonth: `${year}-${String(month).padStart(2, '0')}` };
    }
  }
  const brMatch = clean.match(/^(?:\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (brMatch) {
    const month = parseInt(brMatch[1], 10);
    const year = parseInt(brMatch[2], 10);
    if (year >= 1900 && year <= 2100 && month >= 1 && month <= 12) {
      return { year, month, yearMonth: `${year}-${String(month).padStart(2, '0')}` };
    }
  }
  const parsed = new Date(dateStr);
  if (!Number.isNaN(parsed.getTime())) {
    const year = parsed.getFullYear();
    const month = parsed.getMonth() + 1;
    return { year, month, yearMonth: `${year}-${String(month).padStart(2, '0')}` };
  }
  return null;
}

export function isCurrentMonth(dateStr: string, referenceDate: Date = new Date()): boolean {
  const ym = extractYearMonth(dateStr);
  return !!ym && ym.year === referenceDate.getFullYear() && ym.month === referenceDate.getMonth() + 1;
}

export function isoToBRDate(isoDateStr?: string | null): string {
  if (!isoDateStr || typeof isoDateStr !== 'string') return '';
  const clean = isoDateStr.trim().split('T')[0].split(' ')[0];
  const parts = clean.split('-');
  return parts.length === 3 ? `${parts[2]}/${parts[1]}/${parts[0]}` : isoDateStr;
}

export function brDateToISO(brDateStr: string): string {
  if (!brDateStr || typeof brDateStr !== 'string') return '';
  const parts = brDateStr.trim().split('/');
  return parts.length === 3 ? `${parts[2]}-${parts[1]}-${parts[0]}` : brDateStr;
}

export function getTodayBRDate(): string {
  const now = new Date();
  const d = String(now.getDate()).padStart(2, '0');
  const m = String(now.getMonth() + 1).padStart(2, '0');
  return `${d}/${m}/${now.getFullYear()}`;
}

export function formatDateInputMask(rawText: string): string {
  if (!rawText) return '';
  const digits = rawText.replace(/\D/g, '').slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
}

export function isValidBRDate(brDate: string): boolean {
  if (!brDate || typeof brDate !== 'string') return false;
  const match = brDate.trim().match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!match) return false;
  const day = parseInt(match[1], 10);
  const month = parseInt(match[2], 10);
  const year = parseInt(match[3], 10);
  if (year < 1900 || year > 2100 || month < 1 || month > 12) return false;
  const daysInMonth = new Date(year, month, 0).getDate();
  return day >= 1 && day <= daysInMonth;
}

export function formatDateShort(value: Date | string | number): string {
  if (typeof value === 'string') {
    const match = value.trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (match) return `${match[3]}/${match[2]}`;
    const brMatch = value.trim().match(/^(\d{2})\/(\d{2})/);
    if (brMatch) return `${brMatch[1]}/${brMatch[2]}`;
  }
  const date = toDate(value);
  return `${String(date.getDate()).padStart(2, '0')}/${String(date.getMonth() + 1).padStart(2, '0')}`;
}

export function formatDateFull(value: Date | string | number): string {
  if (typeof value === 'string') return isoToBRDate(value);
  const date = toDate(value);
  return `${String(date.getDate()).padStart(2, '0')}/${String(date.getMonth() + 1).padStart(2, '0')}/${date.getFullYear()}`;
}

export function getMonthYearLabel(date: Date = new Date()): string {
  return `${MONTH_NAMES_PT_BR[date.getMonth()]} de ${date.getFullYear()}`;
}

export function getMonthYearCompact(year: number, monthIndex: number): string {
  return `${MONTH_NAMES_PT_BR[((monthIndex % 12) + 12) % 12]} ${year}`;
}

export function matchesPeriodFilter(dateStr: string, filter: PeriodFilterType, refDate: Date = new Date()): boolean {
  if (filter === 'all') return true;
  const ym = extractYearMonth(dateStr);
  if (!ym) return false;
  const refYear = refDate.getFullYear();
  const refMonth = refDate.getMonth() + 1;
  if (filter === 'month') return ym.year === refYear && ym.month === refMonth;
  if (filter === 'quarter') return ym.year === refYear && Math.floor((ym.month - 1) / 3) === Math.floor((refMonth - 1) / 3);
  if (filter === 'semester') return ym.year === refYear && (ym.month <= 6 ? 1 : 2) === (refMonth <= 6 ? 1 : 2);
  if (filter === 'year') return ym.year === refYear;
  return true;
}

export function getEffectiveReferenceDate(transactions: Array<{ date: string }>, now: Date = new Date()): Date {
  if (transactions.some((t) => isCurrentMonth(t.date, now))) return now;
  if (transactions.length > 0) {
    const sorted = [...transactions].sort((a, b) => b.date.localeCompare(a.date));
    const ym = extractYearMonth(sorted[0].date);
    if (ym) return new Date(ym.year, ym.month - 1, 1);
  }
  return now;
}

export function isRequired(value: string | null | undefined): boolean {
  return typeof value === 'string' && value.trim().length > 0;
}

export function isValidEmail(email: string): boolean {
  return isRequired(email) && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function isValidPassword(password: string, minLength = 6): boolean {
  return typeof password === 'string' && password.trim().length >= minLength;
}

export function isPositiveNumber(value: number | string): boolean {
  if (typeof value === 'number') return Number.isFinite(value) && value > 0;
  if (typeof value === 'string') {
    const num = Number(value.replace(/\./g, '').replace(',', '.').trim());
    return Number.isFinite(num) && num > 0;
  }
  return false;
}

export function validateEmailField(email: string): string | undefined {
  if (!isRequired(email)) return 'Informe o seu e-mail.';
  if (!isValidEmail(email)) return 'Informe um endereço de e-mail válido (ex: seu@email.com).';
  return undefined;
}

export function validatePasswordField(password: string, minLength = 6): string | undefined {
  if (!isRequired(password)) return 'Informe a sua senha.';
  if (!isValidPassword(password, minLength)) return `A senha deve ter pelo menos ${minLength} caracteres.`;
  return undefined;
}

export function formatPhoneInputMask(rawText: string): string {
  if (!rawText) return '';
  const digits = rawText.replace(/\D/g, '').slice(0, 11);
  if (digits.length <= 2) return digits.length > 0 ? `(${digits}` : '';
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

export function isValidBRPhone(phone: string): boolean {
  if (!phone || typeof phone !== 'string') return false;
  const digits = phone.replace(/\D/g, '');
  if (digits.length !== 10 && digits.length !== 11) return false;
  const ddd = parseInt(digits.slice(0, 2), 10);
  return ddd >= 11 && ddd <= 99;
}
