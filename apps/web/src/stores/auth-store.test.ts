import type { RudderAnalytics } from '@rudderstack/analytics-js';
import { authStore } from './auth-store';
import { getSession, signIn, signOut } from 'next-auth/react';
import jsCookie from 'js-cookie';
import { signUp } from 'aws-amplify/auth';
import { trackSignup } from '@/libs/firstpromoter';
import { journalStore } from '@/stores/journal-store';
import { playerStore } from '@/stores/player-store';

const analytics = {
  track: jest.fn(),
  reset: jest.fn()
} as unknown as RudderAnalytics;
global.window.analytics = analytics;

jest.mock('js-cookie', () => ({
  get: jest.fn(),
  remove: jest.fn()
}));

jest.mock('next-auth/react', () => ({
  signIn: jest.fn(),
  signOut: jest.fn(),
  getSession: jest.fn()
}));

jest.mock('aws-amplify/auth', () => ({
  signUp: jest.fn()
}));

jest.mock('@/libs/firstpromoter', () => ({
  trackSignup: jest.fn()
}));

jest.mock('@/stores/journal-store', () => ({
  journalStore: {
    set: {
      reset: jest.fn()
    }
  }
}));

jest.mock('@/stores/player-store', () => ({
  playerStore: {
    set: {
      reset: jest.fn()
    }
  }
}));

describe('authStore', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    authStore.store.setState(() => ({ session: null, credentials: null }));
  });

  describe('Selectors', () => {
    it('should retrieve the current user', () => {
      authStore.store.setState(() => ({
        session: { user: { name: 'John Doe' } }
      }));
      expect(authStore.get.user()).toEqual({ name: 'John Doe' });
    });

    it('should determine if a user is signed in', () => {
      authStore.store.setState(() => ({
        session: { user: { name: 'John Doe' } }
      }));
      expect(authStore.get.isSignedIn()).toBe(true);
      authStore.store.setState(() => ({ session: null }));
      expect(authStore.get.isSignedIn()).toBe(false);
    });

    it('should retrieve the current user ID', () => {
      authStore.store.setState(() => ({ session: { user: { sub: '12345' } } }));
      expect(authStore.get.userId()).toBe('12345');
    });
  });

  describe('Actions', () => {
    it('should handle signUp action with COMPLETE_AUTO_SIGN_IN', async () => {
      (signUp as jest.Mock).mockResolvedValue({
        nextStep: { signUpStep: 'COMPLETE_AUTO_SIGN_IN' }
      });

      (jsCookie.get as jest.Mock).mockReturnValue('/dashboard');

      await authStore.set.signUp({
        username: 'testuser',
        password: 'password123',
        locale: 'en-US',
        isRecaptchaEnabled: false,
        captcha: '',
        element_id: 'signup-button',
        parent_id: 'Sign Up Page'
      });

      const zoneinfo = Intl.DateTimeFormat().resolvedOptions().timeZone;

      expect(signUp).toHaveBeenCalledWith({
        username: 'testuser',
        password: 'password123',
        options: {
          autoSignIn: true,
          clientMetadata: {
            bypassCaptcha: 'true'
          },
          userAttributes: {
            email: 'testuser',
            locale: 'en-US',
            zoneinfo
          },
          validationData: {
            captcha: ''
          }
        }
      });
      expect(trackSignup).toHaveBeenCalledWith('testuser', {
        element_id: 'signup-button',
        parent_id: 'Sign Up Page'
      });
      expect(window.location.pathname).toBe('/dashboard');
    });
    it('should reset the authentication state', () => {
      authStore.store.setState(() => ({
        session: { user: { name: 'John Doe' } },
        credentials: { identityId: 'abc123' }
      }));
      authStore.set.reset();
      expect(authStore.get.session()).toBeNull();
      expect(authStore.get.credentials()).toBeNull();
    });

    it('should handle signIn action successfully', async () => {
      (signIn as jest.Mock).mockResolvedValue({ error: null });
      (jsCookie.get as jest.Mock).mockReturnValue('/dashboard');

      await authStore.set.signIn(
        { username: 'test', password: 'password' },
        false
      );

      expect(signIn).toHaveBeenCalledWith('credentials', {
        username: 'test',
        password: 'password',
        redirect: false
      });
      expect(window.location.pathname).toBe('/dashboard');
    });

    it('should handle signIn action with error', async () => {
      (signIn as jest.Mock).mockResolvedValue({ error: 'Error' });

      await expect(
        authStore.set.signIn({ username: 'test', password: 'password' })
      ).rejects.toThrow('login failed');
    });

    it('should handle signOut action', async () => {
      (signOut as jest.Mock).mockResolvedValue({});

      await authStore.set.signOut();

      expect(signOut).toHaveBeenCalledWith({ redirect: false });
      expect(analytics.track).toHaveBeenCalledWith('Sign Out');
      expect(analytics.reset).toHaveBeenCalledWith(true);
      expect(authStore.get.session()).toBeNull();
      expect(authStore.get.credentials()).toBeNull();
      expect(journalStore.set.reset).toHaveBeenCalled();
      expect(playerStore.set.reset).toHaveBeenCalled();
      expect(window.location.pathname).toBe('/sign-in');
    });

    it('should handle signUp action failure', async () => {
      (signUp as jest.Mock).mockResolvedValue({
        nextStep: { signUpStep: 'NOT_COMPLETE' }
      });

      await expect(
        authStore.set.signUp({
          username: 'testuser',
          password: 'password123',
          locale: 'en-US',
          isRecaptchaEnabled: false,
          captcha: '',
          element_id: 'signup-button',
          parent_id: 'Sign Up Page'
        })
      ).rejects.toThrow('signup failed');
    });
  });
});
