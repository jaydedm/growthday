import { renderHook } from '@testing-library/react';
import { useChangeLocale } from './use-change-locale';
import { useRouter } from 'next/navigation';

jest.mock('next/navigation', () => ({
  useRouter: jest.fn(),
}));

describe('useChangeLocale', () => {
  const mockReplace = jest.fn();

  beforeEach(() => {
    mockReplace.mockClear();
    (useRouter as jest.Mock).mockImplementation(() => ({
      replace: mockReplace,
    }));
  });

  it('should change locale using current just pathname', () => {
    window.location.pathname = '/current-page';
    window.location.search = '';

    const changeLocale = renderHook(() => useChangeLocale()).result.current;
    changeLocale('fr-FR');

    expect(mockReplace).toHaveBeenCalledWith('/fr-FR/current-page');
  });
  it('should change locale using current pathname and search', () => {
    window.location.pathname = '/current-page';
    window.location.search = '?query=123';

    const changeLocale = renderHook(() => useChangeLocale()).result.current;
    changeLocale('fr-FR');

    expect(mockReplace).toHaveBeenCalledWith('/fr-FR/current-page?query=123');
  });
});
