import { render, screen, act } from '@/jest/test-utils';
import { TopNav } from './top-nav';
import * as hooks from '@/stores/use-auth-store';

jest.mock('next/navigation', () => ({
  useRouter() {
    return {
      push: () => null
    };
  }
}));

describe('Top Navigation', () => {

  afterEach(() => jest.clearAllMocks());

  it('renders', async () => {
    await act(async () => {
      render(<TopNav />, {
        catalog: {
          'top-nav': {
            'sign-in': 'Sign In',
            'sign-out': 'Sign Out'
          }
        },
      });
    });
    const topNav = await screen.findByTestId('top-nav');
    expect(topNav).toBeVisible();
  });

  it('renders sign in button when signed out', async () => {
    await act(async () => {
      render(<TopNav />, {
        catalog: {
          'top-nav': {
            'sign-in': 'Sign In',
            'sign-out': 'Sign Out'
          }
        },
      });
    });
    const signIn = await screen.findByTestId('top-nav-sign-in');
    expect(signIn).toBeVisible();
  });

  it('renders sign out button when signed in', async () => {
    jest.spyOn(hooks, 'useAuthStore').mockImplementation(() => ({ isSignedIn: true }));
    await act(async () => {
      render(<TopNav />, {
        catalog: {
          'top-nav': {
            'sign-in': 'Sign In',
            'sign-out': 'Sign Out'
          }
        },
      });
    });
    const signOut = await screen.findByTestId('top-nav-sign-out');
    expect(signOut).toBeVisible();
  });

});
