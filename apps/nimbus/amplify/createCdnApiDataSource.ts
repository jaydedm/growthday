import type { Backend } from './backend';
import { Stack } from 'aws-cdk-lib';
import { PolicyStatement } from 'aws-cdk-lib/aws-iam';

export function createCdnApiDataSource(backend: Backend) {
  const cdnApiId = 'wxted8igw1';
  const cdnHttpDataSource = backend.data.addHttpDataSource(
    'CdnHttpDataSource',
    `https://${cdnApiId}.execute-api.us-east-1.amazonaws.com`,
    {
      description: 'CDN API Data Source',
      authorizationConfig: {
        signingRegion: Stack.of(backend.data).region,
        signingServiceName: 'execute-api'
      }
    }
  );
  cdnHttpDataSource.grantPrincipal.addToPrincipalPolicy(
    new PolicyStatement({
      actions: ['execute-api:Invoke'],
      resources: [`arn:aws:execute-api:us-east-1:891377212716:${cdnApiId}/*`]
    })
  );
}
