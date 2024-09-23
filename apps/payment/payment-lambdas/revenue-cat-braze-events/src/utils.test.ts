import { getSSMParameter } from './utils';
import axios from 'axios';
import mocked = jest.mocked;

jest.mock('axios');

const originalEnv = process.env;

describe('getSSMParameter', () => {
  beforeEach(() => {
    jest.resetModules();
    mockAwsSession();
  });

  it('returns the correct SSM parameter', async () => {
    const paramKey = '/param/key';
    const paramValue = 'value';
    const mockResponse = { data: { Parameter: { Value: paramValue } } };

    mocked(axios.get).mockResolvedValueOnce(mockResponse);

    const result = await getSSMParameter(paramKey);
    expect(result).toEqual(paramValue);

    expect(axios.get).toHaveBeenCalledWith(
      'http://localhost:2773/systemsmanager/parameters/get?name=%2Fparam%2Fkey',
      {
        headers: { 'X-Aws-Parameters-Secrets-Token': 'session-token' }
      }
    );
  });

  afterEach(() => {
    process.env = originalEnv;
  });
});

function mockAwsSession() {
  process.env = {
    ...originalEnv,
    AWS_SESSION_TOKEN: 'session-token'
  };
}
