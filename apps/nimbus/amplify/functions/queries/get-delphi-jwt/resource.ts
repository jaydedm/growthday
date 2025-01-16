import { defineFunction } from '@aws-amplify/backend';
import * as iam from 'aws-cdk-lib/aws-iam';
import { Backend } from '../../../backend';

export const getDelphiJWTHandler = defineFunction({
  name: 'get-delphi-jwt',
  entry: './handler.ts',
  runtime: 20,
  memoryMB: 1024,
  environment: {
    LOG_LEVEL: 'INFO',
    POWERTOOLS_PARAMETERS_MAX_AGE: `${24 * 60 * 60}`
  }
});

// Add permissions to access the secrets manager to fetch the private key.
export const overrideGetDelphiJWTHander = (backend: Backend) => {
  const lambda = backend.getDelphiJWTHandler;

  lambda.resources.lambda.addToRolePolicy(
    new iam.PolicyStatement({
      effect: iam.Effect.ALLOW,
      actions: ['secretsmanager:GetSecretValue'],
      resources: ['*']
    })
  );
};
