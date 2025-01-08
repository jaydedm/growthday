import axios from 'axios';
import { postBusinessPartner } from './api-service-client';
import { PartnerEventType } from '../types/types-partner';

jest.mock('axios');

jest.mock('@aws-lambda-powertools/logger', () => {
  return jest.requireActual('../test/test-utils').mockLogger();
});

jest.mock('@aws-lambda-powertools/parameters/ssm', () => {
  return jest.requireActual('../test/test-utils').mockSSMProvider();
});

describe('postBusinessPartner', () => {
  it('calls /business-partner/', async () => {
    const subStart = new Date().getTime();

    await postBusinessPartner({
      event: PartnerEventType.RENEW,
      partnerId: 'bodi',
      subscriptionId: 'sub-id-123',
      subscriptionStart: subStart,
      userUuid: 'user-id'
    });

    expect(axios.post).toHaveBeenCalledWith(
      'https://api.dev.gday-stack.com/business-partners/bodi/users/user-id/subscriptions/sub-id-123/renew',
      { subscriptionStart: subStart },
      {
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer api-service-key'
        }
      }
    );
  });
});
