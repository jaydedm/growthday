import { getResourceName, getResourceNameWithContextPrefix } from './resource';

const originalEnv = process.env;

describe('resource naming', () => {
  beforeEach(() => {
    jest.resetModules();
    mockContext();
  });

  describe('getResourceName', () => {
    it('should provide stack unique name', async () => {
      expect(getResourceName('TestResource')).toBe('TestResource-branch');
    });
  });

  describe('getResourceNameWithContextPrefix', () => {
    it('should provide stack unique name', async () => {
      expect(getResourceNameWithContextPrefix('TestResource')).toBe(
        'branchTestResource'
      );
    });
  });

  afterEach(() => {
    process.env = originalEnv;
  });
});

function mockContext() {
  process.env = {
    ...originalEnv,
    CDK_CONTEXT_JSON: JSON.stringify({
      'amplify-backend-namespace': 'amplify-app-id',
      'amplify-backend-name': 'branch',
      'amplify-backend-type': 'type-test'
    })
  };
}
