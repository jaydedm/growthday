import { AccountPrincipal, PolicyStatement, Role } from 'aws-cdk-lib/aws-iam';
import { Construct } from 'constructs';
import { EventBus } from 'aws-cdk-lib/aws-events';
import * as ssm from 'aws-cdk-lib/aws-ssm';

/**
 * Creates an IAM role for Rudderstack to publish events to EventBus.
 *
 * RudderStack account and workspace IDs are required for “trust relationship”
 * to authenticate RudderStack to put events on event bus.
 *
 * @see {@link https://www.rudderstack.com/docs/destinations/aws-iam-role-for-rudderstack/}
 */
export function createRudderstackRole(
  scope: Construct,
  eventBuses: EventBus[]
): Role {
  const accountId = ssm.StringParameter.valueForStringParameter(
    scope,
    '/shared/rudderstack/account-id'
  );

  const workspaceId = ssm.StringParameter.valueForStringParameter(
    scope,
    '/shared/rudderstack/workspace-id'
  );

  const role = new Role(scope, `RudderstackRole`, {
    assumedBy: new AccountPrincipal(accountId).withConditions({
      StringEquals: {
        'sts:ExternalId': workspaceId
      }
    })
  });

  role.addToPolicy(
    new PolicyStatement({
      actions: ['events:PutEvents'],
      resources: eventBuses.map((it) => it.eventBusArn)
    })
  );

  return role;
}
