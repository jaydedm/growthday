import {
  AwsCustomResource,
  AwsCustomResourcePolicy,
  AwsSdkCall,
  PhysicalResourceId
} from 'aws-cdk-lib/custom-resources';
import * as iam from 'aws-cdk-lib/aws-iam';
import { Stack } from 'aws-cdk-lib';
import { EventTracker } from './types';
import { CfnDatasetGroup } from 'aws-cdk-lib/aws-personalize';
import { getResourceName } from '../utils/resource';

export function createEventTracker(
  stack: Stack,
  eventTrackerName: string,
  datasetGroup: CfnDatasetGroup
): EventTracker {
  const datasetGroupArn = datasetGroup.attrDatasetGroupArn;

  const awsSdkCall: AwsSdkCall = {
    action: 'CreateEventTracker',
    service: 'Personalize',
    parameters: {
      datasetGroupArn: datasetGroupArn,
      name: getResourceName(`EntityEventTracker`)
    },
    physicalResourceId: PhysicalResourceId.of(
      `${datasetGroupArn}-CreateEventTracker`
    )
  };

  const customResource = new AwsCustomResource(
    stack,
    `${eventTrackerName}AWSCustomResource`,
    {
      policy: AwsCustomResourcePolicy.fromStatements([
        new iam.PolicyStatement({
          actions: [
            'personalize:CreateEventTracker',
            'personalize:DescribeEventTracker'
          ],
          // According to AWS docs, `CreateEventTracker` should be associated
          // with `event-tracker`, but the following resources fail to update
          //
          // arn:aws:personalize:{region}:{account}/event-tracker
          // arn:aws:personalize:{region}:{account}/event-tracker/*
          resources: [`arn:aws:personalize:${stack.region}:${stack.account}:*`]
        })
      ]),
      onUpdate: awsSdkCall
    }
  );

  customResource.node.addDependency(datasetGroup);

  return {
    eventTrackerArn: customResource.getResponseField('eventTrackerArn'),
    trackingId: customResource.getResponseField('trackingId')
  };
}
