import { Duration, Tags } from 'aws-cdk-lib';
import * as certificatemanager from 'aws-cdk-lib/aws-certificatemanager';
import { CfnUserPool } from 'aws-cdk-lib/aws-cognito';
import { PolicyStatement, ServicePrincipal } from 'aws-cdk-lib/aws-iam';
import { Alias, Key } from 'aws-cdk-lib/aws-kms';
import {
  ParamsAndSecretsLayerVersion,
  ParamsAndSecretsVersions,
  Runtime,
  Tracing
} from 'aws-cdk-lib/aws-lambda';
import { NodejsFunction } from 'aws-cdk-lib/aws-lambda-nodejs';
import { Construct } from 'constructs';
import { fileURLToPath } from 'url';
import { Backend } from '../backend';

const DEV_BRAZE_NOTIFICATIONS_POLICY_ARN =
  'arn:aws:iam::851725370094:policy/StackSet-CustomControlTower-baseline-utility-resources-f16bbd55-9229-4bbb-88e-BrazeNotificationsSecretManagedPolicy-wh13Zwtsbzp1';
const PROD_BRAZE_NOTIFICATIONS_POLICY_ARN =
  'arn:aws:iam::533267129983:policy/StackSet-CustomControlTower-baseline-utility-resources-27217d6a-f85e-4ae9-92c-BrazeNotificationsSecretManagedPolicy-vVmuZyumNHix';
const { COGNITO_CUSTOM_DOMAIN, COGNITO_CUSTOM_DOMAIN_CERTIFICATE_ARN } =
  process.env;

export function overrideAuthResources(backend: Backend) {
  const {
    cfnResources: { cfnUserPool, cfnUserPoolClient },
    userPool
  } = backend.auth.resources;

  cfnUserPoolClient.accessTokenValidity = 12;
  cfnUserPoolClient.idTokenValidity = 12;
  cfnUserPoolClient.refreshTokenValidity = 30;
  cfnUserPoolClient.tokenValidityUnits = {
    accessToken: 'hours',
    idToken: 'hours',
    refreshToken: 'days'
  };

  cfnUserPoolClient.explicitAuthFlows = [
    'ALLOW_CUSTOM_AUTH',
    'ALLOW_REFRESH_TOKEN_AUTH',
    'ALLOW_USER_SRP_AUTH',
    'ALLOW_USER_PASSWORD_AUTH'
  ];
  Tags.of(cfnUserPoolClient).add('billing', 'GrowthDay 3.0');
  Tags.of(cfnUserPool).add('billing', 'GrowthDay 3.0');
  cfnUserPool.addPropertyOverride('Schema', [
    {
      Name: 'uuid',
      AttributeDataType: 'String',
      Mutable: true
    },
    {
      Name: 'profile_completed',
      AttributeDataType: 'Boolean',
      Mutable: true
    },
    {
      Name: 'first_promoter_id',
      AttributeDataType: 'Number',
      Mutable: true
    },
    {
      Name: 'stripe_payment_id',
      AttributeDataType: 'String',
      Mutable: true
    },
    {
      Name: 'stripe_customer_id',
      AttributeDataType: 'String',
      Mutable: true
    },
    {
      Name: 'migrated_user',
      AttributeDataType: 'Boolean',
      Mutable: true
    },
    {
      Name: 'community_terms_ack',
      AttributeDataType: 'DateTime',
      Mutable: true
    }
  ]);
  cfnUserPool.addPropertyOverride('Policies', {
    PasswordPolicy: {
      MinimumLength: 8,
      RequireLowercase: true,
      RequireNumbers: true,
      RequireSymbols: true,
      RequireUppercase: true,
      TemporaryPasswordValidityDays: 30
    }
  });

  if (COGNITO_CUSTOM_DOMAIN && COGNITO_CUSTOM_DOMAIN_CERTIFICATE_ARN) {
    const certificate = certificatemanager.Certificate.fromCertificateArn(
      userPool.stack,
      'CognitoCustomDomainCertificate',
      COGNITO_CUSTOM_DOMAIN_CERTIFICATE_ARN
    );
    userPool.addDomain('CognitoCustomDomain', {
      customDomain: {
        domainName: COGNITO_CUSTOM_DOMAIN,
        certificate
      }
    });
    backend.addOutput({
      auth: {
        oauth: {
          // @ts-ignore
          custom_domain: COGNITO_CUSTOM_DOMAIN
        }
      }
    });
  }
  const kmsKey = new Key(cfnUserPool, 'CognitoKmsKey', {
    description:
      'KMS Key for Cognito to communicate with custom email sender Lambda',
    enableKeyRotation: true
  });
  const keyAlias = kmsKey.addAlias(
    `alias/${backend.stack.stackName}-cognito-key`
  );
  Tags.of(kmsKey).add('billing', 'GrowthDay 3.0');
  let brazeManagedPolicyArn;
  if (process.env.ENVIRONMENT === 'prod') {
    brazeManagedPolicyArn = PROD_BRAZE_NOTIFICATIONS_POLICY_ARN;
  } else {
    brazeManagedPolicyArn = DEV_BRAZE_NOTIFICATIONS_POLICY_ARN;
  }
  const customEmailSenderLambda = new CustomEmailSenderConstruct(
    backend.auth.stack,
    'CustomEmailSender',
    {
      kmsKey,
      brazeManagedPolicyArn,
      kmsAlias: keyAlias,
      userPool: cfnUserPool
    }
  );
  cfnUserPool.addPropertyOverride('LambdaConfig', {
    PostConfirmation:
      backend.postSignupConfirmation.resources.lambda.functionArn,
    CustomEmailSender: {
      LambdaArn: customEmailSenderLambda.lambdaFunction.functionArn,
      LambdaVersion: 'V1_0'
    },
    KMSKeyID: kmsKey.keyArn
  });
}

interface CustomEmailSenderProps {
  kmsKey: Key;
  kmsAlias: Alias;
  brazeManagedPolicyArn: string;
  userPool: CfnUserPool;
}

class CustomEmailSenderConstruct extends Construct {
  public readonly lambdaFunction: NodejsFunction;

  constructor(scope: Construct, id: string, props: CustomEmailSenderProps) {
    super(scope, id);
    const brazeNotificationsSecretArn =
      'arn:aws:secretsmanager:us-east-1:678616264401:secret:/shared/braze-notifications-kRGxnR';
    this.lambdaFunction = new NodejsFunction(this, 'CustomEmailSender', {
      entry: fileURLToPath(
        new URL(
          '../functions/auth/custom-email-sender/handler.ts',
          import.meta.url
        )
      ),
      memorySize: 1024,
      timeout: Duration.seconds(10),
      runtime: Runtime.NODEJS_20_X,
      tracing: Tracing.ACTIVE,
      initialPolicy: [
        new PolicyStatement({
          actions: ['ssm:GetParameter*'],
          resources: [
            `arn:aws:ssm:${props.userPool.stack.region}:${props.userPool.stack.account}:parameter/shared/braze/*`
          ]
        })
      ],
      paramsAndSecrets: ParamsAndSecretsLayerVersion.fromVersion(
        ParamsAndSecretsVersions.V1_0_103
      ),
      environment: {
        KMS_KEY_ARN: props.kmsKey.keyArn,
        KMS_KEY_ALIAS: props.kmsAlias.aliasArn,
        POWERTOOLS_SERVICE_NAME: 'custom-email-sender',
        POWERTOOLS_LOG_LEVEL: process.env.LOG_LEVEL || 'INFO',
        BRAZE_NOTIFICATIONS_SECRET: brazeNotificationsSecretArn
      }
    });
    props.kmsKey.grantDecrypt(this.lambdaFunction);
    this.lambdaFunction.addPermission('AllowCognitoServiceInvoke', {
      principal: new ServicePrincipal('cognito-idp.amazonaws.com'),
      action: 'lambda:InvokeFunction',
      sourceArn: props.userPool.attrArn
    });
    this.lambdaFunction.role?.addManagedPolicy({
      managedPolicyArn: props.brazeManagedPolicyArn
    });
    Tags.of(this.lambdaFunction).add('billing', 'GrowthDay 3.0');
  }
}
