import { render, waitFor } from '@testing-library/react';
import { boolean } from 'yup';
import { RedirectProvider } from './redirect-provider';
import { useSession } from 'next-auth/react';
import { usePathname } from 'next/navigation';
import { useAuthStore } from '@/stores/auth-store-provider';
import { useRouter } from '@/hooks/use-router';
import { getRedirectCookie, setRedirectCookie } from '@/utils/redirect';

// Mock dependencies
jest.mock('next-auth/react');
jest.mock('next/navigation');
jest.mock('@/hooks/use-router');
jest.mock('@/stores/auth-store-provider');
jest.mock('@/utils/redirect');

const mockUseSession = useSession as jest.MockedFunction<typeof useSession>;
const mockUsePathname = usePathname as jest.MockedFunction<typeof usePathname>;
const mockUseRouter = useRouter as jest.MockedFunction<typeof useRouter>;
const mockUseAuthStore = useAuthStore as jest.MockedFunction<
  typeof useAuthStore
>;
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
      mockUseAuthStore.mockReturnValue({
        useTracked: {
          user: () => null
        }
      } as any);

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
      mockUseAuthStore.mockReturnValue({
        useTracked: {
          user: () => null
        }
      } as any);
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
      mockUseAuthStore.mockReturnValue({
        useTracked: {
          user: () => ({ 'custom:profile_completed': 'true' })
        }
      } as any);

      render(<RedirectProvider />);

      await waitFor(() => {
        expect(mockSetRedirectCookie).toHaveBeenCalled();
        expect(mockReplace).toHaveBeenCalledWith('/');
      });
    });

    describe('Profile Completion', () => {
      it('should redirect to profile complete when profile is incomplete', async () => {
        mockUsePathname.mockReturnValue('/dashboard');
        mockUseAuthStore.mockReturnValue({
          useTracked: {
            user: () => ({ 'custom:profile_completed': 'false' })
          }
        } as any);

        render(<RedirectProvider />);

        await waitFor(() => {
          expect(mockSetRedirectCookie).toHaveBeenCalled();
          expect(mockReplace).toHaveBeenCalledWith('/profile/complete');
        });
      });

      it('should redirect from profile complete to redirect URL when profile is complete', async () => {
        mockUsePathname.mockReturnValue('/profile/complete');
        mockUseAuthStore.mockReturnValue({
          useTracked: {
            user: () => ({ 'custom:profile_completed': 'true' })
          }
        } as any);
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
      mockUseAuthStore.mockReturnValue({
        useTracked: {
          user: () => null
        }
      } as any);

      render(<RedirectProvider />);

      await waitFor(() => {
        expect(mockReplace).not.toHaveBeenCalled();
      });
    });
  });
});
