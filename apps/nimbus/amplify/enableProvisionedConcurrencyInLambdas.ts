import { defineFunction } from '@aws-amplify/backend';
import { aws_lambda as lambda } from 'aws-cdk-lib';
import { CfnDataSource } from 'aws-cdk-lib/aws-appsync';
import type { Backend } from './backend';

type AmplifyFunctionInstance = ReturnType<
  ReturnType<typeof defineFunction>['getInstance']
>;

type LambdaInstanceType = Omit<
  AmplifyFunctionInstance,
  'getResourceAccessAcceptor'
>;

type ResourcesInput = {
  lambdaInstance: LambdaInstanceType;
  datasource: CfnDataSource;
  concurrency: number;
};

export function enableProvisionedConcurrencyInLambdas(
  resources: ResourcesInput[]
): void {
  resources.forEach(({ lambdaInstance, datasource, concurrency }) => {
    const version = new lambda.Version(
      lambdaInstance.resources.lambda,
      'Version1',
      {
        lambda: lambdaInstance.resources.lambda,
        description: 'Version with provisioned concurrency'
      }
    );

    const alias = new lambda.Alias(
      lambdaInstance.resources.lambda,
      'ProvisionedAlias',
      {
        aliasName: 'provisioned',
        version: version,
        provisionedConcurrentExecutions: concurrency
      }
    );

    alias.node.addDependency(lambdaInstance.resources.lambda);
    alias.node.addDependency(version);

    const lambdaConfig =
      datasource.lambdaConfig as CfnDataSource.LambdaConfigProperty;

    if (lambdaConfig) {
      Object.assign(lambdaConfig, {
        lambdaFunctionArn: alias.functionArn
      });
    }
  });
}
