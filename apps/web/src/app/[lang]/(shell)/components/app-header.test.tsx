import { render, screen, act } from '@/jest/test-utils';
import { AppHeader } from './app-header';
import * as hooks from '@/stores/auth-store';

jest.mock('next/navigation', () => ({
  useRouter: jest.fn().mockReturnValue({
    replace: jest.fn(),
    push: jest.fn()
  }),
  usePathname: jest.fn().mockReturnValue('/'),
  useSearchParams: jest.fn().mockReturnValue(new URLSearchParams()),
  useServerInsertedHTML() {}
}));

describe('App Header', () => {
  afterEach(() => jest.clearAllMocks());

  it('renders', async () => {
    await act(async () => {
      render(<AppHeader />, {
        catalog: {
          'app-header': {
            'sign-in': 'Login'
          }
        }
      });
    });
    const appHeader = await screen.findByTestId('app-header');
    expect(appHeader).toBeVisible();
  });

  it('renders sign up button when signed out', async () => {
    await act(async () => {
      render(<AppHeader />, {
        catalog: {
          'app-header': {
            'sign-up': 'Sign up'
          }
        }
      });
    });
    const signIn = await screen.findByTestId('nav-sign-up');
    expect(signIn).toBeVisible();
  });

  it('renders sign out button when signed in', async () => {
    jest
      .spyOn(hooks.authStore.useTracked, 'isSignedIn')
      .mockImplementation(() => true);
    await act(async () => {
      render(<AppHeader />);
    });
    const signOut = await screen.findByTestId('nav-user-profile-menu');
    expect(signOut).toBeVisible();
  });
});
