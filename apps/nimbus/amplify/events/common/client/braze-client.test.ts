import axios from 'axios';
import { postBrazeUserTrack } from './braze-client';

jest.mock('axios');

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

jest.mock('@aws-lambda-powertools/parameters/ssm', () => {
  return {
    SSMProvider: jest.fn(() => {
      return {
        get: jest
          .fn()
          .mockReturnValueOnce('https://braze')
          .mockResolvedValueOnce('api-key')
          .mockReturnValueOnce('https://rudderstack')
          .mockResolvedValueOnce('rudderstack-write-key')
      };
    })
  };
});

describe('postBrazeUserTrack', () => {
  it('calls /users/track', async () => {
    await postBrazeUserTrack({ events: [] });

    expect(axios.post).toHaveBeenCalledWith(
      'https://braze/users/track',
      { events: [] },
      {
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer api-key'
        }
      }
    );
  });
});
