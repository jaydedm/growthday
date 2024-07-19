import React from 'react';
import { render, screen, waitFor, within } from '@/jest/test-utils';
import userEvent from '@testing-library/user-event';
import { ProfileForm } from './profile-form';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import english from '~/locales/en.json';
import { authStore } from '@/stores/auth-store';
import { User } from '@/types';

const mockUpdateCognitoUser = jest.fn().mockResolvedValue({ data: {} });
const mockUpdateUserProfile = jest
  .fn()
  .mockResolvedValue({ data: {}, errors: null });

jest.mock('@/utils/amplify-utils-client', () => ({
  useGraphqlClient: () => ({
    mutations: {
      updateCognitoUser: mockUpdateCognitoUser
    },
    models: {
      UserProfile: {
        update: mockUpdateUserProfile
      }
    }
  })
}));

jest.mock('next-auth/react');
jest.mock('next/navigation');

describe('ProfileForm', () => {
  beforeEach(() => {
    const user: User = {
      id: 'mock-user-id',
      sub: 'mock-user-userid',
      'cognito:username': 'mock-user-cognito-id',
      email: 'mock-user-email@mail.com',
      identities: [],
      name: 'Test User',
      zoneinfo: 'America/New_York'
    };
    authStore.set.session({ user, idToken: '', expires: '', accessToken: '' });
  });

  it('updates user display name after form submission', async () => {
    const user = userEvent.setup();

    const mockUpdateSession = jest.fn();
    (useSession as jest.Mock).mockReturnValue({
      update: mockUpdateSession
    });

    const mockPush = jest.fn();
    (useRouter as jest.Mock).mockReturnValue({
      push: mockPush
    });

    render(<ProfileForm />, { catalog: english });

    await user.type(
      within(screen.getByTestId('name-input')).getByRole('textbox'),
      'John Doe'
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
      expect(mockUpdateCognitoUser).toHaveBeenCalledWith({
        phoneNumber: '+12345678900',
        name: 'John Doe',
        password: 'Password123!'
      });

      expect(mockUpdateUserProfile).toHaveBeenCalledWith(
        expect.objectContaining({
          displayName: 'John Doe'
        })
      );

      expect(mockUpdateSession).toHaveBeenCalledWith({
        phone_number: '+12345678900',
        name: 'John Doe',
        phone_number_verified: true
      });
    });

    expect(mockPush).toHaveBeenCalledWith('/');
  });
});
