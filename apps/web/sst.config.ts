/// <reference path="./.sst/platform/config.d.ts" />

export default $config({
  app(input) {
    return {
      name: 'web',
      removal: input?.stage === 'production' ? 'retain' : 'remove',
      home: 'aws'
    };
  },
  async run() {
    const numProvisionedLambdas = 1;
    let deployedEnv = '';
    switch ($app.stage) {
      case 'prod':
        deployedEnv = 'prod';
      default:
        deployedEnv = 'non-prod';
    }
    const taggedProvider = new aws.Provider('DefaultTaggedProvider', {
      defaultTags: {
        tags: {
          billing: 'GrowthDay 3.0',
          managedBy: 'OpenNext',
          project: $app.name,
          repo: 'https://github.com/GrowthDay/client/tree/main/apps/web',
          env: $app.stage,
          deployedEnv: deployedEnv
        }
      }
    });
    const webApp = new sst.aws.Nextjs(
      'GrowthDay',
      {
        domain: process.env.NEXT_PUBLIC_APP_URL?.replace('https://', ''),
        transform: {
          cdn: {
            transform: {
              distribution: {
                httpVersion: 'http2and3'
              }
            }
          },
          server: {
            permissions: [
              {
                actions: [
                  'xray:PutTraceSegments',
                  'xray:PutTelemetryRecords',
                  'xray:GetSamplingRules',
                  'xray:GetSamplingTargets',
                  'xray:GetSamplingStatisticSummaries'
                ],
                resources: ['*']
              }
            ],
            concurrency: {
              provisioned: numProvisionedLambdas,
              reserved: 100
            },
            versioning: true,
            transform: {
              function: {
                tracingConfig: {
                  mode: 'Active'
                }
              }
            }
          }
        }
      },
      { provider: taggedProvider }
    );
    // resources to configure autoscaling for the
    // provisioned concurrency config
    const functionAlias = new aws.lambda.Alias('LambdaAlias', {
      functionName: webApp.nodes.server?.arn as any,
      functionVersion: '$LATEST',
      name: `${$app.stage}-web`
    });
    const scalableTarget = new aws.appautoscaling.Target(
      'LambdaScalableTarget',
      {
        maxCapacity: 20,
        minCapacity: 1,
        resourceId: $interpolate`function:${webApp.nodes.server?.name}:${functionAlias.name}`,
        scalableDimension: 'lambda:function:ProvisionedConcurrency',
        serviceNamespace: 'lambda'
      },
      { dependsOn: webApp }
    );
    new aws.appautoscaling.Policy('LambdaScalingPolicy', {
      policyType: 'TargetTrackingScaling',
      resourceId: scalableTarget.resourceId,
      scalableDimension: scalableTarget.scalableDimension,
      serviceNamespace: scalableTarget.serviceNamespace,
      targetTrackingScalingPolicyConfiguration: {
        targetValue: 0.7,
        predefinedMetricSpecification: {
          predefinedMetricType: 'LambdaProvisionedConcurrencyUtilization'
        }
      }
    });
  }
});
