import React from 'react';
import { render, screen, testQueryClient, waitFor } from '@/jest/test-utils';
import { UserProfileSocialLinks } from './user-profile-social-links';
import english from '@/locales/en.json';
import { UserProfileSelectionSetResponse } from '../api/user-profile/read/query-options';
import userEvent from '@testing-library/user-event';
import { authStore } from '@/stores/auth-store';
import { useGraphqlClient } from '@/libs/amplify/client';
import { User } from '@/types';

jest.mock('@/libs/amplify/client', () => ({
  useGraphqlClient: jest.fn()
}));

jest.mock('@/hooks/use-router', () => ({
  useRouter: jest.fn()
}));

describe('UserProfileSocialLinks', () => {
  beforeEach(() => {
    jest.clearAllMocks();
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

  afterEach(() => {
    testQueryClient.clear();
  });

  it('renders only existing links for non-owners', () => {
    const mockProfile = {
      socialMediaLinks: {
        linkedin: 'testuser',
        instagram: 'instauser',
        x: null,
        facebook: 'fbuser',
        website: 'https://example.com'
      }
    } as UserProfileSelectionSetResponse;

    render(<UserProfileSocialLinks profile={mockProfile} isOwner={false} />, {
      catalog: english
    });

    // Check for existing links
    expect(screen.getByText('testuser')).toBeInTheDocument();
    expect(screen.getByText('instauser')).toBeInTheDocument();
    expect(screen.getByText('fbuser')).toBeInTheDocument();
    expect(screen.getByText('https://example.com')).toBeInTheDocument();

    // Check that X (Twitter) link is not rendered
    expect(screen.queryByText('Add X')).not.toBeInTheDocument();

    // Verify that links will redirect users
    const buttons = screen.getAllByRole('link');
    buttons.forEach((button) => {
      expect(button).toHaveAttribute('href');
    });
  });

  it('renders links with correct href attributes', () => {
    const mockProfile = {
      socialMediaLinks: {
        linkedin: 'linkedinuser',
        instagram: 'instauser',
        x: 'xuser',
        facebook: 'fbuser',
        website: 'https://example.com'
      }
    } as UserProfileSelectionSetResponse;

    render(<UserProfileSocialLinks profile={mockProfile} isOwner={false} />, {
      catalog: english
    });

    const linkedinLink = screen.getByText('linkedinuser');
    expect(linkedinLink).toHaveAttribute(
      'href',
      'https://www.linkedin.com/in/linkedinuser'
    );

    const instagramLink = screen.getByText('instauser');
    expect(instagramLink).toHaveAttribute(
      'href',
      'https://www.instagram.com/instauser'
    );

    const xLink = screen.getByText('xuser');
    expect(xLink).toHaveAttribute('href', 'https://www.x.com/xuser');

    const facebookLink = screen.getByText('fbuser');
    expect(facebookLink).toHaveAttribute(
      'href',
      'https://www.facebook.com/fbuser'
    );

    const websiteLink = screen.getByText('https://example.com');
    expect(websiteLink).toHaveAttribute('href', 'https://example.com/');
  });

  it('renders edit options for owners', () => {
    const mockProfile = {
      socialMediaLinks: {
        linkedin: 'linkedinuser',
        instagram: null,
        x: null,
        facebook: 'fbuser',
        website: null
      }
    } as UserProfileSelectionSetResponse;

    render(<UserProfileSocialLinks profile={mockProfile} isOwner={true} />, {
      catalog: english
    });

    // Check existing links are displayed
    expect(screen.getByText('linkedinuser')).toBeInTheDocument();
    expect(screen.getByText('fbuser')).toBeInTheDocument();

    // Check "Add" buttons are displayed for missing links
    expect(screen.getByText('Add Instagram')).toBeInTheDocument();
    expect(screen.getByText('Add X')).toBeInTheDocument();
    expect(screen.getByText('Add Website')).toBeInTheDocument();

    // Ensure all buttons are clickable for owners
    const buttons = screen.getAllByRole('link');
    buttons.forEach((button) => {
      expect(button).not.toBeDisabled();
    });
  });

  it('opens edit dialog when owner clicks on a link', async () => {
    const user = userEvent.setup();
    const mockProfile = {
      socialMediaLinks: {
        linkedin: 'linkedinuser',
        instagram: null,
        x: null,
        facebook: null,
        website: null
      }
    } as UserProfileSelectionSetResponse;

    render(<UserProfileSocialLinks profile={mockProfile} isOwner={true} />, {
      catalog: english
    });

    // Click on existing LinkedIn link
    await user.click(screen.getByText('linkedinuser'));

    // Check if edit dialog opens
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByRole('textbox')).toHaveValue('linkedinuser');
    await user.click(screen.getByRole('button', { name: 'Cancel' }));

    // Click on "Add Instagram" button
    await user.click(screen.getByText('Add Instagram'));

    // Check if edit dialog opens for Instagram
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByRole('textbox')).toHaveValue('');
  });

  it('allows owner to update a social media link', async () => {
    const user = userEvent.setup();
    const mockUpdate = jest.fn().mockResolvedValue({ data: {}, errors: null });
    (useGraphqlClient as jest.Mock).mockReturnValue({
      models: {
        UserProfile: {
          update: mockUpdate
        }
      }
    });

    const mockProfile = {
      socialMediaLinks: {
        linkedin: 'oldlinkedinuser',
        instagram: null,
        x: null,
        facebook: null,
        website: null
      }
    } as UserProfileSelectionSetResponse;

    render(<UserProfileSocialLinks profile={mockProfile} isOwner={true} />, {
      catalog: english
    });

    // Click on existing LinkedIn link to open edit dialog
    await user.click(screen.getByText('oldlinkedinuser'));

    // Check if edit dialog opens
    const inputField = screen.getByRole('textbox');
    expect(inputField).toHaveValue('oldlinkedinuser');

    // Change the value
    await user.clear(inputField);
    await user.type(inputField, 'newlinkedinuser');

    // Submit the form
    const submitButton = screen.getByText('Submit');
    expect(submitButton).not.toBeDisabled();
    await user.click(submitButton);

    // Check if GraphQL update was called with correct arguments
    await waitFor(() => {
      expect(mockUpdate).toHaveBeenCalledWith({
        owner: 'mock-user-userid',
        socialMediaLinks: {
          linkedin: 'newlinkedinuser',
          instagram: null,
          x: null,
          facebook: null,
          website: null
        }
      });
    });

    // Check if the dialog is closed
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
  });
});
