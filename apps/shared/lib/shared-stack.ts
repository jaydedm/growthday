import * as cdk from 'aws-cdk-lib';
import { SecretValue } from 'aws-cdk-lib';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as s3 from 'aws-cdk-lib/aws-s3';
import * as secretsmanager from 'aws-cdk-lib/aws-secretsmanager';
import { Construct } from 'constructs';
import * as dotenv from 'dotenv';
import { RudderStackIntegration } from './constructs/rudderstackIntegration';
import { SsmExportedEventBus } from './constructs/ssmExportedEventBus';
dotenv.config();

export class SharedResourcesStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    const dataAccountId = new cdk.CfnParameter(this, 'DataAccountId', {
      type: 'String',
      default: '339712879782'
    });

    let rudderstackEventBuses: SsmExportedEventBus[] = [
      new SsmExportedEventBus(this, 'EventBus', {
        eventBusName: 'custom-main',
        parameterName: '/shared/event-bus/custom-main',
        busIdentifier: 'Cirrus'
      }),
      new SsmExportedEventBus(this, 'DailyUI', {
        eventBusName: 'rudderstack-daily-ui',
        parameterName: '/shared/event-bus/rudderstack-daily-ui',
        busIdentifier: 'DailyUI'
      }),
      new SsmExportedEventBus(this, 'FirstPromoter', {
        eventBusName: 'rudderstack-first-promoter',
        parameterName: '/shared/event-bus/rudderstack-first-promoter',
        busIdentifier: 'FirstPromoter'
      }),
      new SsmExportedEventBus(this, 'BrazeEmailEvent', {
        eventBusName: 'rudderstack-braze-email-events',
        parameterName: '/shared/event-bus/braze-email-events',
        busIdentifier: 'BrazeEmailEvent'
      })
    ];
    const rudderStackIntegration = new RudderStackIntegration(
      this,
      'RudderStackIntegration'
    );
    for (const eventBus of rudderstackEventBuses) {
      eventBus.applyRemovalPolicy(cdk.RemovalPolicy.RETAIN);
      rudderStackIntegration.addRudderStackEventBus(eventBus);
    }

    const personalizeDatasetsBucket = new s3.Bucket(
      this,
      'PersonalizeDataSetBucket',
      {
        bucketName: `personalize-datasets-${this.account}-${this.region}`
      }
    );

    personalizeDatasetsBucket.addToResourcePolicy(
      new iam.PolicyStatement({
        actions: ['s3:GetObject', 's3:ListBucket'],
        principals: [new iam.ServicePrincipal('personalize.amazonaws.com')],
        resources: [
          personalizeDatasetsBucket.bucketArn,
          personalizeDatasetsBucket.arnForObjects('*')
        ]
      })
    );

    personalizeDatasetsBucket.addToResourcePolicy(
      new iam.PolicyStatement({
        actions: ['s3:PutObject'],
        principals: [
          new iam.ArnPrincipal(
            `arn:aws:iam::${dataAccountId.valueAsString}:role/AmazonRedshift-CommandsAccessRole`
          )
        ],
        resources: [personalizeDatasetsBucket.arnForObjects('*')]
      })
    );

    const delphiSSOPrivateKey = process.env.DELPHI_SSO_PRIVATE_KEY ?? '';
    const delphiSSOPublicKey = process.env.DELPHI_SSO_PUBLIC_KEY ?? '';
    // Shared secret for Delph SSO keys
    const delphiSSOKeysSecret = new secretsmanager.Secret(
      this,
      'DelphiSSOKeysSecret',
      {
        secretName: '/shared/secrets/delphi-sso-keys',
        description:
          'Holds the public and private keys for Delphi SSO in PEM format',
        secretObjectValue: {
          publicKey: SecretValue.unsafePlainText(delphiSSOPublicKey),
          privateKey: SecretValue.unsafePlainText(delphiSSOPrivateKey)
        }
      }
    );
  }
}
