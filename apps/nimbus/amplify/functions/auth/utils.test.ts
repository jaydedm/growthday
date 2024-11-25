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
  upsertUserProfile,
  setBrazeUserAttributes,
  setupFirstpromoterAccount,
  formatUserName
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

  describe('upsertUserProfile', () => {
    const mockLogger = new Logger();

    describe('create flow', () => {
      it('should create a new profile when profile does not exist', async () => {
        const mockAppsyncClient = {
          graphql: jest
            .fn()
            // First call - check if profile exists
            .mockResolvedValueOnce({
              data: { getUserProfile: null }
            })
            // Second call - create profile
            .mockResolvedValueOnce({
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

        const result = await upsertUserProfile(
          'user-id',
          { displayName: 'John Doe' },
          mockAppsyncClient as any,
          mockLogger
        );

        // Check that getUserProfile was called first
        expect(mockAppsyncClient.graphql).toHaveBeenNthCalledWith(1, {
          query: expect.stringContaining('getUserProfile'),
          variables: { owner: 'user-id' }
        });

        // Check that createUserProfile was called with correct params
        expect(mockAppsyncClient.graphql).toHaveBeenNthCalledWith(2, {
          query: expect.stringContaining('createUserProfile'),
          variables: {
            input: {
              owner: 'user-id',
              displayName: 'John Doe',
              publicProfileId: 'unique-public-profile-id'
            }
          }
        });

        expect(result).toEqual({
          operation: 'CREATE',
          data: expect.objectContaining({
            data: {
              createUserProfile: {
                createdAt: '2023-01-01',
                displayName: 'John Doe',
                owner: 'user-id'
              }
            }
          })
        });
      });
    });

    describe('update flow', () => {
      it('should update existing profile when profile exists', async () => {
        const mockAppsyncClient = {
          graphql: jest
            .fn()
            // First call - check if profile exists
            .mockResolvedValueOnce({
              data: {
                getUserProfile: {
                  owner: 'user-id',
                  displayName: 'Old Name'
                }
              }
            })
            // Second call - update profile
            .mockResolvedValueOnce({
              data: {
                updateUserProfile: {
                  updatedAt: '2023-01-02',
                  displayName: 'John Doe',
                  owner: 'user-id'
                }
              }
            })
        };

        const result = await upsertUserProfile(
          'user-id',
          { displayName: 'John Doe' },
          mockAppsyncClient as any,
          mockLogger
        );

        // Check that getUserProfile was called first
        expect(mockAppsyncClient.graphql).toHaveBeenNthCalledWith(1, {
          query: expect.stringContaining('getUserProfile'),
          variables: { owner: 'user-id' }
        });

        // Check that updateUserProfile was called with correct params
        expect(mockAppsyncClient.graphql).toHaveBeenNthCalledWith(2, {
          query: expect.stringContaining('updateUserProfile'),
          variables: {
            input: {
              owner: 'user-id',
              displayName: 'John Doe'
            }
          }
        });

        expect(result).toEqual({
          operation: 'UPDATE',
          data: expect.objectContaining({
            data: {
              updateUserProfile: {
                updatedAt: '2023-01-02',
                displayName: 'John Doe',
                owner: 'user-id'
              }
            }
          })
        });
      });
    });

    describe('error handling', () => {
      it('should throw an error if the profile check fails', async () => {
        const mockAppsyncClient = {
          graphql: jest.fn().mockRejectedValue(new Error('Network error'))
        };

        await expect(
          upsertUserProfile(
            'user-id',
            { displayName: 'John Doe' },
            mockAppsyncClient as any,
            mockLogger
          )
        ).rejects.toThrow('FAILED_TO_UPDATE_USER_PROFILE');
      });

      it('should throw an error if the mutation returns error', async () => {
        const mockAppsyncClient = {
          graphql: jest
            .fn()
            .mockResolvedValueOnce({
              data: { getUserProfile: null }
            })
            .mockResolvedValueOnce({
              errors: [{ message: 'GraphQL error' }]
            })
        };

        await expect(
          upsertUserProfile(
            'user-id',
            { displayName: 'John Doe' },
            mockAppsyncClient as any,
            mockLogger
          )
        ).rejects.toThrow('FAILED_TO_UPDATE_USER_PROFILE');
      });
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
          customUuid: 'user-id'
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
            customUuid: 'user-id'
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

  describe('formatUserName', () => {
    it('should format names correctly when all fields are provided', () => {
      const result = formatUserName(
        {
          given_name: 'John',
          family_name: 'Doe',
          name: 'John Doe'
        },
        mockLogger
      );

      expect(result).toEqual({
        given_name: 'John',
        family_name: 'Doe',
        name: 'John Doe'
      });
    });

    it('should handle missing fullName by combining first and last names', () => {
      const result = formatUserName(
        {
          given_name: 'John',
          family_name: 'Doe',
          name: null
        },
        mockLogger
      );

      expect(result).toEqual({
        given_name: 'John',
        family_name: 'Doe',
        name: 'John Doe'
      });
    });

    it('should handle missing first or last names', () => {
      const result = formatUserName(
        {
          given_name: 'John',
          family_name: null,
          name: null
        },
        mockLogger
      );

      expect(result).toEqual({
        given_name: 'John',
        family_name: '',
        name: 'John'
      });
    });

    it('should trim whitespace from all fields', () => {
      const result = formatUserName(
        {
          given_name: '  John  ',
          family_name: '  Doe  ',
          name: '  John Doe  '
        },
        mockLogger
      );

      expect(result).toEqual({
        given_name: 'John',
        family_name: 'Doe',
        name: 'John Doe'
      });
    });

    it('should handle all null values', () => {
      const result = formatUserName(
        {
          given_name: null,
          family_name: null,
          name: null
        },
        mockLogger
      );

      expect(result).toEqual({
        given_name: '',
        family_name: '',
        name: ''
      });
    });

    it('should handle undefined values', () => {
      const result = formatUserName(
        {
          given_name: undefined,
          family_name: undefined,
          name: undefined
        },
        mockLogger
      );

      expect(result).toEqual({
        given_name: '',
        family_name: '',
        name: ''
      });
    });
  });
});
