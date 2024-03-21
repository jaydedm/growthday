import type { RudderAnalytics } from '@rudderstack/analytics-js';
import { renderHook } from '@testing-library/react';
import { useAnalyticsPageView } from './use-analytics-page-view';
import { usePathname } from 'next/navigation';
import { capitalCase } from 'change-case';

const analytics = { page: jest.fn() } as unknown as RudderAnalytics;
global.window.analytics = analytics;

jest.mock('next/navigation', () => ({
  usePathname: jest.fn(),
}));

describe('useAnalyticsPageView', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should call analytics.page with "Home" when pathname is "/"', () => {
    (usePathname as jest.Mock).mockReturnValue('/');
    renderHook(() => useAnalyticsPageView());
    expect(window.analytics.page).toHaveBeenCalledWith('Home');
  });

  it('should call analytics.page with capitalized pathname when not "/"', () => {
    const mockPathname = '/test-page';
    const expectedCategory = capitalCase(mockPathname);
    (usePathname as jest.Mock).mockReturnValue(mockPathname);
    renderHook(() => useAnalyticsPageView());
    expect(window.analytics.page).toHaveBeenCalledWith(expectedCategory);
  });
});
