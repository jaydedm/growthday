import { Session } from 'next-auth';
import React from 'react';
import { DifferentTimezoneDetectDialog } from './different-timezone-detect-dialog';
import { screen } from '@testing-library/react';
import { authStore } from '@/stores/auth-store';
import dayjs from 'dayjs';
import '@/utils/initialize-dayjs';
import { User } from '@/types';
import { render, testQueryClient } from '@/jest/test-utils';
import userEvent from '@testing-library/user-event';
import { useSession } from 'next-auth/react';
import english from '~/locales/en.json';
import {
  updateUserAttributes,
  UpdateUserAttributesInput
} from '@aws-amplify/auth';
import { snackbarStoreTimeout } from '@/stores/snackbar-store';

jest.mock('@aws-amplify/auth', () => ({
  updateUserAttributes: jest.fn()
}));

const user: User = {
  id: 'mock-user-id',
  sub: 'mock-user-userid',
  'cognito:username': 'mock-user-cognito-id',
  email: 'mock-user-email@mail.com',
  identities: [],
  name: 'Test User',
  zoneinfo: 'America/New_York'
};

function createSessionFromUser(inputUser: User): Session {
  return { user: inputUser, idToken: '', accessToken: '', expires: '' };
}

async function renderUI() {
  return render(<DifferentTimezoneDetectDialog />, { catalog: english });
}

describe('DifferentTimezoneDetectDialog', () => {
  beforeEach(() => {
    authStore.set.session(createSessionFromUser(user));
    (dayjs.tz.guess as jest.Mock) = jest.fn().mockReturnValue('Europe/London');
    (updateUserAttributes as jest.Mock).mockResolvedValue({});
    (useSession as jest.Mock).mockReturnValue({
      data: { accessToken: 'mock-user-access-token' },
      update: jest.fn((attributes: Partial<User>) => {
        authStore.set.session(
          createSessionFromUser({ ...user, ...attributes })
        );
      })
    });
  });

  afterEach(() => {
    snackbarStoreTimeout && clearTimeout(snackbarStoreTimeout);
    localStorage.clear();
    testQueryClient.clear();
  });

  it('renders the dialog when a different timezone is detected', async () => {
    await renderUI();

    expect(
      screen.queryByText('Hi Test User, We detected a different Timezone')
    ).toBeInTheDocument();
    expect(
      screen.queryByText("We currently detect that you're in", { exact: false })
    ).toHaveTextContent(
      "We currently detect that you're in (GMT+1:00) Edinburgh, London (BST)Your GrowthDay account is set in (GMT-4:00) Eastern Time (EDT)Would you like to change your timezone to (GMT+1:00) Edinburgh, London (BST)?"
    );
    expect(screen.queryByText('Yes, Change my settings')).toBeInTheDocument();
    expect(
      screen.queryByText('No, do not change my settings')
    ).toBeInTheDocument();
  });

  it('does not render the dialog when timezones match', async () => {
    (dayjs.tz.guess as jest.Mock).mockReturnValue(user.zoneinfo);
    await renderUI();

    expect(
      screen.queryByText('Hi Test User, We detected a different Timezone', {
        exact: false
      })
    ).toBeNull();
  });

  it('closes the dialog and updates localStorage when cancel button is clicked', async () => {
    await renderUI();
    const cancelButton = screen.getByText('No, do not change my settings');
    const user = userEvent.setup();
    await user.click(cancelButton);

    expect(
      screen.queryByText('Hi Test User, We detected a different Timezone', {
        exact: false
      })
    ).not.toBeVisible();
    expect(localStorage.setItem).toHaveBeenLastCalledWith(
      'different-timezone-detect-dialog-visible',
      'false'
    );
  });

  it('does not open dialog after it has been closed once', async () => {
    localStorage.setItem('different-timezone-detect-dialog-visible', 'false');
    await renderUI();

    expect(
      screen.queryByText('Hi Test User, We detected a different Timezone', {
        exact: false
      })
    ).not.toBeInTheDocument();
  });

  it('updates user timezone and localStorage when confirm button is clicked', async () => {
    await renderUI();
    const confirmButton = screen.getByText('Yes, Change my settings');
    await userEvent.click(confirmButton);

    expect(await screen.findByText('Timezone updated!')).toBeVisible();

    const updateCall: UpdateUserAttributesInput = (
      updateUserAttributes as jest.Mock
    ).mock.calls
      .at(-1)
      ?.at(-1);

    expect(updateCall).toMatchObject(
      expect.objectContaining({
        userAttributes: expect.objectContaining({ zoneinfo: 'Europe/London' })
      })
    );
    expect(
      screen.queryByText('Hi Test User, We detected a different Timezone')
    ).not.toBeVisible();
  });
});
