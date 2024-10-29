import { formatDuration } from './format-duration';

describe('formatDuration', () => {
  describe('Time format (HH:mm:ss)', () => {
    test('formats zero duration', () => {
      expect(formatDuration(0, 'en')).toBe('00:00:00');
    });

    test('formats seconds only', () => {
      expect(formatDuration(45, 'en')).toBe('00:00:45');
    });

    test('formats minutes and seconds', () => {
      expect(formatDuration(125, 'en')).toBe('00:02:05');
    });

    test('formats hours, minutes, and seconds', () => {
      expect(formatDuration(3661, 'en')).toBe('01:01:01');
    });

    test('formats just under one day correctly', () => {
      expect(formatDuration(86399, 'en')).toBe('23:59:59');
    });

    test('handles floating point seconds', () => {
      expect(formatDuration(3661.7, 'en')).toBe('01:01:01');
    });
  });

  describe('Human readable format', () => {
    test('formats seconds', () => {
      expect(formatDuration(45, 'en', 'human')).toBe('45 seconds');
    });

    test('formats minutes and seconds', () => {
      expect(formatDuration(125, 'en', 'human')).toBe('2 minutes');
    });

    test('formats hours and minutes', () => {
      expect(formatDuration(3661, 'en', 'human')).toBe('1 hour');
    });

    test('handles just under one day', () => {
      expect(formatDuration(86399, 'en', 'human')).toBe('23 hours');
    });
  });

  describe('Longer durations (> 1 day)', () => {
    test('formats exactly one day', () => {
      expect(formatDuration(86400, 'en')).toBe('1 day');
    });

    test('formats multiple days', () => {
      expect(formatDuration(86400 * 3, 'en')).toBe('3 days');
    });

    test('formats one month', () => {
      expect(formatDuration(86400 * 30, 'en')).toBe('30 days');
    });

    test('formats multiple months', () => {
      expect(formatDuration(86400 * 60, 'en')).toBe('1 month');
    });

    test('formats one year', () => {
      expect(formatDuration(86400 * 366, 'en')).toBe('1 year');
    });

    test('formats multiple years', () => {
      expect(formatDuration(86400 * 740, 'en')).toBe('2 years');
    });
  });

  describe('Localization', () => {
    test('formats duration in Spanish', () => {
      expect(formatDuration(86400, 'es')).toBe('1 día');
    });

    test('formats duration in French', () => {
      expect(formatDuration(86400, 'fr')).toBe('1 jour');
    });

    test('formats duration in German', () => {
      expect(formatDuration(86400, 'de')).toBe('1 Tag');
    });
  });

  describe('Custom options', () => {
    test('respects custom units', () => {
      expect(
        formatDuration(86400 * 45, 'en', 'human', {
          units: ['mo', 'w'],
          largest: 2
        })
      ).toBe('1 month 2 weeks');
    });

    test('respects largest option', () => {
      expect(
        formatDuration(3661, 'en', 'human', {
          largest: 2
        })
      ).toBe('1 hour 1 minute');
    });

    test('respects decimal points', () => {
      expect(
        formatDuration(3661, 'en', 'human', {
          maxDecimalPoints: 2,
          units: ['h'],
          round: false
        })
      ).toBe('1.01 hours');
    });

    test('respects custom delimiter', () => {
      expect(
        formatDuration(3661, 'en', 'human', {
          delimiter: ' and ',
          largest: 2
        })
      ).toBe('1 hour and 1 minute');
    });
  });
});
