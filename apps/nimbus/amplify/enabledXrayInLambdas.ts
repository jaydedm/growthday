import { defineFunction } from '@aws-amplify/backend';
import * as iam from 'aws-cdk-lib/aws-iam';

export function enabledXrayInLambdas(
  ...lambdaInstances: Omit<
    ReturnType<ReturnType<typeof defineFunction>['getInstance']>,
    'getResourceAccessAcceptor'
  >[]
) {
  lambdaInstances.forEach((lambdaInstance) => {
    lambdaInstance.resources.cfnResources.cfnFunction.tracingConfig = {
      mode: 'Active'
    };

    lambdaInstance.resources.lambda.addToRolePolicy(
      new iam.PolicyStatement({
        effect: iam.Effect.ALLOW,
        actions: [
          'xray:PutTraceSegments',
          'xray:PutTelemetryRecords',
          'xray:GetSamplingRules',
          'xray:GetSamplingTargets'
        ],
        resources: ['*']
      })
    );
  });
}
