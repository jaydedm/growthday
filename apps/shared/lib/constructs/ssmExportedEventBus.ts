import { Construct } from 'constructs';
import * as cdk from 'aws-cdk-lib';
import * as ssm from 'aws-cdk-lib/aws-ssm';
import { EventBus } from 'aws-cdk-lib/aws-events';

export interface SsmExportedEventBusProps {
  eventBusName: string
  parameterName: string
  busIdentifier: string
}

/**
 * CDK L3 construct to create an Event Bus
 * with Cloudformation Outputs and the parameter
 * with the bus ARN placed in Parameter Store
 */
export class SsmExportedEventBus extends EventBus {
  constructor(scope: Construct, id: string, props: SsmExportedEventBusProps) {
    super(scope, id, { eventBusName: props.eventBusName});

    const parameter = new ssm.StringParameter(this, `${props.busIdentifier}EventBusParameter`, {
      parameterName: props.parameterName,
      stringValue: this.eventBusArn,
    });
    new cdk.CfnOutput(this, `${props.busIdentifier}EventBusOutput`, {
      description: `${props.busIdentifier} EventBus ARN`,
      value: this.eventBusArn,
    });
    new cdk.CfnOutput(this, `${props.busIdentifier}EventBusParameterOutput`, {
      description: `SSM Parameter for ${props.busIdentifier} EventBus ARN`,
      value: parameter.parameterName,
    });
  }
}
