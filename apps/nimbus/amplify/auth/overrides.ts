import { Tags } from 'aws-cdk-lib';
import * as certificatemanager from 'aws-cdk-lib/aws-certificatemanager';
import { Backend } from '../backend';

const { COGNITO_CUSTOM_DOMAIN, COGNITO_CUSTOM_DOMAIN_CERTIFICATE_ARN } =
  process.env;

export function overrideAuthResources(backend: Backend) {
  const {
    cfnResources: { cfnUserPool, cfnUserPoolClient },
    userPool
  } = backend.auth.resources;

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
      Name: 'community_terms_accepted',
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
}
