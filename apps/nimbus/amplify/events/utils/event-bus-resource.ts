import { Construct } from 'constructs';
import { getResourceName } from './naming';
import { EventBus } from 'aws-cdk-lib/aws-events';
import * as ssm from 'aws-cdk-lib/aws-ssm';
import { addBaselineTags } from './tags';
import { getCdkContext } from '../../utils/get-cdk-context';

/**
 * Creates an EventBus for handling events and stores event bus ARN in SSM.
 */
export function createEventBus(scope: Construct, name: string): EventBus {
  const eventBusName = `${name}EventBus`;
  const eventBus = new EventBus(scope, eventBusName, {
    eventBusName: getResourceName(eventBusName)
  });

  new ssm.StringParameter(scope, `${name}EventBusArnParameter`, {
    parameterName: `/amplify/stratus/${getCdkContext().name}/${name}EventBusArn`,
    stringValue: eventBus.eventBusArn,
    description: `ARN of the ${name} EventBus`
  });

  addBaselineTags(eventBus);

  return eventBus;
}
