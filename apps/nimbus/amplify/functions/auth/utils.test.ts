import { Logger } from '@aws-lambda-powertools/logger';
import { UserType } from '@aws-sdk/client-cognito-identity-provider';
import { v4 as uuidv4 } from 'uuid';
import { brazeAxios } from '../utils/braze';
import {
  linkSocialAccount,
  setUserPassword,
  updateUserAttributes
} from '../utils/cognito';
import { firstPromoterAxios } from '../utils/first-promoter';
import { generatePassword } from '../utils/generate-password';
import {
  formatUserName,
  getProfilePictureUrl,
  linkUserSocialAccount,
  parseFullName,
  parseProviderInfo,
  setBrazeUserAttributes,
  setCustomUUID,
  setPassword,
  setupFirstpromoterAccount,
  upsertUserProfile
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

    it('should log and not throw error if setting Braze attributes fails', async () => {
      (brazeAxios.post as jest.Mock).mockRejectedValue(
        new Error('Braze API failed')
      );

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
    });
  });

  describe('setupFirstpromoterAccount', () => {
    const input = {
      firstName: 'John',
      lastName: 'Doe',
      email: 'john.doe@example.com',
      customUuid: '12345',
      userName: 'user-id-12345'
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
      expect(result).toEqual({ id: 1 });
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
      expect(result).toEqual({ id: 1 });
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
      expect(result).toEqual({
        cust_id: '12345',
        id: 1,
        profile: {
          first_name: 'John',
          last_name: 'Doe'
        }
      });
    });

    it('should not throw an error if the user creation fails', async () => {
      (firstPromoterAxios.get as jest.Mock).mockRejectedValueOnce({});
      (firstPromoterAxios.post as jest.Mock).mockRejectedValueOnce(
        new Error('Firstpromoter API failed')
      );

      expect(
        await setupFirstpromoterAccount(input, mockLogger)
      ).toBeUndefined();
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

  /*** parseFullName Tests */
  describe('parseFullName', () => {
    it('should parse a common two-word name into given and family names', () => {
      const result = parseFullName('Jane Doe', mockLogger);
      expect(result).toEqual({
        given_name: 'Jane',
        family_name: 'Doe',
        name: 'Jane Doe'
      });
    });

    it('should parse a full name with a middle name correctly', () => {
      const result = parseFullName('John Michael Doe', mockLogger);
      expect(result).toEqual({
        given_name: 'John',
        family_name: 'Michael Doe',
        name: 'John Michael Doe'
      });
    });

    it('should return only the given name when no family name is provided', () => {
      const result = parseFullName('Madonna', mockLogger);
      expect(result).toEqual({
        given_name: 'Madonna',
        family_name: '',
        name: 'Madonna'
      });
    });

    it('should handle an empty input string by returning empty fields', () => {
      const result = parseFullName('', mockLogger);
      expect(result).toEqual({
        given_name: '',
        family_name: '',
        name: ''
      });
    });

    it('should trim and parse names with extra spaces correctly', () => {
      const result = parseFullName('  John   Doe  ', mockLogger);
      expect(result).toEqual({
        given_name: 'John',
        family_name: 'Doe',
        name: 'John Doe'
      });
    });

    it('should parse names with special characters and diacritics correctly', () => {
      const result = parseFullName("Renée O'Connor", mockLogger);
      expect(result).toEqual({
        given_name: 'Renée',
        family_name: "O'Connor",
        name: "Renée O'Connor"
      });
    });

    it('should handle inputs with only whitespace', () => {
      const result = parseFullName('   ', mockLogger);
      expect(result).toEqual({
        given_name: '',
        family_name: '',
        name: ''
      });
    });

    it('should handle extremely long names', () => {
      const longName =
        'Jonathan Edward Christopher Michael Alexander Augustus IV';
      const result = parseFullName(longName, mockLogger);
      expect(result).toEqual({
        given_name: 'Jonathan',
        family_name: 'Edward Christopher Michael Alexander Augustus IV',
        name: longName
      });
    });

    it('should log errors for invalid input', () => {
      const result = parseFullName(null, mockLogger); // Assuming null input is invalid
      expect(result).toEqual({
        given_name: '',
        family_name: '',
        name: ''
      });
    });
  });
});
