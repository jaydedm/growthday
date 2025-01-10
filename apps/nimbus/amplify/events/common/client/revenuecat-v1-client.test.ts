import axios from 'axios';
import {
  grantEntitlement,
  updateCustomerAttributes
} from './revenuecat-v1-client';

const HOST = 'https://api.revenuecat.com';
const ENTITLEMENT = '01_Mastery';
const USER_UUID = '4c6a8c7d-825f-4c19-b783-de13d1af28e8';

jest.mock('axios');
jest.mock('@aws-lambda-powertools/parameters/ssm', () => {
  return jest.requireActual('../test/test-utils').mockSSMProvider();
});

const mockedAxios = axios as jest.Mocked<typeof axios>;

const profile = {
  email: 'customer@growthday.com',
  uuid: USER_UUID,
  fullName: 'Customer Name',
  phoneNumber: '+123',
  updateCustomerAttributes: true
};

beforeEach(() => {
  jest.clearAllMocks();
  mockedAxios.get.mockResolvedValue({
    data: {}
  });
  mockedAxios.post.mockResolvedValue({
    data: {}
  });
});

describe('updateCustomerAttributes', () => {
  it('calls /v1/subscribers/{uuid}/attributes', async () => {
    await updateCustomerAttributes(profile);

    expectPostCall(`${HOST}/v1/subscribers/${USER_UUID}/attributes`, {
      attributes: {
        $displayName: { value: 'Customer Name' },
        $email: { value: 'customer@growthday.com' },
        $phoneNumber: { value: '+123' }
      }
    });
  });

  it('calls /v1/subscribers/{uuid}/attributes with non empty attributes', async () => {
    await updateCustomerAttributes({
      email: 'customer@growthday.com',
      uuid: USER_UUID
    });

    expectPostCall(`${HOST}/v1/subscribers/${USER_UUID}/attributes`, {
      attributes: {
        $email: { value: 'customer@growthday.com' }
      }
    });
  });
});

describe('grantEntitlement', () => {
  it('calls /v1/subscribers/{uuid}/attributes', async () => {
    const endTime = new Date().getTime();

    await grantEntitlement(USER_UUID, ENTITLEMENT, { endTime });

    expectGetCall(`${HOST}/v1/subscribers/${USER_UUID}`);
    expectPostCall(
      `${HOST}/v1/subscribers/${USER_UUID}/entitlements/${ENTITLEMENT}/promotional`,
      { end_time_ms: endTime }
    );
  });
});

function expectGetCall(url: string) {
  expect(axios.get).toHaveBeenCalledWith(url, {
    headers: {
      Authorization: 'Bearer v1-api-key'
    }
  });
}

function expectPostCall(url: string, payload: any) {
  expect(axios.post).toHaveBeenCalledWith(url, payload, {
    headers: {
      Authorization: 'Bearer v1-api-key'
    }
  });
}
