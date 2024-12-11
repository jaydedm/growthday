import { renderHook } from '@testing-library/react';
import { useChangeLocale } from './use-change-locale';
import { useRouter } from '@/hooks/use-router';

jest.mock('@/hooks/use-router', () => ({
  useRouter: jest.fn()
}));

describe('useChangeLocale', () => {
  const mockReplace = jest.fn();
  const mockRefresh = jest.fn();

  beforeEach(() => {
    mockReplace.mockClear();
    (useRouter as jest.Mock).mockImplementation(() => ({
      replace: mockReplace,
      refresh: mockRefresh
    }));
  });

  it('should change locale using current just pathname', () => {
    window.location.pathname = '/current-page';
    window.location.search = '';

    const changeLocale = renderHook(() => useChangeLocale()).result.current;
    changeLocale('fr');

    expect(mockReplace).toHaveBeenCalledWith('/fr/current-page');
    expect(mockRefresh).toHaveBeenCalled();
  });
  it('should change locale using current pathname and search', () => {
    window.location.pathname = '/current-page';
    window.location.search = '?query=123';

    const changeLocale = renderHook(() => useChangeLocale()).result.current;
    changeLocale('fr');

    expect(mockReplace).toHaveBeenCalledWith('/fr/current-page?query=123');
    expect(mockRefresh).toHaveBeenCalled();
  });
});
