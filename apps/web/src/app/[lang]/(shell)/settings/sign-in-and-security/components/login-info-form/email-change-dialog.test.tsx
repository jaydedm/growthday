import { authStoreRef } from '@/stores/auth-store-provider';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import { Session } from 'next-auth';
import { EmailChangeDialog } from './email-change-dialog';
import { useSession } from 'next-auth/react';
import { render, testQueryClient } from '@/jest/test-utils';
import { User } from '@/types';
import english from '@/locales/en.json';
import { confirmUserAttribute, updateUserAttributes } from '@aws-amplify/auth';
import { useRouter } from '@/hooks/use-router';

jest.mock('@/hooks/use-router', () => ({
  useRouter: jest.fn()
}));

jest.mock('@aws-amplify/auth', () => ({
  updateUserAttributes: jest.fn(),
  confirmUserAttribute: jest.fn()
}));

const currentEmail = 'test@example.com';

const user = {
  id: 'mock-user-id',
  sub: 'mock-user-id',
  'cognito:username': 'mock-user-cognito-id',
  email: currentEmail,
  identities: [],
  name: 'Test User',
  zoneinfo: 'Asia/Kolkata'
};

function createSessionFromUser(inputUser: User): Session {
  return { user: inputUser, idToken: '', accessToken: '', expires: '' };
}

const closeDialog = jest.fn();
async function renderUI() {
  return render(
    <EmailChangeDialog
      open={true}
      currentEmail={currentEmail}
      closeDialog={closeDialog}
    />,
    {
      catalog: english,
      session: createSessionFromUser(user)
    }
  );
}
describe('EmailChangeDialog', () => {
  const mockReplace = jest.fn();
  const mockRefresh = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    (useRouter as jest.Mock).mockImplementation(() => ({
      replace: mockReplace,
      refresh: mockRefresh
    }));
    (updateUserAttributes as jest.Mock).mockResolvedValue({});
    (confirmUserAttribute as jest.Mock).mockResolvedValue({});
    (useSession as jest.Mock).mockReturnValue({
      data: {
        idToken: 'mock-user-id-token',
        accessToken: 'mock-user-access-token'
      },
      update: jest.fn((attributes: Partial<User>) => {
        authStoreRef.current?.set.session(
          createSessionFromUser({ ...user, ...attributes })
        );
      })
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
    testQueryClient.clear();
  });

  test('should show validation errors for invalid email', async () => {
    const user = userEvent.setup();
    await renderUI();

    const emailInput = screen.getByLabelText('Email *');
    const continueButton = screen.getByRole('button', { name: 'Continue' });

    expect(emailInput).toHaveValue(currentEmail);
    expect(continueButton).toBeDisabled();

    // Touch the email input field to trigger validation
    await user.clear(emailInput);

    const errorMessage = await screen.findByText('Required');

    expect(errorMessage).toBeVisible();
    expect(emailInput).toHaveAccessibleDescription('Required');
  });

  test('should show validation errors for empty email', async () => {
    const user = userEvent.setup();
    await renderUI();

    const emailInput = screen.getByLabelText('Email *');
    const continueButton = screen.getByRole('button', { name: 'Continue' });

    expect(emailInput).toHaveValue(currentEmail);
    expect(continueButton).toBeDisabled();

    // Touch the email input field to trigger validation
    await user.clear(emailInput);
    await user.type(emailInput, 'abcdef');

    const errorMessage = await screen.findByText(
      'Should be a valid email address'
    );

    expect(errorMessage).toBeVisible();
    expect(emailInput).toHaveAccessibleDescription(
      'Should be a valid email address'
    );
  });

  test('should update email and show confirmation code screen', async () => {
    const user = userEvent.setup();
    await renderUI();

    const emailInput = screen.getByLabelText('Email *');
    const continueButton = screen.getByRole('button', { name: 'Continue' });

    // Enter a valid email address
    await user.clear(emailInput);
    await user.type(emailInput, 'validemail@example.com');

    // Submit the form
    await user.click(continueButton);

    // Check if the confirmation code screen is shown
    const confirmationCodeTitle = await screen.findByText(
      'Enter confirmation code'
    );
    expect(confirmationCodeTitle).toBeVisible();

    // Check if the update user attribute command was called with the correct input
    const updateCommand = (updateUserAttributes as jest.Mock).mock.calls
      .at(-1)
      ?.at(-1);

    expect(updateCommand).toMatchObject({
      userAttributes: expect.objectContaining({
        email: 'validemail@example.com'
      })
    });
  });

  test('should resend code on link click and show success message', async () => {
    const user = userEvent.setup();

    // Render the EmailChangeDialog component without the confirmation code screen initially
    await renderUI();

    const emailInput = screen.getByLabelText('Email *');
    const continueButton = screen.getByRole('button', { name: 'Continue' });

    // Enter a valid email address
    await user.clear(emailInput);
    await user.type(emailInput, 'validemail@example.com');

    // Submit the form to proceed to the confirmation code screen
    await user.click(continueButton);

    // Check if the confirmation code form is displayed
    const resendCodeLink = await screen.findByText('Resend code');

    // Click the resend code link
    await user.click(resendCodeLink);

    // Check if the success message is shown
    const successMessage = await screen.findByText('Code sent!');
    expect(successMessage).toBeVisible();

    // Check if the update attributes command has been called again
    const updateCommandMock = updateUserAttributes as jest.Mock;
    expect(updateCommandMock).toHaveBeenCalledTimes(2);
  });

  test('should validate code input as required and numeric', async () => {
    const user = userEvent.setup();
    await renderUI();

    const emailInput = screen.getByLabelText('Email *');
    const continueButton = screen.getByRole('button', { name: 'Continue' });

    // Enter a valid email address
    await user.clear(emailInput);
    await user.type(emailInput, 'validemail@example.com');

    // Submit the form to proceed to the confirmation code screen
    await user.click(continueButton);

    const confirmationCodeTitle = await screen.findByText(
      'Enter confirmation code'
    );
    expect(confirmationCodeTitle).toBeVisible();

    const codeInput = screen.getByLabelText('Confirmation code *');

    await user.type(codeInput, '123'); // Enter a numeric code
    await user.clear(codeInput);

    // Check if the 'Required' validation message appears
    let errorMessage = await screen.findByText('Required');
    expect(errorMessage).toBeVisible();
    expect(codeInput).toHaveAccessibleDescription('Required');

    // Enter a non-numeric value to trigger 'Invalid confirmation code' validation
    await user.clear(codeInput);
    await user.type(codeInput, 'abc');

    // Check if the 'Invalid confirmation code' validation message appears
    errorMessage = await screen.findByText('Invalid confirmation code');
    expect(errorMessage).toBeVisible();
    expect(codeInput).toHaveAccessibleDescription('Invalid confirmation code');
  });

  ///////////////////////////////////////////
  // SKIPPING DUE TO INTERMITTENT FAILURES //
  ///////////////////////////////////////////
  // Warning: validateDOMNesting(...): <p> cannot appear as a descendant of <p>.
  // Unable to find an element with the text: Email updated! This could be because the text is broken up by multiple elements.
  // In this case, you can provide a function for your text matcher to make your matcher more flexible.
  test('should submit code and update email', async () => {
    const user = userEvent.setup();
    await renderUI();

    // Navigate to the code input screen
    const emailInput = screen.getByLabelText('Email *');
    await user.clear(emailInput);
    await user.type(emailInput, 'newemail@example.com');
    await user.click(screen.getByRole('button', { name: 'Continue' }));

    // Enter and submit the confirmation code
    const codeInput = await screen.findByLabelText('Confirmation code *');
    await user.type(codeInput, '123456');
    await user.click(screen.getByRole('button', { name: 'Confirm' }));

    // Check if VerifyAttributeCommand was called with correct parameters
    const verifyCommand = (confirmUserAttribute as jest.Mock).mock.calls
      ?.at(-1)
      ?.at(-1);

    expect(verifyCommand).toEqual(
      expect.objectContaining({
        userAttributeKey: 'email',
        confirmationCode: '123456'
      })
    );

    // Check if success message is shown
    const successMessage = await screen.findByText('Email updated!'); // This is where it has been failing
    expect(successMessage).toBeVisible();

    // Check if closeDialog was called
    expect(closeDialog).toHaveBeenCalled();
  });
});
