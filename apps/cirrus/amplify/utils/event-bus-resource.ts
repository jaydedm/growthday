import { Construct } from 'constructs';
import { EventBus } from 'aws-cdk-lib/aws-events';
import * as ssm from 'aws-cdk-lib/aws-ssm';
import { addBaselineTags } from './tags';
import { getCdkContext } from './context';
import { getResourceName } from './resource';

/**
 * Creates an EventBus for handling events and stores event bus ARN in SSM.
 *
 * Note: `Cirrus` prefix is added to physical resource name to differentiate
 * between `cirrus` and `nimbus` resources.
 */
export function createEventBus(scope: Construct, name: string): EventBus {
  const eventBusName = `${name}EventBus`;
  const eventBus = new EventBus(scope, eventBusName, {
    eventBusName: getResourceName(`Cirrus${eventBusName}`)
  });

  new ssm.StringParameter(scope, `${name}EventBusArnParameter`, {
    parameterName: `/amplify/cirrus/${getCdkContext().name}/${name}EventBusArn`,
    stringValue: eventBus.eventBusArn,
    description: `ARN of the ${name} EventBus`
  });

  addBaselineTags(eventBus);

  return eventBus;
}
