import { calculateMonthStreakCount } from './calculate-month-streak-count';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';

dayjs.extend(utc);

const currentMonth = dayjs.utc('2024-09-01').startOf('month');

describe('calculateMonthStreakCount', () => {
  it('should return the correct streak count when startDate and lastActiveDate are in the current month', () => {
    const startDate = currentMonth.set('date', 2).format('YYYY-MM-DD');
    const lastActiveDate = currentMonth.set('date', 8).format('YYYY-MM-DD');
    const result = calculateMonthStreakCount(
      currentMonth,
      startDate,
      lastActiveDate
    );
    expect(result).toBe(7);
  });

  it('should return the correct streak count when startDate is before the current month, and lastActiveDate is in the current month', () => {
    const startDate = currentMonth
      .subtract(1, 'month')
      .set('date', 25)
      .format('YYYY-MM-DD');
    const lastActiveDate = currentMonth.set('date', 8).format('YYYY-MM-DD');
    const result = calculateMonthStreakCount(
      currentMonth,
      startDate,
      lastActiveDate
    );
    expect(result).toBe(8);
  });

  it('should return 0 when lastActiveDate is before startDate', () => {
    const startDate = currentMonth.set('date', 5).format('YYYY-MM-DD');
    const lastActiveDate = currentMonth.set('date', 4).format('YYYY-MM-DD');
    const result = calculateMonthStreakCount(
      currentMonth,
      startDate,
      lastActiveDate
    );
    expect(result).toBe(0);
  });

  it('should return 1 when startDate is the same as lastActiveDate', () => {
    const startDate = currentMonth.set('date', 2).format('YYYY-MM-DD');
    const lastActiveDate = startDate;
    const result = calculateMonthStreakCount(
      currentMonth,
      startDate,
      lastActiveDate
    );
    expect(result).toBe(1);
  });

  it('should return the correct streak count when startDate is in the current month and lastActiveDate is in the next month', () => {
    const startDate = currentMonth.set('date', 25).format('YYYY-MM-DD');
    const lastActiveDate = currentMonth
      .add(1, 'month')
      .set('date', 25)
      .format('YYYY-MM-DD');
    const result = calculateMonthStreakCount(
      currentMonth,
      startDate,
      lastActiveDate
    );
    expect(result).toBe(6);
  });

  it('should return the correct streak count when startDate is in the previous month and lastActiveDate is in the next month', () => {
    const startDate = currentMonth
      .subtract(1, 'month')
      .set('date', 25)
      .format('YYYY-MM-DD');
    const lastActiveDate = currentMonth
      .add(1, 'month')
      .set('date', 5)
      .format('YYYY-MM-DD');
    const result = calculateMonthStreakCount(
      currentMonth,
      startDate,
      lastActiveDate
    );
    expect(result).toBe(currentMonth.daysInMonth());
  });

  it('should return 0 when both startDate and endDate are in the previous month', () => {
    const startDate = currentMonth
      .subtract(1, 'month')
      .set('date', 5)
      .format('YYYY-MM-DD');
    const endDate = currentMonth
      .subtract(1, 'month')
      .set('date', 10)
      .format('YYYY-MM-DD');
    const result = calculateMonthStreakCount(currentMonth, startDate, endDate);
    expect(result).toBe(0);
  });

  it('should return 0 when both startDate and endDate are in the next month', () => {
    const startDate = currentMonth
      .add(1, 'month')
      .set('date', 5)
      .format('YYYY-MM-DD');
    const endDate = currentMonth
      .add(1, 'month')
      .set('date', 10)
      .format('YYYY-MM-DD');
    const result = calculateMonthStreakCount(currentMonth, startDate, endDate);
    expect(result).toBe(0);
  });
});
