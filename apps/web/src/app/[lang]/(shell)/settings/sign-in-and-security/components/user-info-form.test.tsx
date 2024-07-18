import { Session } from 'next-auth';
import React from 'react';
import { screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { UserInfoForm } from './user-info-form';
import { render, testQueryClient } from '@/jest/test-utils';
import { authStore } from '@/stores/auth-store';
import { useSession } from 'next-auth/react';
import english from '~/locales/en.json';
import '@/utils/initialize-dayjs';
import { User } from '@/types';
import userEvent from '@testing-library/user-event';
import { safeJsonParse } from '@/utils/safe-json';
import {
  updateUserAttributes,
  UpdateUserAttributesInput
} from '@aws-amplify/auth';
import { snackbarStoreTimeout } from '@/stores/snackbar-store';

jest.mock('next-auth/react');

jest.mock('@aws-amplify/auth', () => ({
  updateUserAttributes: jest.fn()
}));

const user: User = {
  id: 'mock-user-id',
  sub: 'mock-user-userid',
  'cognito:username': 'mock-user-cognito-id',
  email: 'test@example.com',
  identities: [],
  name: 'Test User',
  zoneinfo: 'America/New_York',
  phone_number: '+1234567890',
  address: {
    formatted: JSON.stringify({
      country: 'United States',
      state: 'New York',
      zipcode: '10001'
    })
  }
};

const emptyUser: User = {
  id: 'mock-user-id',
  sub: 'mock-user-userid',
  'cognito:username': 'mock-user-cognito-id',
  email: 'test@example.com',
  identities: [],
  name: '',
  zoneinfo: '',
  phone_number: '',
  address: { formatted: JSON.stringify({}) }
};

function createSessionFromUser(inputUser: User): Session {
  return { user: inputUser, idToken: '', accessToken: '', expires: '' };
}

async function renderUI() {
  return render(<UserInfoForm />, { catalog: english });
}

describe('UserInfoForm', () => {
  beforeEach(() => {
    (updateUserAttributes as jest.Mock).mockResolvedValue({});
  });

  afterEach(() => {
    snackbarStoreTimeout && clearTimeout(snackbarStoreTimeout);
    testQueryClient.clear();
    jest.clearAllMocks();
  });

  describe('User with existing attributes', () => {
    beforeEach(() => {
      authStore.set.session(createSessionFromUser(user));
      (useSession as jest.Mock).mockReturnValue({
        data: { accessToken: 'mock-user-access-token' },
        update: jest.fn((attributes: Partial<typeof user>) => {
          authStore.set.session(
            createSessionFromUser({ ...user, ...attributes })
          );
        })
      });
    });

    it('renders the form with correct initial values', async () => {
      await renderUI();
      expect(screen.getByLabelText('Full name')).toHaveValue('Test User');
      expect(screen.getByLabelText('Phone number')).toHaveValue(
        '+1 234 567 890'
      );
      expect(screen.getByLabelText('Phone number country')).toHaveValue('US');
      expect(screen.getByLabelText('ZIP/postcode')).toHaveValue('10001');
      expect(screen.getByLabelText('Country')).toHaveValue('🇺🇸 United States');
      expect(screen.getByLabelText('State')).toHaveValue('New York');
      expect(screen.getByLabelText('Timezone')).toHaveValue(
        '(GMT-4:00) Eastern Time (EDT)'
      );

      expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled();
    });
  });

  describe('User with empty attributes', () => {
    beforeEach(() => {
      authStore.set.session(createSessionFromUser(emptyUser));
      (useSession as jest.Mock).mockReturnValue({
        data: { accessToken: 'mock-user-access-token' },
        update: jest.fn((attributes: Partial<typeof user>) => {
          authStore.set.session(
            createSessionFromUser({ ...emptyUser, ...attributes })
          );
        })
      });
    });

    it('shows validation errors for required fields', async () => {
      const user = userEvent.setup();
      await renderUI();

      const nameInput = screen.getByLabelText('Full name');
      await user.type(nameInput, 'abc');
      await user.clear(nameInput);

      const phoneInput = screen.getByLabelText('Phone number');
      await user.type(phoneInput, '123');
      await user.clear(phoneInput);

      expect(await screen.findAllByText('Required')).toHaveLength(2);
      expect(nameInput).toHaveAccessibleDescription('Required');
      expect(phoneInput).toHaveAccessibleDescription('Required');
    });

    it('validates fields based on their types', async () => {
      const user = userEvent.setup();
      await renderUI();

      await user.type(screen.getByLabelText('Full name'), '123');
      await user.type(screen.getByLabelText('Phone number'), '852');
      await user.type(screen.getByLabelText('ZIP/postcode'), 'abc');

      await user.click(screen.getByRole('button', { name: 'Save' }));

      expect(screen.getByText('Should be a valid phone number')).toBeVisible();
      expect(screen.getByLabelText('Phone number')).toHaveAccessibleDescription(
        'Should be a valid phone number'
      );

      expect(screen.getByText('Invalid zipcode')).toBeVisible();
      expect(screen.getByLabelText('ZIP/postcode')).toHaveAccessibleDescription(
        'Invalid zipcode'
      );
    });

    it('submits the form correctly with valid data', async () => {
      const user = userEvent.setup();
      await renderUI();

      await user.type(screen.getByLabelText('Full name'), 'John Doe');
      await user.type(screen.getByLabelText('Phone number'), '+12345678900');
      await user.type(screen.getByLabelText('ZIP/postcode'), '12345');

      await user.type(screen.getByLabelText('Country'), 'United States');
      await user.click(screen.getByText('🇺🇸 United States'));

      await user.type(screen.getByLabelText('State'), 'California');
      await user.click(screen.getByText('California'));

      await user.type(screen.getByLabelText('Timezone'), 'Pacific');
      await user.click(screen.getByText('(GMT-7:00) Pacific Time (PDT)'));

      await user.click(screen.getByRole('button', { name: 'Save' }));

      await screen.findByText('User updated!');
      const updateCommand: UpdateUserAttributesInput = (
        updateUserAttributes as jest.Mock
      ).mock.calls
        .at(-1)
        ?.at(-1);

      expect(updateCommand).toMatchObject({
        userAttributes: expect.objectContaining({
          name: 'John Doe',
          phone_number: '+12345678900',
          zoneinfo: 'America/Los_Angeles',
          address: expect.stringContaining('')
        })
      });

      const addressAttribute = updateCommand.userAttributes?.['address'];
      const addressValue = safeJsonParse(addressAttribute);

      expect(addressValue).toHaveProperty('country', 'United States');
      expect(addressValue).toHaveProperty('state', 'California');
      expect(addressValue).toHaveProperty('zipcode', '12345');
    });
  });
});
