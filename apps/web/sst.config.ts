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
    const logsBucket = await createLoggingBucket(taggedProvider);
    const webApp = new sst.aws.Nextjs(
      'GrowthDay',
      {
        domain: process.env.NEXT_PUBLIC_APP_URL?.replace('https://', ''),
        transform: {
          cdn: {
            transform: {
              distribution: {
                httpVersion: 'http2and3',
                loggingConfig: {
                  bucket: logsBucket.bucketDomainName,
                  includeCookies: true
                }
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

async function createLoggingBucket(
  provider: aws.Provider
): Promise<aws.s3.BucketV2> {
  const accountInfo = await aws.getCallerIdentity({}, { provider });
  const logsBucket = new aws.s3.BucketV2(
    'LoggingBucket',
    {
      bucket: `cloudfront-logs-${accountInfo.accountId}-${$app.name}-${$app.stage}`,
      forceDestroy: true // delete all objects in the bucket on 'sst remove'
    },
    { provider }
  );
  const ownershipControls = new aws.s3.BucketOwnershipControls(
    'LoggingBucket',
    {
      bucket: logsBucket.id,
      rule: {
        objectOwnership: 'BucketOwnerPreferred'
      }
    },
    { provider }
  );
  new aws.s3.BucketLifecycleConfigurationV2(
    'LoggingBucket',
    {
      bucket: logsBucket.id,
      rules: [
        {
          id: 'standard',
          transitions: [
            {
              days: 1,
              storageClass: 'INTELLIGENT_TIERING'
            }
          ],
          status: 'Enabled',
          abortIncompleteMultipartUpload: {
            daysAfterInitiation: 1
          },
          expiration: {
            days: 90
          }
        }
      ]
    },
    { provider }
  );
  new aws.s3.BucketAclV2(
    'LoggingBucket',
    {
      bucket: logsBucket.id,
      acl: 'private'
    },
    { provider, dependsOn: ownershipControls }
  );
  return logsBucket;
}
