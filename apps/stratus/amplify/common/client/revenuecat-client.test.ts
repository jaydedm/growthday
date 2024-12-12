import axios from 'axios';
import { getAllEntitlements, getRcCustomer } from './revenuecat-client';

jest.mock('axios');
jest.mock('@aws-lambda-powertools/parameters/ssm', () => {
  return {
    SSMProvider: jest.fn(() => {
      return {
        get: jest.fn().mockImplementation((key: string) => {
          switch (key) {
            case '/shared/revenuecat/host':
              return 'https://api.revenuecat.com';
            case '/shared/revenuecat/v2-api-key-read':
              return 'api-key';
            case '/shared/revenuecat/project-id':
              return 'project-id';
          }
        })
      };
    })
  };
});

const mockedAxios = axios as jest.Mocked<typeof axios>;

const USER_ID = '4c6a8c7d-825f-4c19-b783-de13d1af28e8';

describe('getRcCustomer', () => {
  it('calls customers/active_entitlements', async () => {
    const url = `https://api.revenuecat.com/v2/projects/project-id/customers/${USER_ID}/active_entitlements`;

    mockActiveEntitlements(['ent-id-01', 'ent-id-02'], null);
    mockSubscriptions();
    mockEntitlements();

    const rcCustomer = await getRcCustomer(USER_ID);

    expect(axios.get).toHaveBeenCalledWith(url, {
      headers: {
        Authorization: 'Bearer api-key'
      }
    });

    expect(rcCustomer.activeEntitlementIds).toEqual([
      'entitlement-01',
      'entitlement-02'
    ]);
  });

  it('calls /entitlements', async () => {
    const url = `https://api.revenuecat.com/v2/projects/project-id/entitlements?limit=50`;

    mockEntitlements();

    const entitlements = await getAllEntitlements();

    expect(axios.get).toHaveBeenCalledWith(url, {
      headers: {
        Authorization: 'Bearer api-key'
      }
    });

    expect(entitlements).toEqual({
      'ent-id-01': 'entitlement-01',
      'ent-id-02': 'entitlement-02',
      'ent-id-03': 'entitlement-03'
    });
  });
});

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
