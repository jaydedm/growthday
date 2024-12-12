import axios from 'axios';
import {
  getActiveEntitlements,
  getAllEntitlements,
  getRcCustomer
} from './revenuecat-client';

const HOST = 'https://api.revenuecat.com/v2';
const USER_UUID = '4c6a8c7d-825f-4c19-b783-de13d1af28e8';
const URL_ENTITLEMENTS = `${HOST}/projects/project-id/entitlements?limit=50`;
const URL_ACTIVE_ENTITLEMENTS = `${HOST}/projects/project-id/customers/${USER_UUID}/active_entitlements`;

jest.mock('axios');
jest.mock('@aws-lambda-powertools/parameters/ssm', () => {
  return jest.requireActual('../test/test-utils').mockSSMProvider();
});

const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('getRcCustomer', () => {
  it('calls /entitlements', async () => {
    mockEntitlements();

    const entitlements = await getAllEntitlements();

    expectGetCall(URL_ENTITLEMENTS);
    expect(entitlements).toEqual({
      'ent-id-01': 'entitlement-01',
      'ent-id-02': 'entitlement-02',
      'ent-id-03': 'entitlement-03'
    });
  });

  it('calls customers/active_entitlements', async () => {
    mockedAxios.get.mockReset();
    mockActiveEntitlements(['ent-id-01', 'ent-id-02'], null);
    mockSubscriptions();
    mockEntitlements();

    const rcCustomer = await getRcCustomer(USER_UUID);

    expectGetCall(URL_ACTIVE_ENTITLEMENTS);
    expect(rcCustomer.activeEntitlementIds).toEqual([
      'entitlement-01',
      'entitlement-02'
    ]);
  });
});

describe('getActiveEntitlements', () => {
  it('calls customers/active_entitlements', async () => {
    mockedAxios.get.mockReset();
    mockActiveEntitlements(['ent-id-01', 'ent-id-02'], null);
    mockEntitlements();

    const activeEntitlements = await getActiveEntitlements(USER_UUID);

    expectGetCall(URL_ACTIVE_ENTITLEMENTS);
    expect(activeEntitlements).toEqual(['entitlement-01', 'entitlement-02']);
  });
});

function expectGetCall(url: string) {
  expect(axios.get).toHaveBeenCalledWith(url, {
    headers: {
      Authorization: 'Bearer v2-api-key'
    }
  });
}

function mockActiveEntitlements(
  entitlementIds: string[],
  nextPage: string | null
) {
  mockedAxios.get.mockResolvedValueOnce({
    data: {
      items: entitlementIds.map((it) => {
        return {
          entitlement_id: it,
          expires_at: Date.now()
        };
      }),
      next_page: nextPage
    }
  });
}

function mockEntitlements() {
  mockedAxios.get.mockResolvedValueOnce({
    data: {
      items: ['01', '02', '03'].map((it) => {
        return {
          id: `ent-id-${it}`,
          display_name: `Display name ${it}`,
          lookup_key: `entitlement-${it}`
        };
      }),
      next_page: null
    }
  });
}

function mockSubscriptions() {
  const now = new Date();
  mockedAxios.get.mockResolvedValueOnce({
    data: {
      items: [
        {
          auto_renewal_status: 'will_renew',
          current_period_ends_at: now.getTime(),
          current_period_starts_at: now.getTime() - 1000 * 60 * 60 * 24,
          customer_id: 'customer-id',
          entitlements: [],
          product_id: 'product-id',
          status: 'active',
          store: 'APP_STORE'
        }
      ],
      next_page: null
    }
  });
}
