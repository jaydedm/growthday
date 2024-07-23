import React, { useRef } from 'react';
import { render, screen, waitFor, testQueryClient } from '@/jest/test-utils';
import { UserProfileCover, UserProfileCoverRef } from './user-profile-cover';
import english from '~/locales/en.json';
import { UserProfileCoverProps } from '@/app/[lang]/(shell)/profile/components/user-profile/user-profile-cover';
import { getUrl, remove } from '@aws-amplify/storage';
import { useGetCurrentUserProfile } from '@/app/[lang]/(shell)/profile/api/user-profile/read/client';
import { authStore } from '@/stores/auth-store';
import { User } from '@/types';
import { useGraphqlClient } from '@/utils/amplify-utils-client';
import userEvent from '@testing-library/user-event';
import { UploadResizeImageProps } from '@/components/image-resize/upload-resize-image';
import { ImageUploadProps } from '@/components/image-upload-list/image-upload-item';
import { act } from '@testing-library/react';

jest.mock('@aws-amplify/storage', () => ({
  getUrl: jest.fn(),
  remove: jest.fn()
}));

// Mock image file
const mockTemporaryImageFile = {
  id: 'test-id',
  url: 'https://example.com/test-url.jpg',
  width: 100,
  height: 100,
  size: 1000,
  file: new File([''], 'test.jpg', { type: 'image/jpeg' })
};
const mockStartUpload = jest.fn();
jest.mock('@/components/image-resize/upload-resize-image', () => ({
  UploadResizeImage: ({
    children,
    onImageSelected
  }: UploadResizeImageProps) => {
    const upload = jest.fn(() => onImageSelected?.(mockTemporaryImageFile));

    mockStartUpload.mockImplementation(upload);
    return (
      <>
        {children({
          upload
        })}
      </>
    );
  }
}));

const mockHandleUpload = jest.fn();
const mockHandleUploadError = jest.fn();
jest.mock('@/components/image-upload-list/image-upload-item', () => ({
  ImageUpload: ({ children, onUpload, onUploadError }: ImageUploadProps) => {
    mockHandleUpload.mockImplementation(() => {
      onUpload?.('mock-image-id', {
        height: 100,
        width: 400,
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

describe('UserProfileCover', () => {
  function renderUI(props: Pick<UserProfileCoverProps, 'isOwner'>) {
    const TestWrapper = ({ isOwner }: typeof props) => {
      const { data: profile } = useGetCurrentUserProfile();

      const coverRef = useRef<UserProfileCoverRef>(null);

      const handleEdit = () => {
        if (coverRef.current) {
          coverRef.current.edit();
        }
      };

      if (!profile) {
        return null;
      }

      return (
        <>
          <button onClick={handleEdit}>Edit Cover</button>
          <UserProfileCover
            ref={coverRef}
            profile={profile}
            isOwner={isOwner}
          />
        </>
      );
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

  it('renders a non-editable cover image for non-owners', async () => {
    const mockProfile = {
      displayName: 'John Doe',
      cover: {
        s3Key: 'test-key'
      }
    };

    // Mock the getUrl function to return a URL
    (getUrl as jest.Mock).mockResolvedValue({
      url: { href: 'https://example.com/cover.jpg' }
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

    // Wait for the cover image to be rendered with the correct src
    await waitFor(() => {
      const coverImage = screen.getByAltText('Cover Image');
      expect(coverImage).toBeInTheDocument();
      expect(coverImage).toHaveAttribute(
        'src',
        // Nextjs image
        expect.stringMatching(
          encodeURIComponent('https://example.com/cover.jpg')
        )
      );
    });

    // Check if the cover is not editable (no button for editing)
    expect(screen.queryByText('Upload Image')).not.toBeInTheDocument();
  });

  it('allows owner to upload a cover image when none exists', async () => {
    const user = userEvent.setup();
    const mockProfile = {
      displayName: 'John Doe',
      cover: null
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

    // Check for fallback image
    const fallbackCover = await screen.findByAltText('Cover Image');
    expect(fallbackCover).toHaveStyle({ filter: 'grayscale(1)', opacity: 0.3 });

    // Trigger upload process
    const uploadButton = screen.getByRole('button', { name: 'Edit Cover' });
    await user.click(uploadButton);

    // Verify temporary new image is displayed
    await waitFor(() => {
      const temporaryCover = screen.getByAltText('Cover Image');
      expect(temporaryCover).toHaveAttribute(
        'src',
        expect.stringMatching(
          encodeURIComponent('https://example.com/test-url.jpg')
        )
      );
    });

    // Mock the new image URL
    (getUrl as jest.Mock).mockResolvedValue({
      url: { href: 'https://example.com/new-cover.jpg' }
    });

    // Trigger upload
    act(() => {
      mockHandleUpload();
    });

    // Verify GraphQL mutation was called
    await waitFor(() =>
      expect(useGraphqlClient().models.UserProfile.update).toHaveBeenCalledWith(
        expect.objectContaining({
          cover: {
            height: 100,
            width: 400,
            s3Key: 'new-test-key'
          }
        })
      )
    );

    // Verify new image is displayed
    await waitFor(() => {
      const updatedCover = screen.getByAltText('Cover Image');
      expect(updatedCover).toHaveAttribute(
        'src',
        expect.stringMatching(
          encodeURIComponent('https://example.com/new-cover.jpg')
        )
      );
    });
  });

  it('allows owner to replace existing cover image', async () => {
    const user = userEvent.setup();
    const mockExistingProfile = {
      displayName: 'John Doe',
      cover: {
        s3Key: 'existing-test-key',
        width: 800,
        height: 200
      }
    };

    (useGraphqlClient().models.UserProfile.get as jest.Mock).mockResolvedValue({
      data: mockExistingProfile,
      errors: null
    });

    (getUrl as jest.Mock).mockResolvedValue({
      url: { href: 'https://example.com/existing-cover.jpg' }
    });

    renderUI({
      isOwner: true
    });

    await waitFor(() => {
      expect(testQueryClient.isFetching()).toBe(0);
    });

    // Verify existing cover image is displayed
    const existingCover = await screen.findByAltText('Cover Image');
    expect(existingCover).toHaveAttribute(
      'src',
      expect.stringMatching(
        encodeURIComponent('https://example.com/existing-cover.jpg')
      )
    );

    // Click the edit button
    const editButton = screen.getByText('Edit Cover');
    await user.click(editButton);

    // The edit dialog should now be opened
    const uploadButton = await screen.findByText(/Upload image/i);
    expect(uploadButton).toBeInTheDocument();

    // Click upload button in the dialog
    await user.click(uploadButton);

    // Verify temporary new image is displayed
    await waitFor(() => {
      const temporaryCover = screen.getByAltText('Cover Image');
      expect(temporaryCover).toHaveAttribute(
        'src',
        expect.stringMatching(
          encodeURIComponent('https://example.com/test-url.jpg')
        )
      );
    });

    // Mock the new image URL
    (getUrl as jest.Mock).mockResolvedValue({
      url: { href: 'https://example.com/new-cover.jpg' }
    });

    // Trigger upload
    act(() => {
      mockHandleUpload();
    });

    // Verify GraphQL mutation was called
    await waitFor(() =>
      expect(useGraphqlClient().models.UserProfile.update).toHaveBeenCalledWith(
        expect.objectContaining({
          cover: {
            height: 100,
            width: 400,
            s3Key: 'new-test-key'
          }
        })
      )
    );

    // Verify new image is displayed
    await waitFor(() => {
      const updatedCover = screen.getByAltText('Cover Image');
      expect(updatedCover).toHaveAttribute(
        'src',
        expect.stringMatching(
          encodeURIComponent('https://example.com/new-cover.jpg')
        )
      );
    });

    // Verify old S3 key was removed
    expect(remove).toHaveBeenCalledWith({ path: 'existing-test-key' });
  });

  it('allows owner to remove existing cover image', async () => {
    const user = userEvent.setup();
    const mockExistingProfile = {
      displayName: 'John Doe',
      cover: {
        s3Key: 'existing-test-key',
        width: 800,
        height: 200
      }
    };

    (useGraphqlClient().models.UserProfile.get as jest.Mock).mockResolvedValue({
      data: mockExistingProfile,
      errors: null
    });

    (getUrl as jest.Mock).mockResolvedValue({
      url: { href: 'https://example.com/existing-cover.jpg' }
    });

    renderUI({
      isOwner: true
    });

    await waitFor(() => {
      expect(testQueryClient.isFetching()).toBe(0);
    });

    // Verify existing cover image is displayed
    const existingCover = await screen.findByAltText('Cover Image');
    expect(existingCover).toHaveAttribute(
      'src',
      expect.stringMatching(
        encodeURIComponent('https://example.com/existing-cover.jpg')
      )
    );

    // Click the edit button
    const editButton = screen.getByText('Edit Cover');
    await user.click(editButton);

    // The edit dialog should now be opened
    const removeButton = await screen.findByText(/Remove/i);
    expect(removeButton).toBeInTheDocument();

    // Click remove button in the dialog
    await user.click(removeButton);

    // Verify GraphQL mutation was called to remove the cover
    await waitFor(() =>
      expect(useGraphqlClient().models.UserProfile.update).toHaveBeenCalledWith(
        expect.objectContaining({
          cover: null
        })
      )
    );

    // Verify old S3 key was removed
    expect(remove).toHaveBeenCalledWith({ path: 'existing-test-key' });

    // Verify fallback image is displayed
    await waitFor(() => {
      const fallbackCover = screen.getByAltText('Cover Image');
      expect(fallbackCover).toHaveStyle({
        filter: 'grayscale(1)',
        opacity: 0.3
      });
    });
  });
});
