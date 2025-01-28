import { renderHook } from '@testing-library/react';
import { useAnalyticsPageView } from './use-analytics-page-view';
// eslint-disable-next-line no-restricted-imports
import { usePathname } from 'next/navigation';
import capitalize from 'lodash-es/capitalize';

jest.mock('next/navigation', () => ({
  usePathname: jest.fn()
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
    const expectedCategory = capitalize(mockPathname);
    (usePathname as jest.Mock).mockReturnValue(mockPathname);
    renderHook(() => useAnalyticsPageView());
    expect(window.analytics.page).toHaveBeenCalledWith(expectedCategory);
  });
});
