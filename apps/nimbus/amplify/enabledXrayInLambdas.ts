import { defineFunction } from '@aws-amplify/backend';
import * as iam from 'aws-cdk-lib/aws-iam';
import { aws_lambda as lambda } from 'aws-cdk-lib';

type AmplifyFunctionInstance = ReturnType<ReturnType<typeof defineFunction>['getInstance']>;
type LambdaInstanceType = Omit<AmplifyFunctionInstance, 'getResourceAccessAcceptor'>;

export function enabledXrayInLambdas(
  ...lambdaInstances: LambdaInstanceType[]
): void {
  lambdaInstances.forEach((lambdaInstance) => {
    // Enable X-Ray
    lambdaInstance.resources.cfnResources.cfnFunction.tracingConfig = {
      mode: 'Active'
    };

    // Add X-Ray permissions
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

    // Enable Lambda Insights
    const cfnFunction = lambdaInstance.resources.lambda.node.defaultChild as lambda.CfnFunction;
    
    // Add Lambda Insights Layer
    cfnFunction.addPropertyOverride('Layers', [
      `arn:aws:lambda:${process.env.AWS_REGION}:580247275435:layer:LambdaInsightsExtension:53`
    ]);

    // Add Lambda Insights permissions
    lambdaInstance.resources.lambda.addToRolePolicy(
      new iam.PolicyStatement({
        effect: iam.Effect.ALLOW,
        actions: [
          'cloudwatch:PutMetricData',
          'logs:CreateLogGroup',
          'logs:CreateLogStream',
          'logs:PutLogEvents',
          'logs:DescribeLogGroups',
          'logs:DescribeLogStreams'          
        ],
        resources: ['*']
      })
    );
  });
}
