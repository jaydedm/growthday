import axios from 'axios';
import { postBrazeUserTrack } from './braze-client';

jest.mock('axios');

jest.mock('@aws-lambda-powertools/logger', () => {
  return jest.requireActual('../test/test-utils').mockLogger();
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
    await postBrazeUserTrack({
      attributes: [
        {
          external_id: 'user-uuid',
          active_entitlement_ids: ['01_MASTERY']
        }
      ],
      events: []
    });

    expect(axios.post).toHaveBeenCalledWith(
      'https://braze/users/track',
      {
        attributes: [
          {
            external_id: 'user-uuid',
            active_entitlement_ids: ['01_MASTERY']
          }
        ],
        events: []
      },
      {
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer api-key'
        }
      }
    );
  });
});
