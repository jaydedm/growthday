import { Logger } from '@aws-lambda-powertools/logger';
import { v4 as uuidv4 } from 'uuid';
import { UserType } from '@aws-sdk/client-cognito-identity-provider';
import { brazeAxios } from '../utils/braze';
import {
  linkSocialAccount,
  setUserPassword,
  updateUserAttributes
} from '../utils/cognito';
import { firstPromoterAxios } from '../utils/first-promoter';
import { generatePassword } from '../utils/generate-password';
import { checkKeycloakUserExists } from '../utils/keycloak';
import {
  getProfilePictureUrl,
  parseProviderInfo,
  checkUserExistenceInKeycloak,
  linkUserSocialAccount,
  setCustomUUID,
  setPassword,
  createUserProfile,
  setBrazeUserAttributes,
  setupFirstpromoterAccount
} from './utils';

jest.mock('../utils/braze');
jest.mock('../utils/first-promoter');
jest.mock('../utils/cognito');
jest.mock('../utils/generate-password');
jest.mock('../utils/keycloak');
jest.mock('uuid', () => ({
  v4: jest.fn()
}));

jest.mock('@aws-lambda-powertools/logger', () => {
  return {
    Logger: jest.fn().mockImplementation(() => ({
      debug: jest.fn(),
      info: jest.fn(),
      warn: jest.fn(),
      error: jest.fn()
    }))
  };
});

const mockLogger = new Logger();

describe('Auth Utility Functions', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getProfilePictureUrl', () => {
    it('should return empty string if input is empty', () => {
      const result = getProfilePictureUrl('', mockLogger);
      expect(result).toBe('');
    });

    it('should return the URL if input is a valid URL', () => {
      const url = 'https://example.com/picture.jpg';
      const result = getProfilePictureUrl(url, mockLogger);
      expect(result).toBe(url);
    });

    it('should parse JSON input and return URL if available', () => {
      const jsonInput = JSON.stringify({
        data: { url: 'https://example.com/pic.jpg' }
      });
      const result = getProfilePictureUrl(jsonInput, mockLogger);
      expect(result).toBe('https://example.com/pic.jpg');
    });

    it('should return empty string if input is invalid JSON', () => {
      const result = getProfilePictureUrl('{invalidJson}', mockLogger);
      expect(result).toBe('');
    });
  });

  describe('parseProviderInfo', () => {
    it('should parse provider info and capitalize provider name', () => {
      const [providerName, providerUserId] = parseProviderInfo(
        'google_12345',
        mockLogger
      );
      expect(providerName).toBe('Google');
      expect(providerUserId).toBe('12345');
    });
  });

  describe('checkUserExistenceInKeycloak', () => {
    it('should throw an error if the user exists in Keycloak', async () => {
      (checkKeycloakUserExists as jest.Mock).mockResolvedValue({
        userExists: true
      });

      expect(
        await checkUserExistenceInKeycloak('test@example.com', mockLogger)
      ).toBeTruthy();
    });

    it('should not throw an error if the user does not exist in Keycloak', async () => {
      (checkKeycloakUserExists as jest.Mock).mockResolvedValue({
        userExists: false
      });

      await expect(
        checkUserExistenceInKeycloak('test@example.com', mockLogger)
      ).resolves.not.toThrow();
    });
  });

  describe('linkUserSocialAccount', () => {
    it('should link the social account and log success', async () => {
      (linkSocialAccount as jest.Mock).mockResolvedValue('success');

      await linkUserSocialAccount(
        'test-pool-id',
        { Username: 'test-user' } as UserType,
        'Google',
        '12345',
        mockLogger
      );

      expect(linkSocialAccount).toHaveBeenCalledWith({
        userPoolId: 'test-pool-id',
        cognitoUsername: 'test-user',
        providerName: 'Google',
        providerUserId: '12345'
      });
    });

    it('should log and throw an error if linking fails', async () => {
      (linkSocialAccount as jest.Mock).mockRejectedValue(
        new Error('Linking failed')
      );

      await expect(
        linkUserSocialAccount(
          'test-pool-id',
          { Username: 'test-user' } as UserType,
          'Google',
          '12345',
          mockLogger
        )
      ).rejects.toThrow('Linking failed');
    });
  });

  describe('setCustomUUID', () => {
    it('should update user attributes to set a custom UUID', async () => {
      (updateUserAttributes as jest.Mock).mockResolvedValue('success');

      await setCustomUUID(
        {
          userPoolId: 'test-pool-id',
          username: 'test-user',
          customUuid: 'custom-uuid'
        },
        mockLogger
      );

      expect(updateUserAttributes).toHaveBeenCalledWith(
        { userPoolId: 'test-pool-id', username: 'test-user' },
        { 'custom:uuid': 'custom-uuid' }
      );
    });

    it('should log and throw an error if setting UUID fails', async () => {
      (updateUserAttributes as jest.Mock).mockRejectedValue(
        new Error('Update failed')
      );

      await expect(
        setCustomUUID(
          {
            userPoolId: 'test-pool-id',
            username: 'test-user',
            customUuid: 'custom-uuid'
          },
          mockLogger
        )
      ).rejects.toThrow('Update failed');
    });
  });

  describe('setPassword', () => {
    it('should set a password for a new user', async () => {
      (generatePassword as jest.Mock).mockReturnValue('generated-password');
      (setUserPassword as jest.Mock).mockResolvedValue('success');

      await setPassword('test-pool-id', 'test-user', mockLogger);

      expect(setUserPassword).toHaveBeenCalledWith({
        userPoolId: 'test-pool-id',
        username: 'test-user',
        password: 'generated-password'
      });
    });

    it('should log and throw an error if setting password fails', async () => {
      (setUserPassword as jest.Mock).mockRejectedValue(
        new Error('Set password failed')
      );

      await expect(
        setPassword('test-pool-id', 'test-user', mockLogger)
      ).rejects.toThrow('Set password failed');
    });
  });

  describe('createUserProfile', () => {
    it('should create a user profile and return response data', async () => {
      const mockAppsyncClient = {
        graphql: jest.fn().mockResolvedValue({
          data: {
            createUserProfile: {
              createdAt: '2023-01-01',
              displayName: 'John Doe',
              owner: 'user-id'
            }
          }
        })
      };

      (uuidv4 as jest.Mock).mockReturnValue('unique-public-profile-id');

      const result = await createUserProfile(
        'user-id',
        { displayName: '' },
        mockAppsyncClient as any,
        mockLogger
      );

      expect(mockAppsyncClient.graphql).toHaveBeenCalledWith({
        query: expect.any(String),
        variables: {
          input: {
            owner: 'user-id',
            displayName: '',
            publicProfileId: 'unique-public-profile-id'
          }
        }
      });

      expect(result.data?.createUserProfile?.owner).toBe('user-id');
    });

    it('should throw an error if the GraphQL mutation returns errors', async () => {
      const mockAppsyncClient = {
        graphql: jest.fn().mockResolvedValue({
          errors: [{ message: 'Some error' }]
        })
      };

      await expect(
        createUserProfile(
          'user-id',
          { displayName: '' },
          mockAppsyncClient as any,
          mockLogger
        )
      ).rejects.toThrow('Some error');
    });
  });

  describe('setBrazeUserAttributes', () => {
    it('should set Braze user attributes and return response data', async () => {
      (brazeAxios.post as jest.Mock).mockResolvedValue({ data: 'success' });

      const result = await setBrazeUserAttributes(
        {
          firstName: 'first name',
          lastName: 'last name',
          email: 'email',
          username: 'user-id'
        },
        mockLogger
      );

      expect(brazeAxios.post).toHaveBeenCalledWith('/users/track', {
        attributes: [
          {
            external_id: 'user-id',
            first_name: 'first name',
            last_name: 'last name',
            email: 'email'
          }
        ]
      });
      expect(result).toBe('success');
    });

    it('should log and throw an error if setting Braze attributes fails', async () => {
      (brazeAxios.post as jest.Mock).mockRejectedValue(
        new Error('Braze API failed')
      );

      await expect(
        setBrazeUserAttributes(
          {
            firstName: 'first name',
            lastName: 'last name',
            email: 'email',
            username: 'user-id'
          },
          mockLogger
        )
      ).rejects.toThrow('Braze API failed');
    });
  });

  describe('setupFirstpromoterAccount', () => {
    const input = {
      firstName: 'John',
      lastName: 'Doe',
      email: 'john.doe@example.com',
      customUuid: '12345'
    };

    it('should create a new firstpromoter user if none exists', async () => {
      (firstPromoterAxios.get as jest.Mock).mockRejectedValueOnce({});
      (firstPromoterAxios.post as jest.Mock).mockResolvedValueOnce({
        data: { id: 1 }
      });

      const result = await setupFirstpromoterAccount(input, mockLogger);

      expect(firstPromoterAxios.get).toHaveBeenCalledWith('/promoters/show', {
        params: { promoter_email: input.email }
      });
      expect(firstPromoterAxios.post).toHaveBeenCalledWith(
        '/promoters/create',
        {
          cust_id: input.customUuid,
          email: input.email,
          first_name: input.lastName,
          last_name: input.firstName
        }
      );
      expect(mockLogger.info).toHaveBeenCalledWith(
        'Firstpromoter account not found, creating new user in firstpromoter'
      );
      expect(result).toBe('1');
    });

    it('should update an existing firstpromoter user with missing properties', async () => {
      (firstPromoterAxios.get as jest.Mock).mockResolvedValueOnce({
        data: {
          id: 1,
          profile: { first_name: '', last_name: '' },
          cust_id: ''
        }
      });
      (firstPromoterAxios.put as jest.Mock).mockResolvedValueOnce({
        data: { id: 1 }
      });

      const result = await setupFirstpromoterAccount(input, mockLogger);

      expect(firstPromoterAxios.get).toHaveBeenCalledWith('/promoters/show', {
        params: { promoter_email: input.email }
      });
      expect(firstPromoterAxios.put).toHaveBeenCalledWith('/promoters/update', {
        id: 1,
        first_name: 'John',
        last_name: 'Doe',
        new_cust_id: '12345'
      });
      expect(mockLogger.info).toHaveBeenCalledWith(
        'Updating firstpromoter account with missing properties'
      );
      expect(result).toBe('1');
    });

    it('should return the ID of an existing firstpromoter user if no update is needed', async () => {
      (firstPromoterAxios.get as jest.Mock).mockResolvedValueOnce({
        data: {
          id: 1,
          profile: { first_name: 'John', last_name: 'Doe' },
          cust_id: '12345'
        }
      });

      const result = await setupFirstpromoterAccount(input, mockLogger);

      expect(firstPromoterAxios.get).toHaveBeenCalledWith('/promoters/show', {
        params: { promoter_email: input.email }
      });
      expect(firstPromoterAxios.put).not.toHaveBeenCalled();
      expect(result).toBe('1');
    });

    it('should throw an error if the user creation fails', async () => {
      (firstPromoterAxios.get as jest.Mock).mockRejectedValueOnce({});
      (firstPromoterAxios.post as jest.Mock).mockRejectedValueOnce(
        new Error('Firstpromoter API failed')
      );

      await expect(
        setupFirstpromoterAccount(input, mockLogger)
      ).rejects.toThrow('Firstpromoter API failed');
    });
  });
});
