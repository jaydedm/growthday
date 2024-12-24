import { render, waitFor } from '@testing-library/react';
import { RedirectProvider } from './redirect-provider';
import { useSession } from 'next-auth/react';
import { usePathname } from 'next/navigation';
import { authStore } from '@/stores/auth-store';
import { useRouter } from '@/hooks/use-router';
import { getRedirectCookie, setRedirectCookie } from '@/utils/redirect';

// Mock dependencies
jest.mock('next-auth/react');
jest.mock('next/navigation');
jest.mock('@/hooks/use-router');
jest.mock('@/stores/auth-store');
jest.mock('@/utils/redirect');

const mockUseSession = useSession as jest.MockedFunction<typeof useSession>;
const mockUsePathname = usePathname as jest.MockedFunction<typeof usePathname>;
const mockUseRouter = useRouter as jest.MockedFunction<typeof useRouter>;
const mockAuthStore = authStore as jest.Mocked<typeof authStore>;
const mockGetRedirectCookie = getRedirectCookie as jest.MockedFunction<
  typeof getRedirectCookie
>;
const mockSetRedirectCookie = setRedirectCookie as jest.MockedFunction<
  typeof setRedirectCookie
>;

describe('RedirectProvider', () => {
  let mockReplace: jest.Mock;

  beforeEach(() => {
    jest.clearAllMocks();
    mockReplace = jest.fn();
    mockUseRouter.mockReturnValue({ replace: mockReplace } as any);
    mockGetRedirectCookie.mockReturnValue('/');
  });

  describe('Public Routes', () => {
    it('should not redirect when accessing a public route', async () => {
      mockUsePathname.mockReturnValue('/campaign/hello');
      mockUseSession.mockReturnValue({
        status: 'authenticated',
        data: null
      } as any);
      (mockAuthStore.useTracked.user as jest.Mock).mockReturnValue(null);

      render(<RedirectProvider />);

      await waitFor(() => {
        expect(mockReplace).not.toHaveBeenCalled();
      });
    });
  });

  describe('Unauthenticated Users', () => {
    beforeEach(() => {
      mockUseSession.mockReturnValue({
        status: 'unauthenticated',
        data: null
      } as any);
      (mockAuthStore.useTracked.user as jest.Mock).mockReturnValue(null);
    });

    it('should redirect to sign-in when accessing a protected route', async () => {
      mockUsePathname.mockReturnValue('/dashboard');

      render(<RedirectProvider />);

      await waitFor(() => {
        expect(mockSetRedirectCookie).toHaveBeenCalled();
        expect(mockReplace).toHaveBeenCalledWith('/sign-in');
      });
    });

    it('should not redirect when accessing an auth route', async () => {
      mockUsePathname.mockReturnValue('/sign-in');

      render(<RedirectProvider />);

      await waitFor(() => {
        expect(mockReplace).not.toHaveBeenCalled();
      });
    });
  });

  describe('Authenticated Users', () => {
    beforeEach(() => {
      mockUseSession.mockReturnValue({
        status: 'authenticated',
        data: {}
      } as any);
    });

    it('should redirect from auth routes to home', async () => {
      mockUsePathname.mockReturnValue('/sign-in');
      (mockAuthStore.useTracked.user as jest.Mock).mockReturnValue({
        'custom:profile_completed': 'true'
      });

      render(<RedirectProvider />);

      await waitFor(() => {
        expect(mockSetRedirectCookie).toHaveBeenCalled();
        expect(mockReplace).toHaveBeenCalledWith('/');
      });
    });

    describe('Profile Completion', () => {
      it('should redirect to profile complete when profile is incomplete', async () => {
        mockUsePathname.mockReturnValue('/dashboard');
        (mockAuthStore.useTracked.user as jest.Mock).mockReturnValue({
          'custom:profile_completed': 'false'
        });

        render(<RedirectProvider />);

        await waitFor(() => {
          expect(mockSetRedirectCookie).toHaveBeenCalled();
          expect(mockReplace).toHaveBeenCalledWith('/profile/complete');
        });
      });

      it('should redirect from profile complete to redirect URL when profile is complete', async () => {
        mockUsePathname.mockReturnValue('/profile/complete');
        (mockAuthStore.useTracked.user as jest.Mock).mockReturnValue({
          'custom:profile_completed': 'true'
        });
        mockGetRedirectCookie.mockReturnValue('/dashboard');

        render(<RedirectProvider />);

        await waitFor(() => {
          expect(mockReplace).toHaveBeenCalledWith('/dashboard');
        });
      });
    });
  });

  describe('Loading State', () => {
    it('should not redirect while loading', async () => {
      mockUsePathname.mockReturnValue('/dashboard');
      mockUseSession.mockReturnValue({ status: 'loading', data: null } as any);
      (mockAuthStore.useTracked.user as jest.Mock).mockReturnValue(null);

      render(<RedirectProvider />);

      await waitFor(() => {
        expect(mockReplace).not.toHaveBeenCalled();
      });
    });
  });
});
