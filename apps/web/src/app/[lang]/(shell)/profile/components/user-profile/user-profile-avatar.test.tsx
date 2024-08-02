import React from 'react';
import { render, screen, testQueryClient, waitFor } from '@/jest/test-utils';
import { UserProfileAvatar } from './user-profile-avatar';
import english from '~/locales/en.json';
import { UserProfileAvatarProps } from '@/app/[lang]/(shell)/profile/components/user-profile/user-profile-avatar';
import { getUrl, remove } from '@aws-amplify/storage';
import { UploadResizeImageProps } from '@/components/image-resize/upload-resize-image';
import { ImageUploadProps } from '@/components/image-upload-list/image-upload-item';
import userEvent from '@testing-library/user-event';
import { useGetCurrentUserProfile } from '@/app/[lang]/(shell)/profile/api/user-profile/read/client';
import { useGraphqlClient } from '@/utils/amplify-utils-client';
import { authStore } from '@/stores/auth-store';
import { User } from '@/types';
import { act } from '@testing-library/react';
import { snackbarStore } from '@/stores/snackbar-store';

jest.mock('@aws-amplify/storage', () => ({
  getUrl: jest.fn()
}));

// Mock dependencies
jest.mock('@aws-amplify/storage', () => ({
  getUrl: jest.fn(),
  remove: jest.fn()
}));

// Mock image file
const mockTemporaryImageFile = {
  id: 'test-id',
  url: 'test-url',
  width: 100,
  height: 100,
  size: 1000,
  file: new File([''], 'test.jpg', { type: 'image/jpeg' })
};
jest.mock('@/components/image-resize/upload-resize-image', () => ({
  UploadResizeImage: ({
    children,
    onImageSelected
  }: UploadResizeImageProps) => (
    <>
      {children(
        () =>
          ({
            onClick: jest.fn(() => onImageSelected?.(mockTemporaryImageFile))
          }) as any
      )}
    </>
  )
}));

const mockHandleUpload = jest.fn();
const mockHandleUploadError = jest.fn();
jest.mock('@/components/image-upload-list/image-upload-item', () => ({
  ImageUpload: ({ children, onUpload, onUploadError }: ImageUploadProps) => {
    mockHandleUpload.mockImplementation(() => {
      onUpload?.('mock-image-id', {
        height: 100,
        width: 100,
        s3Key: 'new-test-key'
      });
    });

    mockHandleUploadError.mockImplementation(() => {
      onUploadError?.();
    });

    return (
      <div>
        {children({
          remove: jest.fn(),
          retry: jest.fn(),
          uploadTask: null,
          progress: 100
        })}
      </div>
    );
  }
}));

jest.mock('@/utils/amplify-utils-client', () => {
  const mockUpdate = jest.fn().mockResolvedValue({ data: {}, errors: null });
  const mockGet = jest.fn().mockResolvedValue({ data: {}, errors: null });
  return {
    useGraphqlClient: () => ({
      models: {
        UserProfile: {
          update: mockUpdate,
          get: mockGet
        }
      }
    })
  };
});

describe('UserProfileAvatar', () => {
  function renderUI(props: Pick<UserProfileAvatarProps, 'isOwner'>) {
    const TestWrapper = ({ isOwner }: typeof props) => {
      const { data: profile } = useGetCurrentUserProfile();

      if (!profile) {
        return null;
      }

      return <UserProfileAvatar profile={profile} isOwner={isOwner} />;
    };
    return render(<TestWrapper {...props} />, { catalog: english });
  }

  beforeEach(() => {
    jest.clearAllMocks();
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

  afterEach(() => {
    testQueryClient.clear();
  });

  it('renders a non-editable avatar for non-owners', async () => {
    const mockProfile = {
      displayName: 'John Doe',
      profileImage: {
        s3Key: 'test-key'
      }
    };

    // Mock the getUrl function to return a URL
    (getUrl as jest.Mock).mockResolvedValue({
      url: { href: 'https://example.com/image.jpg' }
    });

    (useGraphqlClient().models.UserProfile.get as jest.Mock).mockResolvedValue({
      data: mockProfile,
      errors: null
    });

    renderUI({
      isOwner: false
    });

    await waitFor(() => {
      expect(testQueryClient.isFetching()).toBe(0);
    });

    // Wait for the avatar to be rendered with the correct src
    await waitFor(() => {
      const avatar = screen.getByRole('img', { name: 'John Doe' });
      expect(avatar).toBeInTheDocument();
      expect(avatar).toHaveAttribute('src', 'https://example.com/image.jpg');
    });

    // Check if the avatar is not editable (no button for editing)
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('allows owner to upload a profile picture when none exists', async () => {
    const user = userEvent.setup();
    const mockProfile = {
      displayName: 'John Doe',
      profileImage: null
    };

    (useGraphqlClient().models.UserProfile.get as jest.Mock).mockResolvedValue({
      data: mockProfile,
      errors: null
    });

    renderUI({
      isOwner: true
    });

    await waitFor(() => {
      expect(testQueryClient.isFetching()).toBe(0);
    });

    // Check for upload placeholder
    const uploadPlaceholder = screen.getByRole('button');
    expect(uploadPlaceholder).toBeInTheDocument();

    // Click the upload button
    await user.click(uploadPlaceholder);

    // Wait for the avatar to update
    await waitFor(() => {
      const updatedAvatar = screen.getByAltText(/Edit profile picture/i);
      expect(updatedAvatar).toBeInTheDocument();
      expect(updatedAvatar).toHaveAttribute('src', 'test-url');
      // expect(screen.getByRole('progressbar')).toBeVisible();
    });

    (useGraphqlClient().models.UserProfile.get as jest.Mock).mockResolvedValue({
      data: { ...mockProfile, profileImage: { s3Key: 'new-test-key' } },
      errors: null
    });

    (getUrl as jest.Mock).mockResolvedValue({
      url: { href: 'https://example.com/new-image.jpg' }
    });

    // Trigger upload
    act(() => {
      mockHandleUpload();
    });

    await waitFor(() =>
      expect(useGraphqlClient().models.UserProfile.update).toHaveBeenCalledWith(
        expect.objectContaining({
          profileImage: {
            height: 100,
            width: 100,
            s3Key: 'new-test-key'
          }
        })
      )
    );

    // Wait for the avatar to update
    await waitFor(() => {
      const updatedAvatar = screen.getByRole('img', {
        name: /Edit profile picture/i
      });
      expect(updatedAvatar).toBeInTheDocument();
      expect(updatedAvatar).toHaveAttribute(
        'src',
        'https://example.com/new-image.jpg'
      );
    });
  });

  it('handles error during profile picture upload', async () => {
    const user = userEvent.setup();
    const mockProfile = {
      displayName: 'John Doe',
      profileImage: null
    };

    (useGraphqlClient().models.UserProfile.get as jest.Mock).mockResolvedValue({
      data: mockProfile,
      errors: null
    });

    renderUI({
      isOwner: true
    });

    await waitFor(() => {
      expect(testQueryClient.isFetching()).toBe(0);
    });

    const uploadPlaceholder = screen.getByRole('button');
    await user.click(uploadPlaceholder);

    await waitFor(() => {
      const temporaryAvatar = screen.getByAltText(/Edit profile picture/i);
      expect(temporaryAvatar).toBeInTheDocument();
      expect(temporaryAvatar).toHaveAttribute('src', 'test-url');
    });

    // Trigger upload error
    act(() => {
      mockHandleUploadError();
    });

    expect(
      await screen.findByText('Failed to upload image. Please try again later!')
    ).toBeVisible();

    // Check if it goes back to the previous state
    expect(screen.queryByAltText(/Edit profile picture/i)).toBeNull();
    // Verify that the GraphQL update was not called
    expect(useGraphqlClient().models.UserProfile.update).not.toHaveBeenCalled();
  });

  it('allows owner to replace existing profile picture', async () => {
    const user = userEvent.setup();
    const mockExistingProfile = {
      displayName: 'John Doe',
      profileImage: {
        s3Key: 'existing-test-key',
        width: 200,
        height: 200
      }
    };

    (useGraphqlClient().models.UserProfile.get as jest.Mock).mockResolvedValue({
      data: mockExistingProfile,
      errors: null
    });

    (getUrl as jest.Mock).mockResolvedValue({
      url: { href: 'https://example.com/existing-image.jpg' }
    });

    renderUI({
      isOwner: true
    });

    await waitFor(() => {
      expect(testQueryClient.isFetching()).toBe(0);
    });

    // Verify existing image is displayed
    const existingAvatar = await screen.findByRole('img', {
      name: /Edit profile picture/i
    });
    expect(existingAvatar).toHaveAttribute(
      'src',
      'https://example.com/existing-image.jpg'
    );

    // Trigger edit process
    await user.click(existingAvatar);

    // Simulate selecting a new image
    const uploadButton = await screen.findByText(/Upload image/i);
    await user.click(uploadButton);

    // Verify temporary new image is displayed
    await waitFor(() => {
      const temporaryAvatar = screen.getByAltText(/Edit profile picture/i);
      expect(temporaryAvatar).toHaveAttribute('src', 'test-url');
    });

    // Mock the new image URL
    (getUrl as jest.Mock).mockResolvedValue({
      url: { href: 'https://example.com/new-image.jpg' }
    });

    // Trigger upload
    act(() => {
      mockHandleUpload();
    });

    // Verify GraphQL mutation was called
    await waitFor(() =>
      expect(useGraphqlClient().models.UserProfile.update).toHaveBeenCalledWith(
        expect.objectContaining({
          profileImage: {
            height: 100,
            width: 100,
            s3Key: 'new-test-key'
          }
        })
      )
    );

    // Verify new image is displayed
    await waitFor(() => {
      const updatedAvatar = screen.getByRole('img', {
        name: /Edit profile picture/i
      });
      expect(updatedAvatar).toHaveAttribute(
        'src',
        'https://example.com/new-image.jpg'
      );
    });

    // Verify old S3 key was removed
    expect(remove).toHaveBeenCalledWith({ path: 'existing-test-key' });
  });

  it('allows owner to remove existing profile picture', async () => {
    const user = userEvent.setup();
    const mockExistingProfile = {
      displayName: 'John Doe',
      profileImage: {
        s3Key: 'existing-test-key',
        width: 200,
        height: 200
      }
    };

    (useGraphqlClient().models.UserProfile.get as jest.Mock).mockResolvedValue({
      data: mockExistingProfile,
      errors: null
    });

    (getUrl as jest.Mock).mockResolvedValue({
      url: { href: 'https://example.com/existing-image.jpg' }
    });

    renderUI({
      isOwner: true
    });

    await waitFor(() => {
      expect(testQueryClient.isFetching()).toBe(0);
    });

    // Verify existing image is displayed
    const existingAvatar = await screen.findByRole('img', {
      name: /Edit profile picture/i
    });
    expect(existingAvatar).toHaveAttribute(
      'src',
      'https://example.com/existing-image.jpg'
    );

    // Trigger edit process
    await user.click(existingAvatar);

    // Click remove button
    const removeButton = await screen.findByText(/Remove/i);
    await user.click(removeButton);

    // Verify GraphQL mutation was called to remove the profile image
    await waitFor(() =>
      expect(useGraphqlClient().models.UserProfile.update).toHaveBeenCalledWith(
        expect.objectContaining({
          profileImage: null
        })
      )
    );

    // Verify old S3 key was removed
    expect(remove).toHaveBeenCalledWith({ path: 'existing-test-key' });

    // Verify upload placeholder is displayed
    await waitFor(() => {
      const uploadPlaceholder = screen.getByRole('button');
      expect(uploadPlaceholder).toBeInTheDocument();
    });

    // Verify the image is no longer displayed
    expect(
      screen.queryByRole('img', { name: /Edit profile picture/i })
    ).not.toBeInTheDocument();
  });
});
