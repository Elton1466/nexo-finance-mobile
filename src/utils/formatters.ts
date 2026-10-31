/* ══════════════════════════════════════════════════════════════════════════════
   1. FORMATAÇÃO MONETÁRIA (BRL - REAL BRASILEIRO)
   ══════════════════════════════════════════════════════════════════════════════ */

/**
 * Formata um valor numérico em Real Brasileiro determinístico: R$ 1.000,00.
 * Garante separador de milhares com ponto (.) e centavos com vírgula (,).
 */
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
    const sign = resolvedType === 'expense' ? '-' : '+';
    return `${sign}${formatted}`;
  }

  if (value < 0 && !type) {
    return `-${formatted}`;
  }

  return formatted;
}

/**
 * Máscara monetária em tempo real para campos TextInput.
 * Extrai dígitos, divide por 100 e formata com ponto de milhar e vírgula decimal.
 */
export function formatCurrencyInput(rawText: string): string {
  if (!rawText) return '';
  const digits = rawText.replace(/\D/g, '');
  if (!digits) return '';
  const numericValue = parseInt(digits, 10) / 100;
  const [intPart, decPart] = numericValue.toFixed(2).split('.');
  const formattedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${formattedInt},${decPart}`;
}

/**
 * Converte um valor numérico (ex: 2800) para string de input formatada ("2.800,00").
 */
export function numberToCurrencyInput(value: number): string {
  if (!Number.isFinite(value)) return '0,00';
  const safeValue = Math.abs(value);
  const [intPart, decPart] = safeValue.toFixed(2).split('.');
  const formattedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${formattedInt},${decPart}`;
}

/**
 * Converte a string mascarada ("2.800,00" ou "R$ 2.800,00") de volta para número (2800.00).
 */
export function parseCurrencyInput(maskedText: string | number): number {
  if (typeof maskedText === 'number') {
    return Number.isFinite(maskedText) ? maskedText : 0;
  }
  if (!maskedText || typeof maskedText !== 'string') {
    return 0;
  }
  const trimmed = maskedText.trim();
  if (!trimmed) return 0;
  if (/^\d+$/.test(trimmed)) {
    const val = parseFloat(trimmed);
    return Number.isFinite(val) ? val : 0;
  }
  const digits = trimmed.replace(/\D/g, '');
  return digits ? parseInt(digits, 10) / 100 : 0;
}

/**
 * Converte um valor monetário numérico para a string de dígitos em centavos (ex: 50.0 -> "5000").
 */
export function amountToCentsDigits(amount: number): string {
  if (!Number.isFinite(amount) || amount <= 0) return '';
  return String(Math.round(amount * 100));
}

export const formatCentsInput = formatCurrencyInput;
export const parseCentsDigits = parseCurrencyInput;

/* ══════════════════════════════════════════════════════════════════════════════
   2. FORMATAÇÃO E MANIPULAÇÃO DE DATAS (PT-BR)
   ══════════════════════════════════════════════════════════════════════════════ */

export const MONTH_NAMES_PT_BR = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
] as const;

export const WEEK_DAYS_SHORT_PT_BR = [
  'Dom',
  'Seg',
  'Ter',
  'Qua',
  'Qui',
  'Sex',
  'Sáb',
] as const;

export type PeriodFilterType = 'month' | 'quarter' | 'semester' | 'year' | 'all';

export function isValidDate(value: unknown): value is Date {
  if (value instanceof Date) {
    return !Number.isNaN(value.getTime());
  }
  if (typeof value === 'string' || typeof value === 'number') {
    const parsed = new Date(value);
    return !Number.isNaN(parsed.getTime());
  }
  return false;
}

export function toDate(value: Date | string | number): Date {
  if (value instanceof Date) return value;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? new Date() : parsed;
}

export function extractYearMonth(
  dateStr?: string | null,
): { year: number; month: number; yearMonth: string } | null {
  if (!dateStr || typeof dateStr !== 'string') return null;

  const clean = dateStr.trim().split('T')[0].split(' ')[0];

  const isoMatch = clean.match(/^(\d{4})-(\d{1,2})(?:-\d{1,2})?$/);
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
    if (year >= 1900 && year <= 2100 && month >= 1 && month <= 12) {
      return { year, month, yearMonth: `${year}-${String(month).padStart(2, '0')}` };
    }
  }

  return null;
}

export function isCurrentMonth(dateStr: string, referenceDate: Date = new Date()): boolean {
  const ym = extractYearMonth(dateStr);
  if (!ym) return false;
  return ym.year === referenceDate.getFullYear() && ym.month === referenceDate.getMonth() + 1;
}

export function isoToBRDate(isoDateStr?: string | null): string {
  if (!isoDateStr || typeof isoDateStr !== 'string') return '';
  const clean = isoDateStr.trim().split('T')[0].split(' ')[0];
  const parts = clean.split('-');
  if (parts.length === 3) {
    const [y, m, d] = parts;
    if (y.length === 4 && m.length === 2 && d.length === 2) {
      return `${d}/${m}/${y}`;
    }
  }
  return isoDateStr;
}

export function brDateToISO(brDateStr: string): string {
  if (!brDateStr || typeof brDateStr !== 'string') return '';
  const clean = brDateStr.trim();
  const parts = clean.split('/');
  if (parts.length === 3) {
    const [d, m, y] = parts;
    if (y.length === 4 && m.length === 2 && d.length === 2) {
      return `${y}-${m}-${d}`;
    }
  }
  return brDateStr;
}

export function getTodayBRDate(): string {
  const now = new Date();
  const d = String(now.getDate()).padStart(2, '0');
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const y = now.getFullYear();
  return `${d}/${m}/${y}`;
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

  if (year < 1900 || year > 2100) return false;
  if (month < 1 || month > 12) return false;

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
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
}

export function getMonthYearLabel(date: Date = new Date()): string {
  const validDate = isValidDate(date) ? date : new Date();
  const monthName = MONTH_NAMES_PT_BR[validDate.getMonth()];
  return `${monthName} de ${validDate.getFullYear()}`;
}

export function getMonthYearCompact(year: number, monthIndex: number): string {
  const safeMonth = ((monthIndex % 12) + 12) % 12;
  return `${MONTH_NAMES_PT_BR[safeMonth]} ${year}`;
}

export function matchesPeriodFilter(
  dateStr: string,
  filter: PeriodFilterType,
  refDate: Date = new Date(),
): boolean {
  if (filter === 'all') return true;

  const ym = extractYearMonth(dateStr);
  if (!ym) return false;

  const refYear = refDate.getFullYear();
  const refMonth = refDate.getMonth() + 1;

  if (filter === 'month') {
    return ym.year === refYear && ym.month === refMonth;
  }

  if (filter === 'quarter') {
    if (ym.year !== refYear) return false;
    const refQuarter = Math.floor((refMonth - 1) / 3);
    const itemQuarter = Math.floor((ym.month - 1) / 3);
    return refQuarter === itemQuarter;
  }

  if (filter === 'semester') {
    if (ym.year !== refYear) return false;
    const refSemester = refMonth <= 6 ? 1 : 2;
    const itemSemester = ym.month <= 6 ? 1 : 2;
    return refSemester === itemSemester;
  }

  if (filter === 'year') {
    return ym.year === refYear;
  }

  return true;
}

export function getEffectiveReferenceDate(
  transactions: Array<{ date: string }>,
  now: Date = new Date(),
): Date {
  const hasCurrentMonth = transactions.some((t) => isCurrentMonth(t.date, now));
  if (hasCurrentMonth) return now;

  if (transactions.length > 0) {
    const sorted = [...transactions].sort((a, b) => b.date.localeCompare(a.date));
    const ym = extractYearMonth(sorted[0].date);
    if (ym) return new Date(ym.year, ym.month - 1, 1);
  }

  return now;
}

/* ══════════════════════════════════════════════════════════════════════════════
   3. VALIDAÇÃO DE CAMPOS E FORMULÁRIOS
   ══════════════════════════════════════════════════════════════════════════════ */

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isRequired(value: string | null | undefined): boolean {
  return typeof value === 'string' && value.trim().length > 0;
}

export function isValidEmail(email: string): boolean {
  if (!isRequired(email)) return false;
  return EMAIL_REGEX.test(email.trim());
}

export function isValidPassword(password: string, minLength = 6): boolean {
  if (typeof password !== 'string') return false;
  return password.trim().length >= minLength;
}

export function isPositiveNumber(value: number | string): boolean {
  if (typeof value === 'number') {
    return Number.isFinite(value) && value > 0;
  }
  if (typeof value === 'string') {
    const cleaned = value.replace(/\./g, '').replace(',', '.').trim();
    const num = Number(cleaned);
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
  if (!isValidPassword(password, minLength)) {
    return `A senha deve ter pelo menos ${minLength} caracteres.`;
  }
  return undefined;
}

export function formatPhoneInputMask(rawText: string): string {
  if (!rawText) return '';
  const digits = rawText.replace(/\D/g, '').slice(0, 11);
  if (digits.length <= 2) return digits.length > 0 ? `(${digits}` : '';
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

export function isValidBRPhone(phone: string): boolean {
  if (!phone || typeof phone !== 'string') return false;
  const digits = phone.replace(/\D/g, '');
  if (digits.length !== 10 && digits.length !== 11) return false;
  const ddd = parseInt(digits.slice(0, 2), 10);
  if (ddd < 11 || ddd > 99) return false;
  if (digits.length === 11 && digits[2] !== '9') return false;
  return true;
}
