import { Stack } from 'aws-cdk-lib';
import { ILogGroup } from 'aws-cdk-lib/aws-logs';
import { Construct } from 'constructs';
import { CfnDatasetGroup } from 'aws-cdk-lib/aws-personalize';
import { IRole, Role, ServicePrincipal } from 'aws-cdk-lib/aws-iam';
import { getResourceName } from '../../utils/resource';
import * as iam from 'aws-cdk-lib/aws-iam';
import { CustomResourceProviderConstruct } from './custom-resource-provider';
import { EventTracker } from '../types';

/**
 * The `EventTracker` custom resource.
 */
export class EventTrackerProviderConstruct extends CustomResourceProviderConstruct<EventTracker> {
  constructor(
    scope: Construct,
    datasetGroup: CfnDatasetGroup,
    logGroup: ILogGroup
  ) {
    super(
      scope,
      datasetGroup,
      'event-tracker-handler.ts',
      'event-tracker-is-complete-handler.ts',
      logGroup,
      'EventTracker'
    );
  }

  create(): EventTracker {
    const customResource = super.createCustomResource();
    return {
      eventTrackerArn: customResource.getAttString('eventTrackerArn'),
      trackingId: customResource.getAttString('trackingId')
    };
  }

  createRole(): IRole {
    const role = new Role(this, `${this.node.id}Role`, {
      assumedBy: new ServicePrincipal('lambda.amazonaws.com'),
      roleName: getResourceName(`${this.node.id}Role`)
    });

    const stack = Stack.of(this);

    role.addToPolicy(
      new iam.PolicyStatement({
        actions: [
          'ssm:DeleteParameter',
          'ssm:GetParameter',
          'ssm:PutParameter'
        ],
        resources: [
          `arn:aws:ssm:${stack.region}:${stack.account}:parameter/amplify/*`
        ]
      })
    );

    role.addToPolicy(
      new iam.PolicyStatement({
        actions: [
          'personalize:CreateEventTracker',
          'personalize:DescribeEventTracker',
          'personalize:DeleteEventTracker'
        ],
        // According to AWS docs, `CreateEventTracker` should be associated
        // with `event-tracker`, but the following resources fail to update
        //
        // arn:aws:personalize:{region}:{account}/event-tracker
        // arn:aws:personalize:{region}:{account}/event-tracker/*
        resources: [`arn:aws:personalize:${stack.region}:${stack.account}:*`]
      })
    );

    return role;
  }
}
