import { Construct } from 'constructs';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as ssm from 'aws-cdk-lib/aws-ssm';
import { EventBus } from 'aws-cdk-lib/aws-events';

/**
 * CDK L3 construct to make it easy to add
 * Event Buses to the RudderStack Integration Role
 */
export class RudderStackIntegration extends Construct {
  rudderstackIntegrationRole: iam.Role;
  constructor(scope: Construct, id: string) {
    super(scope, id);

    const rudderstackAccountId = ssm.StringParameter.valueForStringParameter(
      this,
      '/rudderstack/account-id'
    );

    const rudderstackExternalId = ssm.StringParameter.valueForStringParameter(
      this,
      '/rudderstack/workspace-id'
    );

    this.rudderstackIntegrationRole = new iam.Role(this, 'RudderstackIntegrationRole', {
      assumedBy: new iam.AccountPrincipal(rudderstackAccountId),
      externalIds: [rudderstackExternalId],
    });
  }

  public addRudderStackEventBus(eventBus: EventBus) {
    this.rudderstackIntegrationRole.addToPolicy(
      new iam.PolicyStatement({
        actions: ['events:PutEvents'],
        resources: [eventBus.eventBusArn],
      })
    );
  }
}
