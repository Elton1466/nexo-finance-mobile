import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  formatCurrency,
  formatCurrencyInput,
  parseCurrencyInput,
  formatPhoneInputMask,
  isValidBRPhone,
  validateEmailField,
  validatePasswordField,
} from '../src/utils/formatters';

describe('formatters', () => {
  it('formats BRL currency values with optional sign', () => {
    assert.equal(formatCurrency(1234.56), 'R$ 1.234,56');
    assert.equal(formatCurrency(500, true, 'income'), '+R$ 500,00');
    assert.equal(formatCurrency(250.5, true, 'expense'), '-R$ 250,50');
    assert.equal(formatCurrency(-99.9), '-R$ 99,90');
  });

  it('masks and parses BRL currency inputs accurately', () => {
    assert.equal(formatCurrencyInput('123456'), '1.234,56');
    assert.equal(parseCurrencyInput('1.234,56'), 1234.56);
    assert.equal(parseCurrencyInput('250'), 250);
    assert.equal(parseCurrencyInput(''), 0);
  });

  it('validates email and password fields', () => {
    assert.equal(validateEmailField('user@example.com'), undefined);
    assert.ok(validateEmailField('invalid-email'));
    assert.equal(validatePasswordField('secure123'), undefined);
    assert.ok(validatePasswordField('123'));
  });

  it('masks and validates Brazilian phone numbers', () => {
    assert.equal(formatPhoneInputMask('11987654321'), '(11) 98765-4321');
    assert.equal(isValidBRPhone('(11) 98765-4321'), true);
    assert.equal(isValidBRPhone('123'), false);
  });
});
