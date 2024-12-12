import type { AuthCfnResources } from '@aws-amplify/plugin-types/lib/auth_resources';
import { Tags } from 'aws-cdk-lib';

export function overrideAuthResources({
  cfnUserPool,
  cfnUserPoolClient
}: AuthCfnResources) {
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
}
