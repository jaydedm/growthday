import React from 'react';
import { render, screen, waitFor } from '@/jest/test-utils';
import userEvent from '@testing-library/user-event';
import { UserProfileEditNameDialog } from './user-profile-edit-name-dialog';
import { useGraphqlClient } from '@/utils/amplify-utils-client';
import english from '~/locales/en.json';
import { UserProfileSelectionSetResponse } from '@/app/[lang]/(shell)/profile/api/user-profile/read/query-options';
import { authStore } from '@/stores/auth-store';

jest.mock('@/utils/amplify-utils-client', () => ({
  useGraphqlClient: jest.fn()
}));
jest.mock('@/stores/auth-store');
jest.mock('@/stores/snackbar-store');

const mockProfile = { displayName: 'John Doe' };
const mockOnClose = jest.fn();

function renderUI() {
  render(
    <UserProfileEditNameDialog
      profile={mockProfile as UserProfileSelectionSetResponse}
      open={true}
      onClose={mockOnClose}
      closeDialog={mockOnClose}
    />,
    { catalog: english }
  );
}

describe('UserProfileEditNameDialog', () => {
  beforeEach(() => {
    (authStore.useTracked.userId as jest.Mock).mockReturnValue('testUserId');

    (useGraphqlClient as jest.Mock).mockReturnValue({
      models: {
        UserProfile: {
          update: jest.fn().mockResolvedValue({ data: {}, errors: null })
        }
      }
    });
  });

  it('renders the dialog when open is true', () => {
    renderUI();

    expect(screen.getByText('Edit name')).toBeInTheDocument();
    expect(screen.getByLabelText('Full name')).toHaveValue('John Doe');
    expect(screen.getByText('Submit')).toBeDisabled();
  });

  it('updates the name and closes the dialog on successful submission', async () => {
    const user = userEvent.setup();

    renderUI();

    const nameInput = screen.getByLabelText('Full name');
    await user.clear(nameInput);
    await user.type(nameInput, 'Jane Doe');

    const submitButton = screen.getByText('Submit');
    await user.click(submitButton);

    await waitFor(() => {
      expect(useGraphqlClient().models.UserProfile.update).toHaveBeenCalledWith(
        expect.objectContaining({
          displayName: 'Jane Doe'
        })
      );
      expect(mockOnClose).toHaveBeenCalled();
    });
  });

  it('shows validation error for empty name', async () => {
    const user = userEvent.setup();

    renderUI();

    const nameInput = screen.getByLabelText('Full name');
    await user.clear(nameInput);

    const submitButton = screen.getByText('Submit');
    await user.click(submitButton);

    expect(await screen.findByText('Required')).toBeInTheDocument();
    expect(nameInput).toHaveAccessibleDescription('Required');
    expect(useGraphqlClient().models.UserProfile.update).not.toHaveBeenCalled();
  });
});
