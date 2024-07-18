import React from 'react';
import { render, screen, waitFor, within } from '@/jest/test-utils';
import userEvent from '@testing-library/user-event';
import { ProfileForm } from './profile-form';
import { useUpdateUserProfile } from '@/api/user-profile/update';
import { useGraphqlClient } from '@/utils/amplify-utils-client';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import english from '~/locales/en.json';

// Mock the dependencies
jest.mock('@/api/user-profile/update');
jest.mock('@/utils/amplify-utils-client');
jest.mock('next-auth/react');
jest.mock('next/navigation');

describe('ProfileForm', () => {
  it('updates user display name after form submission', async () => {
    // Set up user event
    const user = userEvent.setup();

    // Mock the necessary functions and hooks
    const mockUpdateUserProfile = jest.fn();
    (useUpdateUserProfile as jest.Mock).mockReturnValue({
      mutateAsync: mockUpdateUserProfile
    });

    const mockGraphqlClient = {
      mutations: {
        updateCognitoUser: jest.fn().mockResolvedValue({ data: {} })
      }
    };
    (useGraphqlClient as jest.Mock).mockReturnValue(mockGraphqlClient);

    const mockUpdateSession = jest.fn();
    (useSession as jest.Mock).mockReturnValue({
      update: mockUpdateSession
    });

    const mockPush = jest.fn();
    (useRouter as jest.Mock).mockReturnValue({
      push: mockPush
    });

    // Render the component
    render(<ProfileForm />, { catalog: english });

    // Fill out the form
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

    // Submit the form
    await user.click(screen.getByTestId('complete-profile-button'));

    // Wait for the async operations to complete
    await waitFor(() => {
      // Assert that updateUserProfile was called with the correct display name
      expect(mockUpdateUserProfile).toHaveBeenCalledWith({
        displayName: 'John Doe'
      });
    });

    // Additional assertions
    expect(mockUpdateSession).toHaveBeenCalled();
    expect(mockPush).toHaveBeenCalledWith('/');
  });
});
