import { Session } from 'next-auth';
import React from 'react';
import { screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { UserInfoForm } from './user-info-form';
import { render, testQueryClient } from '@/jest/test-utils';
import { authStore } from '@/stores/auth-store';
import { useSession } from 'next-auth/react';
import english from '@/locales/en.json';
import '@/libs/dayjs';
import { User } from '@/types';
import userEvent from '@testing-library/user-event';
import { safeJsonParse } from '@/utils/safe-json';
import {
  updateUserAttributes,
  UpdateUserAttributesInput
} from '@aws-amplify/auth';
import { useRouter } from 'next/navigation';

jest.mock('next/navigation', () => ({
  useRouter: jest.fn()
}));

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
  given_name: 'Test',
  family_name: 'User',
  name: 'Test User',
  zoneinfo: 'Asia/Kolkata',
  phone_number: '+1234567890',
  address: {
    formatted: JSON.stringify({
      country: 'US',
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
  given_name: '',
  family_name: '',
  name: '',
  zoneinfo: '',
  phone_number: '',
  address: { formatted: JSON.stringify({}) }
};

jest.mock('@/app/[lang]/(shell)/profile/api/user-profile/read/client', () => ({
  useGetCurrentUserProfile: jest.fn().mockReturnValue({
    data: {
      displayName: 'Test User'
    },
    isPending: false
  })
}));

jest.mock('@/app/[lang]/(shell)/profile/api/user-profile/update', () => ({
  useUpdateUserProfile: () => ({
    mutateAsync: jest.fn().mockResolvedValue({}),
    isPending: false
  })
}));

function createSessionFromUser(inputUser: User): Session {
  return { user: inputUser, idToken: '', accessToken: '', expires: '' };
}

async function renderUI() {
  return render(<UserInfoForm />, { catalog: english });
}

describe('UserInfoForm', () => {
  const mockReplace = jest.fn();
  const mockRefresh = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    (useRouter as jest.Mock).mockImplementation(() => ({
      replace: mockReplace,
      refresh: mockRefresh
    }));
    (updateUserAttributes as jest.Mock).mockResolvedValue({});
  });

  afterEach(() => {
    testQueryClient.clear();
    jest.clearAllMocks();
  });

  describe('User with existing attributes', () => {
    beforeEach(() => {
      authStore.set.session(createSessionFromUser(user));
      (useSession as jest.Mock).mockReturnValue({
        data: {
          idToken: 'mock-user-id-token',
          accessToken: 'mock-user-access-token'
        },
        update: jest.fn((attributes: Partial<typeof user>) => {
          authStore.set.session(
            createSessionFromUser({ ...user, ...attributes })
          );
        })
      });
    });

    it('renders the form with correct initial values', async () => {
      await renderUI();
      expect(screen.getByLabelText('First Name *')).toHaveValue('Test');
      expect(screen.getByLabelText('Last Name *')).toHaveValue('User');
      expect(screen.getByLabelText('Display Name *')).toHaveValue('Test User');
      expect(screen.getByLabelText('Phone Number *')).toHaveValue(
        '+1 234 567 890'
      );
      expect(screen.getByLabelText('Phone number country')).toHaveValue('US');
      expect(screen.getByLabelText('ZIP/postcode')).toHaveValue('10001');
      expect(screen.getByLabelText('Country')).toHaveValue('🇺🇸 United States');
      expect(screen.getByLabelText('State')).toHaveValue('New York');
      expect(screen.getByLabelText('Timezone *')).toHaveValue(
        '(GMT+5:30) Chennai, Kolkata, Mumbai, New Delhi (IST)'
      );

      expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled();
    });
  });

  describe('User with empty attributes', () => {
    beforeEach(() => {
      authStore.set.session(createSessionFromUser(emptyUser));
      (useSession as jest.Mock).mockReturnValue({
        data: {
          idToken: 'mock-user-id-token',
          accessToken: 'mock-user-access-token'
        },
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

      await user.type(screen.getByLabelText('First Name *'), 'Test');
      await user.type(screen.getByLabelText('Last Name *'), 'User');
      await user.type(screen.getByLabelText('Display Name *'), 'Test User');
      const phoneInput = screen.getByLabelText('Phone Number *');
      await user.type(phoneInput, '123');
      await user.clear(phoneInput);

      expect(await screen.findByText('Required')).toBeVisible();
      expect(phoneInput).toHaveAccessibleDescription('Required');
    });

    it('validates fields based on their types', async () => {
      const user = userEvent.setup();
      await renderUI();

      await user.type(screen.getByLabelText('First Name *'), 'Test');
      await user.type(screen.getByLabelText('Last Name *'), 'User');
      await user.type(screen.getByLabelText('Display Name *'), 'Test User');
      await user.type(screen.getByLabelText('Phone Number *'), '852');
      await user.type(screen.getByLabelText('ZIP/postcode'), 'abc');

      await user.click(screen.getByRole('button', { name: 'Save' }));

      expect(screen.getByText('Should be a valid phone number')).toBeVisible();
      expect(
        screen.getByLabelText('Phone Number *')
      ).toHaveAccessibleDescription('Should be a valid phone number');

      expect(screen.getByText('Invalid zipcode')).toBeVisible();
      expect(screen.getByLabelText('ZIP/postcode')).toHaveAccessibleDescription(
        'Invalid zipcode'
      );
    });

    it('submits the form correctly with valid data', async () => {
      const user = userEvent.setup({ delay: null });
      await renderUI();

      await user.type(screen.getByLabelText('First Name *'), 'Test');
      await user.type(screen.getByLabelText('Last Name *'), 'User');
      await user.type(screen.getByLabelText('Display Name *'), 'Test User');
      await user.type(screen.getByLabelText('Phone Number *'), '+12345678900');
      await user.type(screen.getByLabelText('ZIP/postcode'), '12345');

      await user.type(screen.getByLabelText('Country'), 'United States');
      await user.click(screen.getByText('🇺🇸 United States'));

      await user.type(screen.getByLabelText('State'), 'California');
      await user.click(screen.getByText('California'));

      await user.type(screen.getByLabelText('Timezone *'), 'Hawaii');
      await user.click(screen.getByText('(GMT-10:00) Hawaii (HAST)'));

      await user.click(screen.getByRole('button', { name: 'Save' }));

      await screen.findByText('User updated!');
      const updateCommand: UpdateUserAttributesInput = (
        updateUserAttributes as jest.Mock
      ).mock.calls
        .at(-1)
        ?.at(-1);

      expect(updateCommand).toMatchObject({
        userAttributes: expect.objectContaining({
          phone_number: '+12345678900',
          zoneinfo: 'Pacific/Honolulu',
          address: expect.stringContaining('')
        })
      });

      const addressAttribute = updateCommand.userAttributes?.['address'];
      const addressValue = safeJsonParse(addressAttribute);

      expect(addressValue).toHaveProperty('country', 'US');
      expect(addressValue).toHaveProperty('state', 'California');
      expect(addressValue).toHaveProperty('zipcode', '12345');
    });
  });
});
