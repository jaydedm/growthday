import * as cdk from 'aws-cdk-lib';
import * as events from 'aws-cdk-lib/aws-events';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as s3 from 'aws-cdk-lib/aws-s3';
import * as ssm from 'aws-cdk-lib/aws-ssm';
import { Construct } from 'constructs';

export class SharedResourcesStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    const billingTag = new cdk.CfnParameter(this, 'BillingTag', {
      type: 'String',
      default: 'GrowthDay 3.0',
    });

    const dataAccountId = new cdk.CfnParameter(this, 'DataAccountId', {
      type: 'String',
      default: '339712879782',
    });

    const repoUrl = new cdk.CfnParameter(this, 'RepoUrl', {
      type: 'String',
      default: 'https://github.com/GrowthDay/client',
    });

    const rudderstackAccountId = ssm.StringParameter.valueForStringParameter(
      this,
      '/rudderstack/account-id'
    );

    const rudderstackExternalId = ssm.StringParameter.valueForStringParameter(
      this,
      '/rudderstack/workspace-id'
    );

    const eventBus = new events.EventBus(this, 'EventBus', {
      eventBusName: 'custom-main',
    });
    eventBus.applyRemovalPolicy(cdk.RemovalPolicy.RETAIN)

    cdk.Tags.of(eventBus).add('billing', billingTag.valueAsString);
    cdk.Tags.of(eventBus).add('stack', this.stackName);
    cdk.Tags.of(eventBus).add('repo', repoUrl.valueAsString);

    const rudderstackIntegrationRole = new iam.Role(this, 'RudderstackIntegrationRole', {
      assumedBy: new iam.AccountPrincipal(rudderstackAccountId),
      externalIds: [rudderstackExternalId],
    });

    rudderstackIntegrationRole.addToPolicy(
      new iam.PolicyStatement({
        actions: ['events:PutEvents'],
        resources: [eventBus.eventBusArn],
      })
    );

    new ssm.StringParameter(this, 'EventBusArnParameter', {
      parameterName: '/shared/event-bus/custom-main',
      stringValue: eventBus.eventBusArn,
      description: 'ARN of the custom-main event bus',
    });

    const personalizeDatasetsBucket = new s3.Bucket(this, 'PersonalizeDataSetBucket', {
      bucketName: `personalize-datasets-${this.account}-${this.region}`,
    });

    personalizeDatasetsBucket.addToResourcePolicy(
      new iam.PolicyStatement({
        actions: ['s3:GetObject', 's3:ListBucket'],
        principals: [new iam.ServicePrincipal('personalize.amazonaws.com')],
        resources: [
          personalizeDatasetsBucket.bucketArn,
          personalizeDatasetsBucket.arnForObjects('*'),
        ],
      })
    );

    personalizeDatasetsBucket.addToResourcePolicy(
      new iam.PolicyStatement({
        actions: ['s3:PutObject'],
        principals: [
          new iam.ArnPrincipal(
            `arn:aws:iam::${dataAccountId.valueAsString}:role/AmazonRedshift-CommandsAccessRole`
          ),
        ],
        resources: [personalizeDatasetsBucket.arnForObjects('*')],
      })
    );

    new cdk.CfnOutput(this, 'EventBusArnOutput', {
      description: 'EventBus ARN',
      value: eventBus.eventBusArn,
    });

    new cdk.CfnOutput(this, 'EventBusArnParameterOutput', {
      description: 'SSM Parameter for EventBus ARN',
      value: '/shared/event-bus/custom-main',
    });
  }
}
