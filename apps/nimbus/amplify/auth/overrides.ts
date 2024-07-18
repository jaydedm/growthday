import type { AuthCfnResources } from '@aws-amplify/plugin-types/lib/auth_resources';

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
