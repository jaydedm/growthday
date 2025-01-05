import { Construct } from 'constructs';
import * as ssm from 'aws-cdk-lib/aws-ssm';
import { EventBus } from 'aws-cdk-lib/aws-events';
import { AccountPrincipal, PolicyStatement, Role } from 'aws-cdk-lib/aws-iam';

import { createEventBus } from '../utils/event-bus-resource';
import { getResourceName } from '../utils/resource';

/**
 * A construct that provides an event bus with a role that gives RudderStack
 * access to write on the event bus. The event bus is intended to be shared
 * for multiple event processing lambdas.
 */
export class SharedConstruct extends Construct {
  readonly rudderEventsBus: EventBus;
  readonly rudderRole: Role;

  constructor(scope: Construct) {
    super(scope, 'Shared');

    this.rudderEventsBus = createEventBus(this, 'Rudder');
    this.rudderRole = this.createRudderRole(this);
  }

  /**
   * Creates an IAM role for RudderStack to publish events to EventBus.
   *
   * RudderStack account and workspace IDs are required for “trust relationship”
   * to authenticate RudderStack to put events on event bus.
   *
   * @see {@link https://www.rudderstack.com/docs/destinations/aws-iam-role-for-rudderstack/}
   */
  createRudderRole(scope: Construct): Role {
    const accountId = ssm.StringParameter.valueForStringParameter(
      scope,
      '/shared/rudderstack/account-id'
    );

    const workspaceId = ssm.StringParameter.valueForStringParameter(
      scope,
      '/shared/rudderstack/workspace-id'
    );

    const role = new Role(scope, `RudderRole`, {
      assumedBy: new AccountPrincipal(accountId).withConditions({
        StringEquals: {
          'sts:ExternalId': workspaceId
        }
      }),
      roleName: getResourceName('CirrusRudderRole')
    });

    role.addToPolicy(
      new PolicyStatement({
        actions: ['events:PutEvents'],
        resources: [this.rudderEventsBus.eventBusArn]
      })
    );

    return role;
  }
}
