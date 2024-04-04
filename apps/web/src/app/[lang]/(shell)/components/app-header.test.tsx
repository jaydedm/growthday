import { render, screen, act } from '@/jest/test-utils';
import { AppHeader } from './app-header';
import * as hooks from '@/stores/auth-store';

jest.mock('next/navigation', () => ({
  useRouter: jest.fn().mockReturnValue({
    replace: jest.fn(),
    push: jest.fn(),
  }),
  usePathname: jest.fn().mockReturnValue('/'),
  useSearchParams: jest.fn().mockReturnValue(new URLSearchParams()),
}));

describe('App Header', () => {
  afterEach(() => jest.clearAllMocks());

  it('renders', async () => {
    await act(async () => {
      render(<AppHeader />, {
        catalog: {
          'app-header': {
            'sign-in': 'Sign In',
            'sign-out': 'Sign Out',
          },
        },
      });
    });
    const appHeader = await screen.findByTestId('app-header');
    expect(appHeader).toBeVisible();
  });

  it('renders sign in button when signed out', async () => {
    await act(async () => {
      render(<AppHeader />, {
        catalog: {
          'app-header': {
            'sign-in': 'Sign In',
            'sign-out': 'Sign Out',
          },
        },
      });
    });
    const signIn = await screen.findByTestId('nav-sign-in');
    expect(signIn).toBeVisible();
  });

  it('renders sign out button when signed in', async () => {
    jest
      .spyOn(hooks.authStore.useTracked, 'isSignedIn')
      .mockImplementation(() => true);
    await act(async () => {
      render(<AppHeader />, {
        catalog: {
          'app-header': {
            'sign-in': 'Sign In',
            'sign-out': 'Sign Out',
          },
        },
      });
    });
    const signOut = await screen.findByTestId('nav-sign-out');
    expect(signOut).toBeVisible();
  });
});
