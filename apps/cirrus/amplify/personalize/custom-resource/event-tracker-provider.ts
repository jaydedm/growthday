import { Stack } from 'aws-cdk-lib';
import { ILogGroup } from 'aws-cdk-lib/aws-logs';
import { Construct } from 'constructs';
import { CfnDatasetGroup } from 'aws-cdk-lib/aws-personalize';
import { Role, ServicePrincipal } from 'aws-cdk-lib/aws-iam';
import { getResourceName } from '../../utils/resource';
import * as iam from 'aws-cdk-lib/aws-iam';
import { CustomResourceProviderConstruct } from './custom-resource-provider';
import { EventTracker } from '../types';
import { IDependable } from 'constructs/lib/dependency';

/**
 * The `EventTracker` custom resource.
 */
export class EventTrackerProviderConstruct extends CustomResourceProviderConstruct<EventTracker> {
  readonly deps: IDependable[];

  constructor(
    scope: Construct,
    datasetGroup: CfnDatasetGroup,
    logGroup: ILogGroup,
    deps: IDependable[] = []
  ) {
    super(
      scope,
      datasetGroup,
      'event-tracker-handler.ts',
      'event-tracker-is-complete-handler.ts',
      logGroup,
      'EventTracker'
    );

    this.deps = deps;
  }

  create(): EventTracker {
    const customResource = super.createCustomResource();
    if (this.deps) {
      customResource.node.addDependency(...this.deps);
    }
    return {
      eventTrackerArn: customResource.getAttString('eventTrackerArn'),
      trackingId: customResource.getAttString('trackingId')
    };
  }

  createRole(): Role {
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

  configureHandlers() {}
}
