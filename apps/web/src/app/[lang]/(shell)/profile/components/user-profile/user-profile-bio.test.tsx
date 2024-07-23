import React from 'react';
import { render, screen, waitFor } from '@/jest/test-utils';
import userEvent from '@testing-library/user-event';
import { UserProfileBio } from './user-profile-bio';
import { useGraphqlClient } from '@/utils/amplify-utils-client';
import { authStore } from '@/stores/auth-store';
import { UserProfileSelectionSetResponse } from '@/app/[lang]/(shell)/profile/api/user-profile/read/query-options';
import english from '~/locales/en.json';

// Mock the GraphQL client and auth store
jest.mock('@/utils/amplify-utils-client');
jest.mock('@/stores/auth-store');

describe('UserProfileBio', () => {
  beforeEach(() => {
    // Mock the userId
    (authStore.useTracked.userId as jest.Mock).mockReturnValue('testUserId');

    // Mock the GraphQL client
    (useGraphqlClient as jest.Mock).mockReturnValue({
      models: {
        UserProfile: {
          update: jest.fn().mockResolvedValue({ data: {}, errors: null })
        }
      }
    });
  });

  it('allows editing and saving bio for profile owner', async () => {
    const user = userEvent.setup();
    const mockProfile = { bio: 'Initial bio' };

    render(
      <UserProfileBio
        profile={mockProfile as UserProfileSelectionSetResponse}
        isOwner={true}
      />,
      { catalog: english }
    );

    const bioInput = screen.getByPlaceholderText(
      'Write a public intro about yourself'
    );
    expect(bioInput).toHaveValue('Initial bio');

    await user.clear(bioInput);
    await user.type(bioInput, 'Updated bio');

    // Wait for the debounced update
    await waitFor(() => {
      expect(useGraphqlClient().models.UserProfile.update).toHaveBeenCalledWith(
        {
          owner: 'testUserId',
          bio: 'Updated bio'
        }
      );
    });

    // Debounce
    expect(useGraphqlClient().models.UserProfile.update).toHaveBeenCalledTimes(
      1
    );
  });

  it('validates bio length and shows error message', async () => {
    const user = userEvent.setup();
    const mockProfile = { bio: 'a'.repeat(500) };

    render(
      <UserProfileBio
        profile={mockProfile as UserProfileSelectionSetResponse}
        isOwner={true}
      />,
      { catalog: english }
    );

    const bioInput = screen.getByPlaceholderText(
      'Write a public intro about yourself'
    );

    await user.type(bioInput, 'a');

    await waitFor(() => {
      expect(
        screen.getByText(/Should be less than 500 characters/i)
      ).toBeInTheDocument();
      expect(bioInput).toHaveAccessibleDescription(
        /Should be less than 500 characters/i
      );
    });

    expect(useGraphqlClient().models.UserProfile.update).not.toHaveBeenCalled();
  });

  it('displays bio as text for non-owners', () => {
    const mockProfile = { bio: 'User bio' };

    render(
      <UserProfileBio
        profile={mockProfile as UserProfileSelectionSetResponse}
        isOwner={false}
      />,
      { catalog: english }
    );

    expect(screen.getByText('User bio')).toBeInTheDocument();
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
  });
});
