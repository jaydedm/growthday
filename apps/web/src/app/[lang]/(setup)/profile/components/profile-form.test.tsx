import { render, screen, waitFor, within } from '@/jest/test-utils';
import userEvent from '@testing-library/user-event';
import { ProfileForm } from './profile-form';
import { useSession } from 'next-auth/react';
import { useRouter } from '@/hooks/use-router';
import english from '@/locales/en.json';
import { authStore } from '@/stores/auth-store';
import { User } from '@/types';

const mockCompleteProfile = jest.fn().mockResolvedValue({
  data: {
    given_name: 'John',
    family_name: 'Doe',
    name: 'John Doe',
    phone_number: '+12345678900'
  }
});

jest.mock('@/libs/amplify/client', () => ({
  useGraphqlClient: () => ({
    mutations: {
      completeProfile: mockCompleteProfile
    }
  })
}));

jest.mock('next-auth/react');
jest.mock('@/hooks/use-router');

describe('ProfileForm', () => {
  beforeEach(() => {
    const user: User = {
      id: 'mock-user-id',
      sub: 'mock-user-userid',
      'cognito:username': 'mock-user-cognito-id',
      email: 'mock-user-email@mail.com',
      identities: [],
      name: 'Test User',
      zoneinfo: 'Asia/Kolkata'
    };
    authStore.set.session({ user, idToken: '', accessToken: '', expires: '' });
  });

  it('updates user display name after form submission', async () => {
    const user = userEvent.setup();

    const mockUpdateSession = jest.fn();
    (useSession as jest.Mock).mockReturnValue({
      update: mockUpdateSession
    });

    const mockRefresh = jest.fn();
    const mockReplace = jest.fn();
    (useRouter as jest.Mock).mockReturnValue({
      replace: mockReplace,
      refresh: mockRefresh
    });

    render(<ProfileForm />, { catalog: english });

    await user.type(
      within(screen.getByTestId('first-name-input')).getByRole('textbox'),
      'John'
    );
    await user.type(
      within(screen.getByTestId('last-name-input')).getByRole('textbox'),
      'Doe'
    );
    await user.type(
      within(screen.getByTestId('password-input')).getByDisplayValue(''),
      'Password123!'
    );
    await user.type(
      within(screen.getByTestId('phone-number-input')).getByRole('textbox'),
      '+12345678900'
    );

    await user.click(screen.getByTestId('complete-profile-button'));

    await waitFor(() => {
      expect(mockCompleteProfile).toHaveBeenCalledWith({
        given_name: 'John',
        family_name: 'Doe',
        phone_number: '+12345678900',
        password: 'Password123!'
      });

      expect(mockUpdateSession).toHaveBeenCalledWith({
        given_name: 'John',
        family_name: 'Doe',
        name: 'John Doe',
        phone_number: '+12345678900',
        'custom:profile_completed': 'true'
      });
    });

    expect(mockRefresh).toHaveBeenCalled();
    await new Promise((resolve) => setTimeout(resolve, 100));
    expect(mockReplace).toHaveBeenCalledWith('/');
  });
});
