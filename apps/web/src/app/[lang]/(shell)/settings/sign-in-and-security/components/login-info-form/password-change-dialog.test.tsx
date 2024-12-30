import { authStoreRef } from '@/stores/auth-store-provider';
import { User } from '@/types';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import { Session } from 'next-auth';
import { PasswordChangeDialog } from './password-change-dialog';
import { useSession } from 'next-auth/react';
import { render, testQueryClient } from '@/jest/test-utils';
import english from '@/locales/en.json';
import { updatePassword, UpdatePasswordInput } from '@aws-amplify/auth';
import { useRouter } from '@/hooks/use-router';

jest.mock('@/hooks/use-router', () => ({
  useRouter: jest.fn()
}));

jest.mock('@aws-amplify/auth', () => ({
  updatePassword: jest.fn()
}));

const user = {
  id: 'mock-user-id',
  sub: 'mock-user-userid',
  'cognito:username': 'mock-user-cognito-id',
  email: 'mock-user-email@mail.com',
  identities: [],
  name: 'Test User',
  zoneinfo: 'Asia/Kolkata'
};

const closeDialog = jest.fn();

function createSessionFromUser(inputUser: User): Session {
  return { user: inputUser, idToken: '', accessToken: '', expires: '' };
}

async function renderUI() {
  return render(
    <PasswordChangeDialog open={true} closeDialog={closeDialog} />,
    { catalog: english, session: createSessionFromUser(user) }
  );
}

describe('PasswordChangeDialog', () => {
  const mockReplace = jest.fn();
  const mockRefresh = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    (useRouter as jest.Mock).mockImplementation(() => ({
      replace: mockReplace,
      refresh: mockRefresh
    }));
    (useSession as jest.Mock).mockReturnValue({
      data: {
        idToken: 'mock-user-id-token',
        accessToken: 'mock-user-access-token',
        user
      },
      update: jest.fn((attributes: Partial<User>) => {
        authStoreRef.current?.set.session(
          createSessionFromUser({ ...user, ...attributes })
        );
      })
    });
    (updatePassword as jest.Mock).mockResolvedValue({});
  });

  afterEach(() => {
    jest.clearAllMocks();
    testQueryClient.clear();
  });

  test('renders the PasswordChangeDialog and submits form successfully', async () => {
    await renderUI();
    const user = userEvent.setup();

    // Fill in the form fields using userEvent
    await user.type(
      screen.getByLabelText('Current password *'),
      'OldPassword123!'
    );
    await user.type(screen.getByLabelText('New password *'), 'NewPassword123!');
    await user.type(
      screen.getByLabelText('Confirm password *'),
      'NewPassword123!'
    );

    // Submit the form
    await user.click(screen.getByRole('button', { name: 'Confirm' }));
    expect(await screen.findByText('Password updated!')).toBeVisible();

    const changePasswordCommand: UpdatePasswordInput = (
      updatePassword as jest.Mock
    ).mock.calls
      .at(-1)
      ?.at(-1);

    expect(changePasswordCommand).toMatchObject(
      expect.objectContaining({
        oldPassword: 'OldPassword123!',
        newPassword: 'NewPassword123!'
      })
    );

    expect(closeDialog).toHaveBeenCalled();
  });

  test('should show validation errors for empty fields', async () => {
    await renderUI();
    const user = userEvent.setup();

    // Touch the fields by focusing and blurring them to trigger validation
    const currentPasswordInput = screen.getByLabelText('Current password *');
    const newPasswordInput = screen.getByLabelText('New password *');
    const confirmPasswordInput = screen.getByLabelText('Confirm password *');

    await user.click(currentPasswordInput);
    await user.tab();
    await user.click(newPasswordInput);
    await user.tab();
    await user.click(confirmPasswordInput);
    await user.tab();

    // Try to click the submit button (which should still be disabled), so we skip directly to checking validation.
    const errorMessages = await screen.findAllByText('Required');

    expect(errorMessages).toHaveLength(3);
    expect(currentPasswordInput).toHaveAccessibleDescription('Required');
    expect(newPasswordInput).toHaveAccessibleDescription('Required');
    expect(confirmPasswordInput).toHaveAccessibleDescription('Required');
  });

  test('should show validation error for invalid password format', async () => {
    await renderUI();
    const user = userEvent.setup();

    // Fill in the form fields using userEvent
    await user.type(
      screen.getByLabelText('Current password *'),
      'OldPassword123!'
    );
    await user.type(screen.getByLabelText('New password *'), 'short');

    // Try to click the submit button (if not disabled), but we expect validation to show error without clicking submit
    const expectedMessage =
      'Choose a password with at least 8 characters. Choose a mixture of upper and lower case letters, numbers, and symbols.';
    const errorMessage = await screen.findByText(expectedMessage);

    expect(errorMessage).toBeVisible();
    expect(screen.getByLabelText('New password *')).toHaveAccessibleDescription(
      expectedMessage
    );
  });

  test('should show validation error for password mismatch', async () => {
    await renderUI();
    const user = userEvent.setup();

    // Fill in the form fields using userEvent
    await user.type(
      screen.getByLabelText('Current password *'),
      'OldPassword123!'
    );
    await user.type(screen.getByLabelText('New password *'), 'NewPassword123!');
    await user.type(
      screen.getByLabelText('Confirm password *'),
      'DifferentPassword123!'
    );

    // Try to click the submit button (if not disabled), but we expect validation to show error without clicking submit
    const errorMessage = await screen.findByText(
      `The passwords you entered don't match`
    );

    expect(errorMessage).toBeVisible();
    expect(
      screen.getByLabelText('Confirm password *')
    ).toHaveAccessibleDescription(`The passwords you entered don't match`);
  });
});
